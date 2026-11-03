package com.libtech.lms_backend_final.service;

import com.libtech.lms_backend_final.dto.AiInsightResponse;
import com.libtech.lms_backend_final.dto.AiQueryResponse;
import com.libtech.lms_backend_final.dto.BookRecommendationResponse;
import com.libtech.lms_backend_final.model.User;
import com.libtech.lms_backend_final.repository.UserRepository;
import com.theokanning.openai.completion.chat.ChatCompletionRequest;
import com.theokanning.openai.completion.chat.ChatMessage;
import com.theokanning.openai.completion.chat.ChatMessageRole;
import com.theokanning.openai.service.OpenAiService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiService {

    private final JdbcTemplate jdbcTemplate;
    private final UserRepository userRepository;
    
    @Value("${openai.api.key}")
    private String openaiApiKey;

    private static final int MAX_RETRIES = 3;
    
    // Forbidden SQL keywords
    private static final List<String> FORBIDDEN_KEYWORDS = Arrays.asList(
        "INSERT", "UPDATE", "DELETE", "DROP", "ALTER", "TRUNCATE", 
        "CREATE", "REPLACE", "MERGE", "GRANT", "REVOKE"
    );

    private static final String SQL_GENERATION_PROMPT = """
        You are a SQL query generator for a library management system.
        
        DATABASE SCHEMA:
        Table: books
        Columns: id (bigint), title (varchar), author (varchar), genre (varchar), reading_status (varchar), 
                  created_at (timestamp), updated_at (timestamp), user_id (bigint)
        
        Table: users
        Columns: id (bigint), name (varchar), email (varchar), password (varchar), role (varchar), created_at (timestamp)
        
        Relationships: books.user_id -> users.id
        
        STRICT RULES:
        1. ONLY generate SELECT queries. NO INSERT, UPDATE, DELETE, DROP, ALTER, TRUNCATE, or any data modification.
        2. NEVER include the password column in any query.
        3. Always use valid PostgreSQL syntax.
        4. Return ONLY the SQL query, nothing else. No explanations, no markdown, no code blocks.
        5. Use proper JOIN syntax when querying across tables.
        6. Limit results to 50 rows maximum using LIMIT clause.
        7. When selecting books, include the price column when relevant.
        
        EXAMPLES:
        Question: "Show all books"
        Response: SELECT id, title, author, genre, reading_status, price, created_at, updated_at, user_id FROM books LIMIT 50
        
        Question: "Who are all the users?"
        Response: SELECT id, name, email, role, created_at FROM users LIMIT 50
        
        Question: "What books did user with email john@example.com add?"
        Response: SELECT b.id, b.title, b.author, b.genre, b.reading_status, b.price, b.created_at, b.updated_at, b.user_id FROM books b JOIN users u ON b.user_id = u.id WHERE u.email = 'john@example.com' LIMIT 50
        
        Now, generate a SQL query for this question:
        """;

    public AiQueryResponse processQuery(String question) {
        log.info("Processing AI query: {}", question);
        
        String sqlQuery = null;
        Exception lastException = null;
        
        // Try up to MAX_RETRIES times to get a valid SQL query
        for (int attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                log.info("Attempt {} to generate SQL query", attempt);
                sqlQuery = generateSqlQuery(question);
                
                // Validate the generated SQL
                if (isQueryForbidden(sqlQuery)) {
                    log.warn("Generated query contains forbidden operations: {}", sqlQuery);
                    if (attempt == MAX_RETRIES) {
                        return AiQueryResponse.error("Cannot process queries that modify data. Only SELECT queries are allowed.");
                    }
                    continue;
                }
                
                // If we got here, the query is valid
                break;
                
            } catch (Exception e) {
                log.error("Error generating SQL query on attempt {}: {}", attempt, e.getMessage());
                lastException = e;
                if (attempt == MAX_RETRIES) {
                    return AiQueryResponse.error("Failed to generate a valid query after " + MAX_RETRIES + " attempts: " + e.getMessage());
                }
            }
        }
        
        if (sqlQuery == null) {
            return AiQueryResponse.error("Failed to generate SQL query");
        }
        
        // Execute the query
        try {
            log.info("Executing SQL query: {}", sqlQuery);
            List<Map<String, Object>> results = jdbcTemplate.queryForList(sqlQuery);
            
            // Determine query type based on results
            String queryType = determineQueryType(results);
            
            log.info("Query executed successfully. Found {} results of type {}", results.size(), queryType);
            return AiQueryResponse.success(results, queryType);
            
        } catch (Exception e) {
            log.error("Error executing SQL query: {}", e.getMessage());
            return AiQueryResponse.error("Error executing query: " + e.getMessage());
        }
    }

    private String generateSqlQuery(String question) {
        if (openaiApiKey == null || openaiApiKey.isEmpty()) {
            throw new RuntimeException("OpenAI API key is not configured. Please set OPENAI_API_KEY environment variable.");
        }
        
        OpenAiService service = new OpenAiService(openaiApiKey, Duration.ofSeconds(30));
        
        List<ChatMessage> messages = new ArrayList<>();
        messages.add(new ChatMessage(ChatMessageRole.SYSTEM.value(), SQL_GENERATION_PROMPT));
        messages.add(new ChatMessage(ChatMessageRole.USER.value(), question));
        
        ChatCompletionRequest completionRequest = ChatCompletionRequest.builder()
                .model("gpt-4o-mini")
                .messages(messages)
                .temperature(0.3)
                .maxTokens(500)
                .build();
        
        String response = service.createChatCompletion(completionRequest)
                .getChoices()
                .get(0)
                .getMessage()
                .getContent()
                .trim();
        
        // Clean up the response (remove markdown code blocks if present)
        response = response.replaceAll("```sql\\s*", "").replaceAll("```\\s*", "").trim();
        
        // Remove any trailing semicolons
        response = response.replaceAll(";\\s*$", "");
        
        log.info("Generated SQL: {}", response);
        return response;
    }

    private boolean isQueryForbidden(String sql) {
        String upperSql = sql.toUpperCase();
        
        // Check for forbidden keywords
        for (String keyword : FORBIDDEN_KEYWORDS) {
            // Use word boundary to avoid false positives (e.g., "INSERTED" in a comment)
            Pattern pattern = Pattern.compile("\\b" + keyword + "\\b");
            if (pattern.matcher(upperSql).find()) {
                log.warn("Forbidden keyword found: {}", keyword);
                return true;
            }
        }
        
        // Additional check: query must start with SELECT (after whitespace)
        if (!upperSql.trim().startsWith("SELECT")) {
            log.warn("Query does not start with SELECT");
            return true;
        }
        
        // Check for password column
        if (upperSql.contains("PASSWORD")) {
            log.warn("Query contains PASSWORD column");
            return true;
        }
        
        return false;
    }

    private String determineQueryType(List<Map<String, Object>> results) {
        if (results.isEmpty()) {
            return "general";
        }
        
        Map<String, Object> firstRow = results.get(0);
        Set<String> columns = firstRow.keySet();
        
        // Check if it looks like a books query
        if (columns.contains("title") && columns.contains("author")) {
            return "books";
        }
        
        // Check if it looks like a users query
        if (columns.contains("email") && columns.contains("name") && !columns.contains("title")) {
            return "users";
        }
        
        return "general";
    }

    public AiInsightResponse generateUserInsights(Long userId) {
        log.info("Generating insights for user ID: {}", userId);
        
        try {
            // Query to get last 10 books ordered by updated_at
            String sql = "SELECT title, author, reading_status, genre FROM books WHERE user_id = ? ORDER BY updated_at DESC LIMIT 10";
            List<Map<String, Object>> books = jdbcTemplate.queryForList(sql, userId);
            
            if (books.isEmpty()) {
                return AiInsightResponse.error("No books found for this user");
            }
            
            log.info("Found {} books for user {}", books.size(), userId);
            
            // Format books data for OpenAI
            String booksData = formatBooksForInsights(books);
            
            // Generate insights using OpenAI
            String insights = generateInsightsWithOpenAI(booksData);
            
            log.info("Successfully generated insights for user {}", userId);
            return AiInsightResponse.success(insights);
            
        } catch (Exception e) {
            log.error("Error generating insights for user {}: {}", userId, e.getMessage());
            return AiInsightResponse.error("Failed to generate insights: " + e.getMessage());
        }
    }

    private String formatBooksForInsights(List<Map<String, Object>> books) {
        StringBuilder sb = new StringBuilder();
        sb.append("User's Last ").append(books.size()).append(" Books:\n\n");
        
        for (int i = 0; i < books.size(); i++) {
            Map<String, Object> book = books.get(i);
            sb.append(i + 1).append(". ");
            sb.append("Title: ").append(book.get("title")).append("\n");
            sb.append("   Author: ").append(book.get("author")).append("\n");
            sb.append("   Genre: ").append(book.get("genre")).append("\n");
            sb.append("   Reading Status: ").append(book.get("reading_status")).append("\n");
        }
        
        return sb.toString();
    }

    private String generateInsightsWithOpenAI(String booksData) {
        if (openaiApiKey == null || openaiApiKey.isEmpty()) {
            throw new RuntimeException("OpenAI API key is not configured");
        }
        
        OpenAiService service = new OpenAiService(openaiApiKey, Duration.ofSeconds(30));
        
        String insightsPrompt = """
            You are a library reading analyst. Based on the user's last 10 books (or fewer if they have less), 
            provide personalized insights about their reading habits.
            
            Analyze and provide insights on:
            1. Genre preferences: What genres does the user like? Are there patterns?
            2. Author preferences: Do they have favorite authors or types of authors?
            3. Reading completion: How many books do they finish vs. leave unread or in progress? What's their completion rate?
            4. Any other interesting patterns you notice
            
            Format your response as a friendly, conversational analysis (2-3 short paragraphs).
            Be specific and use actual data from their books. Make it personal and insightful.
            
            Here is the user's reading data:
            """;
        
        List<ChatMessage> messages = new ArrayList<>();
        messages.add(new ChatMessage(ChatMessageRole.SYSTEM.value(), insightsPrompt));
        messages.add(new ChatMessage(ChatMessageRole.USER.value(), booksData));
        
        ChatCompletionRequest completionRequest = ChatCompletionRequest.builder()
                .model("gpt-4o-mini")
                .messages(messages)
                .temperature(0.7)
                .maxTokens(500)
                .build();
        
        String insights = service.createChatCompletion(completionRequest)
                .getChoices()
                .get(0)
                .getMessage()
                .getContent()
                .trim();
        
        log.info("Generated insights with OpenAI");
        return insights;
    }

    public BookRecommendationResponse recommendBook(String userEmail) {
        log.info("Generating book recommendation for user: {}", userEmail);
        
        try {
            // Get user from email
            User user = userRepository.findByEmail(userEmail)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            // Query all user's books
            String sql = "SELECT title, author, genre FROM books WHERE user_id = ?";
            List<Map<String, Object>> books = jdbcTemplate.queryForList(sql, user.getId());
            
            if (books.isEmpty()) {
                return BookRecommendationResponse.error("You don't have any books yet. Add some books first to get personalized recommendations!");
            }
            
            log.info("Found {} books for user {}", books.size(), userEmail);
            
            // Format books data for OpenAI
            String booksData = formatBooksForRecommendation(books);
            
            // Generate recommendation using OpenAI
            String recommendation = generateRecommendationWithOpenAI(booksData);
            
            // Parse the recommendation (expecting format: "TITLE|||REASON")
            String[] parts = recommendation.split("\\|\\|\\|");
            String bookTitle = parts.length > 0 ? parts[0].trim() : recommendation;
            String reason = parts.length > 1 ? parts[1].trim() : null;
            
            log.info("Successfully generated recommendation for user {}: {}", userEmail, bookTitle);
            return BookRecommendationResponse.success(bookTitle, reason);
            
        } catch (Exception e) {
            log.error("Error generating recommendation for user {}: {}", userEmail, e.getMessage());
            return BookRecommendationResponse.error("Failed to generate recommendation: " + e.getMessage());
        }
    }

    private String formatBooksForRecommendation(List<Map<String, Object>> books) {
        StringBuilder sb = new StringBuilder();
        sb.append("User's Library (").append(books.size()).append(" books):\n\n");
        
        for (Map<String, Object> book : books) {
            sb.append("- ").append(book.get("title"));
            sb.append(" by ").append(book.get("author"));
            sb.append(" (").append(book.get("genre")).append(")");
            sb.append("\n");
        }
        
        return sb.toString();
    }

    private String generateRecommendationWithOpenAI(String booksData) {
        if (openaiApiKey == null || openaiApiKey.isEmpty()) {
            throw new RuntimeException("OpenAI API key is not configured");
        }
        
        OpenAiService service = new OpenAiService(openaiApiKey, Duration.ofSeconds(30));
        
        String recommendationPrompt = """
            You are a book recommendation expert. Based on the user's library, recommend ONE new book they might enjoy.
            
            Analyze their reading preferences:
            - What genres do they read?
            - What authors do they like?
            
            Recommend a book that:
            1. Matches their genre preferences
            2. Is similar in style to authors they enjoy
            3. Is NOT already in their library
            
            IMPORTANT: Return ONLY the book title, followed by |||, followed by a brief reason (one sentence).
            Format: BOOK TITLE|||Reason why this book matches their preferences
            
            Example: "The Night Circus|||Based on your love of fantasy and magical realism, this enchanting novel will captivate you."
            
            Do NOT include any other text, explanations, or formatting.
            
            Here is the user's library:
            """;
        
        List<ChatMessage> messages = new ArrayList<>();
        messages.add(new ChatMessage(ChatMessageRole.SYSTEM.value(), recommendationPrompt));
        messages.add(new ChatMessage(ChatMessageRole.USER.value(), booksData));
        
        ChatCompletionRequest completionRequest = ChatCompletionRequest.builder()
                .model("gpt-4o-mini")
                .messages(messages)
                .temperature(0.8)
                .maxTokens(200)
                .build();
        
        String recommendation = service.createChatCompletion(completionRequest)
                .getChoices()
                .get(0)
                .getMessage()
                .getContent()
                .trim();
        
        log.info("Generated recommendation with OpenAI");
        return recommendation;
    }
}

