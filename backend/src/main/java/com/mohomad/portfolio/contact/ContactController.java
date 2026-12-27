package com.mohomad.portfolio.contact;

import com.mohomad.portfolio.contact.ContactDtos.ContactRequest;
import com.mohomad.portfolio.contact.ContactDtos.ContactResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/contact")
public class ContactController {
    private static final int MAX_REQUESTS_PER_WINDOW = 5;
    private static final long WINDOW_MILLIS = 10 * 60 * 1000L;

    private final ContactMessageRepository messages;
    private final Map<String, Deque<Long>> rateBuckets = new ConcurrentHashMap<>();

    public ContactController(ContactMessageRepository messages) {
        this.messages = messages;
    }

    @PostMapping
    public ResponseEntity<Map<String, String>> submit(
        @Valid @RequestBody ContactRequest request,
        HttpServletRequest servletRequest
    ) {
        // Honeypot spam trap: bots filling the hidden field get a silent 202 without saving
        if (request.website() != null && !request.website().isBlank()) {
            return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(Map.of("message", "Message received."));
        }

        String clientKey = servletRequest.getRemoteAddr();
        if (isRateLimited(clientKey)) {
            throw new ResponseStatusException(
                HttpStatus.TOO_MANY_REQUESTS,
                "Too many messages sent recently. Please try again later."
            );
        }

        String cleanName = sanitize(request.name(), false, 100);
        String cleanEmail = sanitize(request.email(), false, 254).toLowerCase();
        String cleanMessage = sanitize(request.message(), true, 2000);

        if (cleanName.length() < 2 || cleanMessage.length() < 10) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Please provide a valid name and message."
            );
        }

        messages.save(new ContactMessageDocument(cleanName, cleanEmail, cleanMessage, Instant.now()));
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(Map.of("message", "Message sent successfully."));
    }

    @GetMapping
    public List<ContactResponse> list() {
        return messages.findAllByOrderByCreatedAtDesc().stream().map(ContactResponse::from).toList();
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        ContactMessageDocument doc = messages.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Message not found."));
        messages.delete(doc);
    }

    private boolean isRateLimited(String key) {
        long now = System.currentTimeMillis();
        long cutoff = now - WINDOW_MILLIS;
        Deque<Long> bucket = rateBuckets.computeIfAbsent(key, ignored -> new ArrayDeque<>());
        synchronized (bucket) {
            while (!bucket.isEmpty() && bucket.peekFirst() < cutoff) {
                bucket.pollFirst();
            }
            if (bucket.size() >= MAX_REQUESTS_PER_WINDOW) {
                return true;
            }
            bucket.addLast(now);
            return false;
        }
    }

    private String sanitize(String input, boolean allowNewlines, int maxLength) {
        String value = input == null ? "" : input;
        value = allowNewlines
            ? value.replaceAll("[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F]", "")
                   .replace("\r\n", "\n")
            : value.replaceAll("[\\u0000-\\u001F\\u007F]", " ")
                   .replaceAll("\\s+", " ");
        value = value.trim();
        return value.length() > maxLength ? value.substring(0, maxLength) : value;
    }
}
