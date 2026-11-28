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

	public static final String ADMIN_EMAIL = "sairahuladabala123@gmail.com";

	public static void main(String[] args) {
		SpringApplication.run(BackendApplication.class, args);
	}

	@Bean
	public CommandLineRunner initAdminUser(AccountRepository accountRepository, PasswordEncoder passwordEncoder) {
		return args -> {
			seedAccount(accountRepository, passwordEncoder, ADMIN_EMAIL, "Sai Rahul", "Admin@123", AccountRole.ADMIN);
			demoteIfPresent(accountRepository, "admin@omnistock.com");
			demoteIfPresent(accountRepository, "admin@omnirental.com");
		};
	}

	private void seedAccount(
			AccountRepository accountRepository,
			PasswordEncoder passwordEncoder,
			String email,
			String fullName,
			String rawPassword,
			AccountRole role
	) {
		accountRepository.findByEmailIgnoreCase(email).ifPresentOrElse(
			account -> {
				account.setRole(role);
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
				admin.setRole(role);
				admin.setStatus(AccountStatus.ACTIVE);
				accountRepository.save(admin);
			}
		);
	}

	private void demoteIfPresent(AccountRepository accountRepository, String email) {
		accountRepository.findByEmailIgnoreCase(email).ifPresent(account -> {
			if (account.getRole() != AccountRole.CUSTOMER) {
				account.setRole(AccountRole.CUSTOMER);
				accountRepository.save(account);
			}
		});
	}
}
