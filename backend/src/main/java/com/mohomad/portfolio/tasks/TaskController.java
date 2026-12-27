package com.mohomad.portfolio.tasks;

import com.mohomad.portfolio.tasks.TaskDtos.TaskRequest;
import com.mohomad.portfolio.tasks.TaskDtos.TaskResponse;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private final TaskRepository tasks;

    public TaskController(TaskRepository tasks) {
        this.tasks = tasks;
    }

    @GetMapping
    public List<TaskResponse> list() {
        return tasks.findAllByOrderByUpdatedAtDesc().stream().map(TaskResponse::from).toList();
    }

    @PostMapping
    public TaskResponse create(@Valid @RequestBody TaskRequest request) {
        TaskDocument task = new TaskDocument(
            request.title().trim(), clean(request.description()), status(request.status()),
            priority(request.priority()), clean(request.dueDate()), Instant.now()
        );
        return TaskResponse.from(tasks.save(task));
    }

    @PutMapping("/{id}")
    public TaskResponse update(
        @PathVariable String id,
        @Valid @RequestBody TaskRequest request
    ) {
        TaskDocument task = tasks.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found."));
        task.setTitle(request.title().trim());
        task.setDescription(clean(request.description()));
        task.setStatus(status(request.status()));
        task.setPriority(priority(request.priority()));
        task.setDueDate(clean(request.dueDate()));
        task.setUpdatedAt(Instant.now());
        return TaskResponse.from(tasks.save(task));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        TaskDocument task = tasks.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found."));
        tasks.delete(task);
    }

    private String status(String value) {
        return value == null || value.isBlank() ? "TODO" : value;
    }

    private String priority(String value) {
        return value == null || value.isBlank() ? "MEDIUM" : value;
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }
}
