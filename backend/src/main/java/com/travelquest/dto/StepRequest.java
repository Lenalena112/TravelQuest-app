package com.travelquest.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record StepRequest(
        @NotBlank(message = "Le nom de l'étape est obligatoire.") String name,
        String note,
        @NotNull(message = "La latitude est obligatoire.") Double lat,
        @NotNull(message = "La longitude est obligatoire.") Double lng
) {
}
