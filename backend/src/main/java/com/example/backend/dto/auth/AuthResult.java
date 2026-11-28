package com.example.backend.dto.auth;

public record AuthResult(AuthResponse response, String refreshToken) {
}