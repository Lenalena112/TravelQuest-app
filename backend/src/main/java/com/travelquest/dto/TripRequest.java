package com.travelquest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record TripRequest(
        @NotBlank(message = "Le nom du voyage est obligatoire.") String name,
        @NotNull(message = "La date de début est obligatoire.") LocalDate startDate,
        @NotNull(message = "La date de fin est obligatoire.") LocalDate endDate
) {
}
