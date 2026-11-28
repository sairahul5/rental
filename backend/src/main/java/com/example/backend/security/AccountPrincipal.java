package com.example.backend.security;

public record AccountPrincipal(Long accountId, String email, String role) {
}
