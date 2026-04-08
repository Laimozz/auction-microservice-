package com.example.auth_service;


import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.example.auth_service.Enum.Role;
import com.example.auth_service.entity.Account;
import com.example.auth_service.repository.AccountRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private static final String ADMIN_USERNAME = "admin";
    private static final String ADMIN_PASSWORD = "admin123";

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        accountRepository.findByUsername(ADMIN_USERNAME)
                .ifPresentOrElse(this::syncAdminAccount, this::createAdminAccount);
    }

    private void syncAdminAccount(Account admin) {
        boolean shouldUpdate = false;

        if (admin.getRole() != Role.ADMIN) {
            admin.setRole(Role.ADMIN);
            shouldUpdate = true;
        }

        if (!passwordEncoder.matches(ADMIN_PASSWORD, admin.getPassword())) {
            admin.setPassword(passwordEncoder.encode(ADMIN_PASSWORD));
            shouldUpdate = true;
        }

        if (shouldUpdate) {
            accountRepository.save(admin);
        }
    }

    private void createAdminAccount() {
        Account admin = Account.builder()
                .username(ADMIN_USERNAME)
                .password(passwordEncoder.encode(ADMIN_PASSWORD))
                .role(Role.ADMIN)
                .build();
        accountRepository.save(admin);
    }
}
