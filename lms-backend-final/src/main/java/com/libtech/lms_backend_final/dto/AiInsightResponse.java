package com.libtech.lms_backend_final.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AiInsightResponse {
    private boolean success;
    private String message;
    private String insights;
    
    public static AiInsightResponse success(String insights) {
        return new AiInsightResponse(true, "Insights generated successfully", insights);
    }
    
    public static AiInsightResponse error(String message) {
        return new AiInsightResponse(false, message, null);
    }
}

