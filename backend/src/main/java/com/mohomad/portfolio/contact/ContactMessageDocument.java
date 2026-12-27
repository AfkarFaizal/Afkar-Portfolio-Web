package com.mohomad.portfolio.contact;

import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("contact_messages")
public class ContactMessageDocument {
    @Id
    private String id;
    private String name;
    private String email;
    private String message;
    private Instant createdAt;

    public ContactMessageDocument() {}

    public ContactMessageDocument(String name, String email, String message, Instant createdAt) {
        this.name = name;
        this.email = email;
        this.message = message;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getMessage() { return message; }
    public Instant getCreatedAt() { return createdAt; }
}
