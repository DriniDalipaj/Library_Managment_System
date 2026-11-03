package com.libtech.lms_backend_final.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthDto {
    private String token;
    private Long userId;
    private String name;
    private String email;
    private String role;
}
