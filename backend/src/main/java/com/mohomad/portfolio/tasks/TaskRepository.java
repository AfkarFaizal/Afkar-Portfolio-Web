package com.mohomad.portfolio.tasks;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TaskRepository extends MongoRepository<TaskDocument, String> {
    List<TaskDocument> findAllByOrderByUpdatedAtDesc();
}
