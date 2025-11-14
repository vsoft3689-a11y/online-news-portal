package com.newsportal.controller;

import com.newsportal.dto.LoginRequest;
import com.newsportal.dto.AuthResponse;
import com.newsportal.model.User;
import com.newsportal.model.Role;
import com.newsportal.service.UserService;
import com.newsportal.config.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            // Validate role - don't allow ADMIN registration through this endpoint
            if (request.getRole() == Role.ADMIN) {
                return ResponseEntity.badRequest().body("Admin accounts cannot be created through registration");
            }
            
            User user = userService.registerUser(
                request.getName(), 
                request.getEmail(), 
                request.getPassword(), 
                request.getRole()
            );
            
            String token = jwtUtil.generateToken(user.getEmail());
            AuthResponse response = new AuthResponse(
                token, user.getName(), user.getRole(), "Registration successful"
            );
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            System.out.println("=== LOGIN ATTEMPT ===");
            System.out.println("Email: " + request.getEmail());
            System.out.println("Password: " + request.getPassword());
            
            var userOpt = userService.findByEmail(request.getEmail());
            
            if (userOpt.isEmpty()) {
                System.out.println("User not found with email: " + request.getEmail());
                return ResponseEntity.badRequest().body("Invalid credentials");
            }
            
            User user = userOpt.get();
            System.out.println("Found user: " + user.getName());
            System.out.println("Stored password: " + user.getPassword());
            
            // SIMPLE PLAIN TEXT COMPARISON - This will work!
            boolean passwordMatches = request.getPassword().equals(user.getPassword());
            System.out.println("Password matches: " + passwordMatches);
            
            if (!passwordMatches) {
                return ResponseEntity.badRequest().body("Invalid credentials");
            }
            
            if (!user.isActive()) {
                return ResponseEntity.badRequest().body("Account is deactivated");
            }
            
            // Generate token
            String token = jwtUtil.generateToken(user.getEmail());
            AuthResponse response = new AuthResponse(
                token, user.getName(), user.getRole(), "Login successful"
            );
            
            System.out.println("Login SUCCESSFUL for: " + user.getEmail());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("Login error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Login failed: " + e.getMessage());
        }
    }
    
    // Inner class for register request
    public static class RegisterRequest {
        private String name;
        private String email;
        private String password;
        private Role role;
        
        // Getters and Setters
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        
        public Role getRole() { return role; }
        public void setRole(Role role) { this.role = role; }
    }
}