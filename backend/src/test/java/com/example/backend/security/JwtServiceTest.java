package com.example.backend.security;

import com.example.backend.entity.Account;
import com.example.backend.entity.AccountRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private static final String SECRET = "0123456789abcdef0123456789abcdef"; // 32 chars
    private static final long EXPIRATION = 3600000L; // 1 hr

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(SECRET, EXPIRATION);
    }

    @Test
    void testCreateAndParseAccessToken() {
        Account account = new Account();
        account.setId(42L);
        account.setEmail("manager@omnistock.com");
        account.setRole(AccountRole.MANAGER);

        String token = jwtService.createAccessToken(account);

        assertNotNull(token);
        assertFalse(token.isBlank());

        AccountPrincipal principal = jwtService.parse(token);

        assertNotNull(principal);
        assertEquals(42L, principal.accountId());
        assertEquals("manager@omnistock.com", principal.email());
        assertEquals("MANAGER", principal.role());
    }

    @Test
    void testShortSecretThrowsException() {
        assertThrows(IllegalArgumentException.class, () -> new JwtService("short-secret", EXPIRATION));
    }
}
