package com.mohomad.portfolio.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
        @NotBlank @Size(max = 254) String email,
        @NotBlank @Size(max = 72) String password
    ) {}

    public record AccountResponse(String id, String name, String email, String role) {
        static AccountResponse from(UserDocument account) {
            return new AccountResponse(
                account.getId(), account.getName(), account.getEmail(), account.getRole()
            );
        }
    }
}
