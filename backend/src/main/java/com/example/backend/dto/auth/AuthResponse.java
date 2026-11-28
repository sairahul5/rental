package com.example.backend.dto.auth;

public record AuthResponse(
        String accessToken,
        long accessTokenExpiresIn,
        UserResponse user
) {
}
