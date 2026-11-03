package com.libtech.lms_backend_final.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookRecommendationResponse {
    private boolean success;
    private String message;
    private String bookTitle;
    private String reason;
    
    public static BookRecommendationResponse success(String bookTitle, String reason) {
        return new BookRecommendationResponse(true, "Recommendation generated successfully", bookTitle, reason);
    }
    
    public static BookRecommendationResponse error(String message) {
        return new BookRecommendationResponse(false, message, null, null);
    }
}

