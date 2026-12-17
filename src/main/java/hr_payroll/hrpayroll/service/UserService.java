
package hr_payroll.hrpayroll.service;

import hr_payroll.hrpayroll.entity.User;
import hr_payroll.hrpayroll.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Find User By Username
    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Verify Login Credentials
    public User login(String username, String password) {

        User user = getUserByUsername(username);

        if (!Boolean.TRUE.equals(user.getActive())) {
            throw new RuntimeException("User account is inactive");
        }

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new RuntimeException("Invalid username or password");
        }

        return user;
    }

    // Create User With Encrypted Password
    public User createUser(User user) {

        user.setPasswordHash(
                passwordEncoder.encode(user.getPasswordHash())
        );

        return userRepository.save(user);
    }

    // Admin Password Reset
    public User resetPassword(String username, String newPassword) {

        User user = getUserByUsername(username);

        user.setPasswordHash(
                passwordEncoder.encode(newPassword)
        );

        return userRepository.save(user);
    }
}
