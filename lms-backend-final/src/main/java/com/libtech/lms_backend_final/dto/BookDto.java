package com.libtech.lms_backend_final.dto;

import com.libtech.lms_backend_final.model.Book;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class BookDto {
    private Long id;
    private String title;
    private String author;
    private String genre;
    private String readingStatus;
    private Long userId;
    private String userName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public BookDto(Book book) {
        this.id = book.getId();
        this.title = book.getTitle();
        this.author = book.getAuthor();
        this.genre = book.getGenre();
        this.readingStatus = book.getReadingStatus();
        this.userId = book.getUser().getId();
        this.userName = book.getUser().getName();
        this.createdAt = book.getCreatedAt();
        this.updatedAt = book.getUpdatedAt();
    }
}
