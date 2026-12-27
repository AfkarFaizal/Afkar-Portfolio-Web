package com.mohomad.portfolio.auth;

import java.util.List;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class OwnerBootstrap implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(OwnerBootstrap.class);
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String email;
    private final String password;
    private final String name;

    public OwnerBootstrap(
        UserRepository users,
        PasswordEncoder passwordEncoder,
        @Value("${app.admin.email}") String email,
        @Value("${app.admin.password}") String password,
        @Value("${app.admin.name}") String name
    ) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.email = email == null ? "" : email.trim();
        this.password = password == null ? "" : password;
        this.name = name == null || name.isBlank() ? "Portfolio owner" : name.trim();
    }

    @Override
    public void run(ApplicationArguments args) {
        if (email.isBlank() || password.isBlank()) {
            throw new IllegalStateException(
                "Set APP_ADMIN_EMAIL and APP_ADMIN_PASSWORD before starting the application."
            );
        }
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new IllegalStateException("APP_ADMIN_EMAIL must be a valid email address.");
        }
        if (password.length() < 10 || password.length() > 72) {
            throw new IllegalStateException("APP_ADMIN_PASSWORD must be between 10 and 72 characters.");
        }

        String normalizedEmail = UserAccountService.normalizeEmail(email);
        List<UserDocument> administrators = users.findAllByRole("ADMIN");
        UserDocument account = users.findByEmail(normalizedEmail).orElse(null);
        if (account != null && !"ADMIN".equals(account.getRole())) {
            throw new IllegalStateException(
                "The configured owner email is already registered with a non-admin role."
            );
        }
        if (account == null && !administrators.isEmpty()) {
            account = administrators.get(0);
        }

        if (account == null) {
            users.save(new UserDocument(
                normalizedEmail, name, passwordEncoder.encode(password), "ADMIN"
            ));
            log.info("Initialized administrator account.");
            return;
        }

        String previousEmail = account.getEmail();
        account.setEmail(normalizedEmail);
        account.setName(name);
        if (!passwordEncoder.matches(password, account.getPasswordHash())) {
            account.setPasswordHash(passwordEncoder.encode(password));
        }
        users.save(account);

        // Preserve duplicate accounts while ensuring only the configured owner has admin access.
        int demotedCount = 0;
        for (UserDocument administrator : administrators) {
            if (administrator != account && !administrator.getEmail().equals(previousEmail)) {
                administrator.setRole("USER");
                users.save(administrator);
                demotedCount++;
            }
        }
        log.info(
            "Synchronized configured administrator account; demoted {} additional administrator account(s).",
            demotedCount
        );
    }
}
