package com.example.backend.service;

import com.example.backend.dto.auth.AuthResponse;
import com.example.backend.dto.auth.AuthResult;
import com.example.backend.dto.auth.LoginRequest;
import com.example.backend.dto.auth.RefreshRequest;
import com.example.backend.dto.auth.RegisterRequest;
import com.example.backend.dto.auth.UserResponse;
import com.example.backend.entity.Account;
import com.example.backend.entity.AccountRole;
import com.example.backend.entity.AccountStatus;
import com.example.backend.entity.Customer;
import com.example.backend.entity.RefreshToken;
import com.example.backend.repository.AccountRepository;
import com.example.backend.repository.CustomerRepository;
import com.example.backend.repository.RefreshTokenRepository;
import com.example.backend.security.AccountPrincipal;
import com.example.backend.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class AuthService {

    private final AccountRepository accountRepository;
    private final CustomerRepository customerRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final long refreshExpiration;
    private final String googleClientId;
    private volatile JwtDecoder googleJwtDecoder;

    public AuthService(
            AccountRepository accountRepository,
            CustomerRepository customerRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${jwt.refresh-expiration}") long refreshExpiration,
            @Value("${google.client-id:}") String googleClientId
    ) {
        this.accountRepository = accountRepository;
        this.customerRepository = customerRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshExpiration = refreshExpiration;
        this.googleClientId = googleClientId != null ? googleClientId.trim() : "";
    }

    @Transactional
    public AuthResult register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        validateRegistration(email, request.password(), request.fullName());
        if (accountRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        Account account = new Account();
        account.setEmail(email);
        account.setFullName(request.fullName().trim());
        account.setPasswordHash(passwordEncoder.encode(request.password()));
        account.setRole(AccountRole.CUSTOMER);
        account.setStatus(AccountStatus.ACTIVE);
        account = accountRepository.save(account);
        linkCustomerProfile(account);

        return issueTokens(account);
    }

    @Transactional
    public AuthResult login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        Account account = accountRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (account.getStatus() != AccountStatus.ACTIVE
                || !passwordEncoder.matches(request.password(), account.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        account.setLastLoginAt(LocalDateTime.now());
        accountRepository.save(account);
        return issueTokens(account);
    }

    @Transactional
    public AuthResult loginWithGoogle(String credential) {
        if (credential == null || credential.isBlank()) {
            throw new BadCredentialsException("Google ID token is required");
        }

        Jwt googleJwt = verifyGoogleToken(credential);
        String email = normalizeEmail(googleJwt.getClaimAsString("email"));
        if (email.isBlank()) {
            throw new BadCredentialsException("Google account email is missing");
        }

        String fullName = googleJwt.getClaimAsString("name");
        if (fullName == null || fullName.isBlank()) {
            fullName = email.substring(0, email.indexOf('@'));
        }

        final String resolvedName = fullName.trim();
        final AccountRole assignedRole = "sairahuladabala123@gmail.com".equalsIgnoreCase(email)
                ? AccountRole.ADMIN
                : AccountRole.CUSTOMER;

        Account account = accountRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            Account created = new Account();
            created.setEmail(email);
            created.setFullName(resolvedName);
            created.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
            created.setRole(assignedRole);
            created.setStatus(AccountStatus.ACTIVE);
            Account saved = accountRepository.save(created);
            linkCustomerProfile(saved);
            return saved;
        });

        account.setRole(assignedRole);

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BadCredentialsException("Account is not active");
        }

        account.setLastLoginAt(LocalDateTime.now());
        accountRepository.save(account);
        return issueTokens(account);
    }

    private Jwt verifyGoogleToken(String credential) {
        try {
            if (googleJwtDecoder == null) {
                googleJwtDecoder = NimbusJwtDecoder
                        .withJwkSetUri("https://www.googleapis.com/oauth2/v3/certs")
                        .build();
            }
            Jwt jwt = googleJwtDecoder.decode(credential);
            String issuer = jwt.getIssuer() != null ? jwt.getIssuer().toString() : "";
            if (!"https://accounts.google.com".equals(issuer) && !"accounts.google.com".equals(issuer)) {
                throw new BadCredentialsException("Invalid Google token issuer");
            }
            if (!googleClientId.isBlank() && (jwt.getAudience() == null || !jwt.getAudience().contains(googleClientId))) {
                throw new BadCredentialsException("Google token audience mismatch");
            }
            return jwt;
        } catch (JwtException ex) {
            throw new BadCredentialsException("Invalid or expired Google ID token");
        }
    }

    @Transactional
    public AuthResult refresh(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new BadCredentialsException("Refresh token is required");
        }

        RefreshToken stored = refreshTokenRepository.findByTokenHash(hash(rawRefreshToken))
                .orElseThrow(() -> new BadCredentialsException("Invalid refresh token"));
        if (stored.getRevokedAt() != null || stored.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadCredentialsException("Invalid refresh token");
        }

        Account account = stored.getAccount();
        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BadCredentialsException("Account is not active");
        }

        stored.setRevokedAt(LocalDateTime.now());
        refreshTokenRepository.save(stored);
        return issueTokens(account);
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }
        refreshTokenRepository.findByTokenHash(hash(rawRefreshToken)).ifPresent(token -> {
            token.setRevokedAt(LocalDateTime.now());
            refreshTokenRepository.save(token);
        });
    }

    @Transactional(readOnly = true)
    public UserResponse currentUser(AccountPrincipal principal) {
        Account account = accountRepository.findById(principal.accountId())
                .orElseThrow(() -> new BadCredentialsException("Account no longer exists"));
        return UserResponse.from(account);
    }

    private AuthResult issueTokens(Account account) {
        String rawRefreshToken = UUID.randomUUID().toString() + UUID.randomUUID();
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setAccount(account);
        refreshToken.setTokenHash(hash(rawRefreshToken));
        refreshToken.setExpiresAt(LocalDateTime.now().plusNanos(refreshExpiration * 1_000_000));
        refreshTokenRepository.save(refreshToken);

        return new AuthResult(
            new AuthResponse(
                jwtService.createAccessToken(account),
                jwtService.getAccessExpiration(),
                UserResponse.from(account)
            ),
            rawRefreshToken
        );
    }

    private void linkCustomerProfile(Account account) {
        Customer customer = customerRepository.findByEmail(account.getEmail()).orElseGet(Customer::new);
        customer.setAccount(account);
        if (customer.getFullName() == null) {
            customer.setFullName(account.getFullName());
        }
        if (customer.getEmail() == null) {
            customer.setEmail(account.getEmail());
        }
        customerRepository.save(customer);
    }

    private void validateRegistration(String email, String password, String fullName) {
        if (email.isBlank() || !email.contains("@")) {
            throw new IllegalArgumentException("A valid email is required");
        }
        if (password == null || password.length() < 8) {
            throw new IllegalArgumentException("Password must contain at least 8 characters");
        }
        if (fullName == null || fullName.isBlank()) {
            throw new IllegalArgumentException("Full name is required");
        }
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }

    private String hash(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }
}
