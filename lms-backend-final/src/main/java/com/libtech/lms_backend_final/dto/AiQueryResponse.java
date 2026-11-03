package com.libtech.lms_backend_final.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AiQueryResponse {
    private boolean success;
    private String message;
    private List<Map<String, Object>> results;
    private String queryType; // "books", "users", "general"
    
    public static AiQueryResponse success(List<Map<String, Object>> results, String queryType) {
        return new AiQueryResponse(true, "Query executed successfully", results, queryType);
    }
    
    public static AiQueryResponse error(String message) {
        return new AiQueryResponse(false, message, null, null);
    }
}

