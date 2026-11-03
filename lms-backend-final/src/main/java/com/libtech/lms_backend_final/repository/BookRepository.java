package com.libtech.lms_backend_final.repository;

import com.libtech.lms_backend_final.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {

    List<Book> findByUserId(Long userId);

    List<Book> findByUserIdAndGenre(Long userId, String genre);

    List<Book> findByUserIdAndReadingStatus(Long userId, String readingStatus);

    Optional<Book> findByIdAndUserId(Long id, Long userId);
}
