package com.libtech.lms_backend_final.service;

import com.libtech.lms_backend_final.dto.UserDto;
import com.libtech.lms_backend_final.model.Role;
import com.libtech.lms_backend_final.model.User;
import com.libtech.lms_backend_final.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    // Funksioni getAllUsers, vetem nga ADMINI
    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserDto::new)
                .collect(Collectors.toList());
    }

    //Funksioni merr user nga id
    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return new UserDto(user);
    }

    //Delete user, vetem per ADMIN
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        userRepository.delete(user);
    }

    //Promovo USER --> ADMIN
    public UserDto promoteToAdmin(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(Role.ADMIN);
        User updatedUser = userRepository.save(user);
        return new UserDto(updatedUser);
    }
}


