package com.example.backend.dto.auth;

public record RegisterRequest(String email, String password, String fullName) {
}
