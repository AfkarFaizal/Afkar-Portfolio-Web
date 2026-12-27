package com.mohomad.portfolio.contact;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public final class ContactDtos {
    private ContactDtos() {}

    public record ContactRequest(
        @NotBlank @Size(min = 2, max = 100) String name,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(min = 10, max = 2000) String message,
        @Size(max = 200) String website
    ) {}

    public record ContactResponse(
        String id, String name, String email, String message, Instant createdAt
    ) {
        static ContactResponse from(ContactMessageDocument doc) {
            return new ContactResponse(
                doc.getId(), doc.getName(), doc.getEmail(), doc.getMessage(), doc.getCreatedAt()
            );
        }
    }
}
