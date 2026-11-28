package com.example.backend;

import com.example.backend.entity.Account;
import com.example.backend.entity.AccountRole;
import com.example.backend.entity.AccountStatus;
import com.example.backend.repository.AccountRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class BackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(BackendApplication.class, args);
	}

	@Bean
	public CommandLineRunner initAdminUser(AccountRepository accountRepository, PasswordEncoder passwordEncoder) {
		return args -> {
			seedAdmin(accountRepository, passwordEncoder, "admin@omnistock.com", "OmniStock Admin", "Admin@123");
			seedAdmin(accountRepository, passwordEncoder, "admin@omnirental.com", "Rahul Admin", "Rahul#1#2#3");
		};
	}

	private void seedAdmin(
			AccountRepository accountRepository,
			PasswordEncoder passwordEncoder,
			String email,
			String fullName,
			String rawPassword
	) {
		accountRepository.findByEmailIgnoreCase(email).ifPresentOrElse(
			account -> {
				account.setRole(AccountRole.ADMIN);
				account.setPasswordHash(passwordEncoder.encode(rawPassword));
				account.setFullName(fullName);
				account.setStatus(AccountStatus.ACTIVE);
				accountRepository.save(account);
			},
			() -> {
				Account admin = new Account();
				admin.setEmail(email);
				admin.setFullName(fullName);
				admin.setPasswordHash(passwordEncoder.encode(rawPassword));
				admin.setRole(AccountRole.ADMIN);
				admin.setStatus(AccountStatus.ACTIVE);
				accountRepository.save(admin);
			}
		);
	}
}