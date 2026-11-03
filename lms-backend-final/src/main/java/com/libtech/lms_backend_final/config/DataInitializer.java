package com.libtech.lms_backend_final.config;
import com.libtech.lms_backend_final.model.Book;
import com.libtech.lms_backend_final.model.Role;
import com.libtech.lms_backend_final.model.User;
import com.libtech.lms_backend_final.repository.BookRepository;
import com.libtech.lms_backend_final.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BookRepository bookRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        //Krijoj admin user
        if (!userRepository.existsByEmail("admin@library.com")) {
            User admin = new User();
            admin.setName("Admin User");
            admin.setEmail("admin@library.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
            System.out.println("Admin user created: admin@library.com / admin123");
        }

        //Krijoj regular user
        if (!userRepository.existsByEmail("drini@library.com")) {
            User user = new User();
            user.setName("Drini Dalipaj");
            user.setEmail("drini@library.com");
            user.setPassword(passwordEncoder.encode("drini123"));
            user.setRole(Role.USER);
            User savedUser = userRepository.save(user);

            //Disa ample books
            Book book1 = new Book();
            book1.setTitle("Kronike ne Gur");
            book1.setAuthor("Ismail Kadare");
            book1.setGenre("Classic");
            book1.setReadingStatus("completed");
            book1.setUser(savedUser);
            bookRepository.save(book1);

            Book book2 = new Book();
            book2.setTitle("1984");
            book2.setAuthor("George Orwell");
            book2.setGenre("Dystopian");
            book2.setReadingStatus("reading");
            book2.setUser(savedUser);
            bookRepository.save(book2);

            Book book3 = new Book();
            book3.setTitle("Gjeneral i Ushtrise se Vdekur");
            book3.setAuthor("Ismail Kadare");
            book3.setGenre("Novel");
            book3.setReadingStatus("to-read");
            book3.setUser(savedUser);
            bookRepository.save(book3);

            System.out.println("Regular user created: drini@library.com / drini123");
            System.out.println("Sample books added ");
        }
    }
}
