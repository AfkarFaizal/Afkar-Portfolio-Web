package com.mohomad.portfolio.tasks;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public final class TaskDtos {
    private TaskDtos() {}

    public record TaskRequest(
        @NotBlank @Size(max = 120) String title,
        @Size(max = 2000) String description,
        @Pattern(regexp = "TODO|IN_PROGRESS|DONE") String status,
        @Pattern(regexp = "LOW|MEDIUM|HIGH") String priority,
        @Pattern(regexp = "^$|\\d{4}-\\d{2}-\\d{2}") String dueDate
    ) {}

    public record TaskResponse(
        String id, String title, String description, String status, String priority,
        String dueDate, Instant updatedAt
    ) {
        static TaskResponse from(TaskDocument task) {
            return new TaskResponse(
                task.getId(), task.getTitle(), task.getDescription(), task.getStatus(),
                task.getPriority(), task.getDueDate(), task.getUpdatedAt()
            );
        }
    }
}
