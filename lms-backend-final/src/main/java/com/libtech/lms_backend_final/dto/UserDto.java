package com.libtech.lms_backend_final.dto;

import com.libtech.lms_backend_final.model.User;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class UserDto {
    private Long id;
    private String name;
    private String email;
    private String role;
    private LocalDateTime createdAt;

    //Perdor UserDto constructer per te kaluar nga User Entity tek UserDto
    public UserDto(User user){
        this.id = user.getId();
        this.name = user.getName();
        this.email = user.getEmail();
        this.role = user.getRole().name();
        this.createdAt = user.getCreatedAt();

    }
}
