package com.mohomad.portfolio.contact;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ContactMessageRepository extends MongoRepository<ContactMessageDocument, String> {
    List<ContactMessageDocument> findAllByOrderByCreatedAtDesc();
}
