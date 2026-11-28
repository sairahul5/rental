package com.omnirental.gateway.config;

import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.ReactiveJwtDecoder;

import java.time.Instant;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class GatewaySecurityConfigTest {

    private final GatewaySecurityConfig config = new GatewaySecurityConfig();

    @Test
    void testJwtDecoderCreation() {
        ReactiveJwtDecoder decoder = config.jwtDecoder("0123456789abcdef0123456789abcdef");
        assertThat(decoder).isNotNull();
    }

    @Test
    void testShortSecretFails() {
        assertThatThrownBy(() -> config.jwtDecoder("short"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("at least 32 characters");
    }

    @Test
    void testJwtAuthenticationConverterExtractsRoleAuthority() {
        Jwt adminJwt = new Jwt(
                "token-value",
                Instant.now(),
                Instant.now().plusSeconds(300),
                Map.of("alg", "HS256"),
                Map.of("sub", "1", "email", "admin@omnistock.com", "role", "ADMIN")
        );

        AbstractAuthenticationToken auth = config.jwtAuthenticationConverter().convert(adminJwt).block();
        assertThat(auth).isNotNull();
        assertThat(auth.getAuthorities())
                .extracting("authority")
                .containsExactly("ROLE_ADMIN");
    }

    @Test
    void testJwtAuthenticationConverterHandlesMissingRole() {
        Jwt noRoleJwt = new Jwt(
                "token-value",
                Instant.now(),
                Instant.now().plusSeconds(300),
                Map.of("alg", "HS256"),
                Map.of("sub", "2", "email", "user@omnistock.com")
        );

        AbstractAuthenticationToken auth = config.jwtAuthenticationConverter().convert(noRoleJwt).block();
        assertThat(auth).isNotNull();
        assertThat(auth.getAuthorities()).isEmpty();
    }
}
