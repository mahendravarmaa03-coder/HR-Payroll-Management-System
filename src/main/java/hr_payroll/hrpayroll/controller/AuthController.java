
package hr_payroll.hrpayroll.controller;

import hr_payroll.hrpayroll.entity.User;
import hr_payroll.hrpayroll.service.UserService;
import hr_payroll.hrpayroll.security.JwtService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;

    public AuthController(
            UserService userService,
            JwtService jwtService) {

        this.userService = userService;
        this.jwtService = jwtService;
    }

    // User Login
    @PostMapping("/login")
    public Map<String, Object> login(
            @RequestBody Map<String, String> request) {

        String username = request.get("username");
        String password = request.get("password");

        User user = userService.login(username, password);

        String token = jwtService.generateToken(
                user.getUsername(),
                user.getRole()
        );

        return Map.of(
                "message", "Login successful",
                "userId", user.getUserId(),
                "username", user.getUsername(),
                "role", user.getRole(),
                "token", token
        );
    }

    // Register New User
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> register(
            @RequestBody Map<String, String> request) {

        User user = new User();

        user.setUsername(request.get("username"));
        user.setPasswordHash(request.get("password"));
        user.setRole(request.get("role"));
        user.setActive(true);

        if (request.get("employeeId") != null
                && !request.get("employeeId").isBlank()) {

            user.setEmployeeId(
                    Long.valueOf(request.get("employeeId"))
            );
        }

        User savedUser = userService.createUser(user);

        return Map.of(
                "message", "User created successfully",
                "userId", savedUser.getUserId(),
                "username", savedUser.getUsername(),
                "role", savedUser.getRole(),
                "employeeId", savedUser.getEmployeeId() == null
                        ? 0L : savedUser.getEmployeeId()
        );
    }

    // Admin Password Reset
    @PostMapping("/reset-password")
    public Map<String, String> resetPassword(
            @RequestBody Map<String, String> request) {

        userService.resetPassword(
                request.get("username"),
                request.get("newPassword")
        );

        return Map.of(
                "message", "Password reset successful"
        );
    }
}
