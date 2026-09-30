package com.travelquest.dto;

import java.time.LocalDate;
import java.util.List;

public record TripResponse(
        String id,
        String name,
        LocalDate startDate,
        LocalDate endDate,
        List<StepResponse> steps
) {
}
