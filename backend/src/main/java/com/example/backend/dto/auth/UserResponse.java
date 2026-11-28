package com.example.backend.dto.auth;

import com.example.backend.entity.Account;
import com.example.backend.entity.AccountRole;
import com.example.backend.entity.AccountStatus;

public record UserResponse(
        Long id,
        String email,
        String fullName,
        AccountRole role,
        AccountStatus status
) {
    public static UserResponse from(Account account) {
        return new UserResponse(
                account.getId(),
                account.getEmail(),
                account.getFullName(),
                account.getRole(),
                account.getStatus()
        );
    }
}
