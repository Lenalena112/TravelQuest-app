package com.travelquest.dto;

import java.time.LocalDate;

public record TripResponse(
        String id,
        String name,
        LocalDate startDate,
        LocalDate endDate
) {
}
