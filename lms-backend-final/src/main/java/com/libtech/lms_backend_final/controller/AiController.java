package com.libtech.lms_backend_final.controller;

import com.libtech.lms_backend_final.dto.AiInsightRequest;
import com.libtech.lms_backend_final.dto.AiInsightResponse;
import com.libtech.lms_backend_final.dto.AiQueryRequest;
import com.libtech.lms_backend_final.dto.AiQueryResponse;
import com.libtech.lms_backend_final.dto.BookRecommendationResponse;
import com.libtech.lms_backend_final.service.AiService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;

    @PostMapping("/get_recommendations")
    public ResponseEntity<AiQueryResponse> getRecommendations(@Valid @RequestBody AiQueryRequest request) {
        try {
            AiQueryResponse response = aiService.processQuery(request.getQuestion());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.ok(AiQueryResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/generate_insights")
    public ResponseEntity<AiInsightResponse> generateInsights(@Valid @RequestBody AiInsightRequest request) {
        try {
            AiInsightResponse response = aiService.generateUserInsights(request.getUserId());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.ok(AiInsightResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/recommend_book")
    public ResponseEntity<BookRecommendationResponse> recommendBook(Authentication authentication) {
        try {
            String userEmail = authentication.getName();
            BookRecommendationResponse response = aiService.recommendBook(userEmail);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.ok(BookRecommendationResponse.error(e.getMessage()));
        }
    }
}

