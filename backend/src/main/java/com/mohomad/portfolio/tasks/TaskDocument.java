package com.mohomad.portfolio.tasks;

import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("tasks")
public class TaskDocument {
    @Id
    private String id;
    private String title;
    private String description;
    private String status;
    private String priority;
    private String dueDate;
    private Instant updatedAt;

    public TaskDocument() {}

    public TaskDocument(
        String title, String description, String status, String priority, String dueDate,
        Instant updatedAt
    ) {
        this.title = title;
        this.description = description;
        this.status = status;
        this.priority = priority;
        this.dueDate = dueDate;
        this.updatedAt = updatedAt;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getStatus() { return status; }
    public String getPriority() { return priority; }
    public String getDueDate() { return dueDate; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setStatus(String status) { this.status = status; }
    public void setPriority(String priority) { this.priority = priority; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
