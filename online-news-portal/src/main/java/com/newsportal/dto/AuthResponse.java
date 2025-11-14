// AuthResponse.java
package com.newsportal.dto;

import com.newsportal.model.Role;

public class AuthResponse {
    private String token;
    private String name;
    private Role role;
    private String message;
    
    // Constructors
    public AuthResponse() {}
    
    public AuthResponse(String token, String name, Role role, String message) {
        this.token = token;
        this.name = name;
        this.role = role;
        this.message = message;
    }
    
    // Getters and Setters
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
