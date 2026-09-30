package com.travelquest.model;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "trips")
public record Trip(
        @Id String id,
        String name,
        LocalDate startDate,
        LocalDate endDate,
        List<Step> steps
) {
    public Trip {
        steps = steps != null ? steps : List.of();
    }
}
