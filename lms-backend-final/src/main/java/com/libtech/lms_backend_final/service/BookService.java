package com.libtech.lms_backend_final.service;

import com.libtech.lms_backend_final.dto.BookDto;
import com.libtech.lms_backend_final.dto.BookRequest;
import com.libtech.lms_backend_final.model.Book;
import com.libtech.lms_backend_final.model.Role;
import com.libtech.lms_backend_final.model.User;
import com.libtech.lms_backend_final.repository.BookRepository;
import com.libtech.lms_backend_final.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final UserRepository userRepository;

   // Authenticate userin e momentit
    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Kontrolloj nese eshte ADMIN
    private boolean isAdmin() {
        User user = getCurrentUser();
        return user.getRole() == Role.ADMIN;
    }

    // Krijoj liber te ri
    public BookDto createBook(BookRequest request) {
        User user = getCurrentUser();

        Book book = new Book();
        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setGenre(request.getGenre());
        book.setReadingStatus(request.getReadingStatus());
        book.setUser(user);

        Book savedBook = bookRepository.save(book);
        return new BookDto(savedBook);
    }

    //Funksioni getAll Books
    public List<BookDto> getAllBooks(String scope) {
        List<Book> books;

        // Nese scope = "all",  atehere duhet te kontrolloj nese user eshte admin
        // Nese eshte user admin kthen te gjithe librat ne sistem
        if ("all".equalsIgnoreCase(scope)) {
            if (!isAdmin()) {
                throw new RuntimeException("Access denied: Only admins can view all books");
            }
            // Admin u verifikua, kthen te gjithe librat
            books = bookRepository.findAll();
        } else {
            // Kthehen vetem librat e user
            User user = getCurrentUser();
            books = bookRepository.findByUserId(user.getId());
        }

        return books.stream()
                .map(BookDto::new)
                .collect(Collectors.toList());
    }

    // Merr librin nga ID
    public BookDto getBookById(Long id) {
        Book book;

        if (isAdmin()) {
            book = bookRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Book not found"));
        } else {
            User user = getCurrentUser();
            book = bookRepository.findByIdAndUserId(id, user.getId())
                    .orElseThrow(() -> new RuntimeException("Book not found or access denied"));
        }

        return new BookDto(book);
    }

    // Update book
    public BookDto updateBook(Long id, BookRequest request) {
        Book book;

        if (isAdmin()) {
            book = bookRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Book not found"));
        } else {
            User user = getCurrentUser();
            book = bookRepository.findByIdAndUserId(id, user.getId())
                    .orElseThrow(() -> new RuntimeException("Book not found or access denied"));
        }

        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setGenre(request.getGenre());
        book.setReadingStatus(request.getReadingStatus());

        Book updatedBook = bookRepository.save(book);
        return new BookDto(updatedBook);
    }

    // Delete book
    public void deleteBook(Long id) {
        Book book;

        if (isAdmin()) {
            book = bookRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Book not found"));
        } else {
            User user = getCurrentUser();
            book = bookRepository.findByIdAndUserId(id, user.getId())
                    .orElseThrow(() -> new RuntimeException("Book not found or access denied"));
        }

        bookRepository.delete(book);
    }

    // Filtro librat by genre
    public List<BookDto> getBooksByGenre(String genre) {
        User user = getCurrentUser();
        List<Book> books = bookRepository.findByUserIdAndGenre(user.getId(), genre);

        return books.stream()
                .map(BookDto::new)
                .collect(Collectors.toList());
    }

    // Filtro librat nga reading status
    public List<BookDto> getBooksByStatus(String status) {
        User user = getCurrentUser();
        List<Book> books = bookRepository.findByUserIdAndReadingStatus(user.getId(), status);

        return books.stream()
                .map(BookDto::new)
                .collect(Collectors.toList());
    }
}