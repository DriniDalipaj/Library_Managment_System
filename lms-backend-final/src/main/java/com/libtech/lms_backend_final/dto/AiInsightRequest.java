package com.libtech.lms_backend_final.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AiInsightRequest {
    
    @NotNull(message = "User ID is required")
    private Long userId;
}

