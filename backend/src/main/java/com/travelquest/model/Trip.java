package com.travelquest.model;

import java.time.LocalDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "trips")
public record Trip(
        @Id String id,
        String name,
        LocalDate startDate,
        LocalDate endDate
) {
}
