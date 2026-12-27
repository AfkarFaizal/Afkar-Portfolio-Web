package com.mohomad.portfolio.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

class OwnerBootstrapTest {
    private final UserRepository users = org.mockito.Mockito.mock(UserRepository.class);
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Test
    void migratesExistingAdministratorToConfiguredCredentials() {
        String configuredPassword = "Afkar@2003";
        UserDocument existing = new UserDocument(
            "owner@localhost.test", "Old owner", passwordEncoder.encode("old-password-123"), "ADMIN"
        );
        when(users.findByEmail("owner@test.gmail.com")).thenReturn(Optional.empty());
        when(users.findAllByRole("ADMIN")).thenReturn(List.of(existing));

        OwnerBootstrap bootstrap = new OwnerBootstrap(
            users, passwordEncoder, "owner@test.gmail.com", configuredPassword, "Portfolio owner"
        );

        bootstrap.run(new DefaultApplicationArguments(new String[0]));

        assertEquals("owner@test.gmail.com", existing.getEmail());
        assertEquals("Portfolio owner", existing.getName());
        assertTrue(passwordEncoder.matches(configuredPassword, existing.getPasswordHash()));
        verify(users).save(existing);
    }

    @Test
    void rejectsPasswordShorterThanTenCharacters() {
        OwnerBootstrap bootstrap = new OwnerBootstrap(
            users, passwordEncoder, "owner@test.gmail.com", "short", "Portfolio owner"
        );

        assertThrows(
            IllegalStateException.class,
            () -> bootstrap.run(new DefaultApplicationArguments(new String[0]))
        );
        verifyNoInteractions(users);
    }

    @Test
    void migratesOneOwnerAndDemotesOtherAdministratorsWithoutDeletingThem() {
        String configuredPassword = "Afkar@2003";
        UserDocument owner = new UserDocument(
            "first@example.com", "First", passwordEncoder.encode("old-password-123"), "ADMIN"
        );
        UserDocument additionalAdmin = new UserDocument(
            "second@example.com", "Second", passwordEncoder.encode("other-password-123"), "ADMIN"
        );
        when(users.findByEmail("owner@test.gmail.com")).thenReturn(Optional.empty());
        when(users.findAllByRole("ADMIN")).thenReturn(List.of(owner, additionalAdmin));
        OwnerBootstrap bootstrap = new OwnerBootstrap(
            users, passwordEncoder, "owner@test.gmail.com", configuredPassword, "Portfolio owner"
        );

        bootstrap.run(new DefaultApplicationArguments(new String[0]));

        assertEquals("owner@test.gmail.com", owner.getEmail());
        assertEquals("ADMIN", owner.getRole());
        assertTrue(passwordEncoder.matches(configuredPassword, owner.getPasswordHash()));
        assertEquals("USER", additionalAdmin.getRole());
        verify(users).save(owner);
        verify(users).save(additionalAdmin);
    }
}
