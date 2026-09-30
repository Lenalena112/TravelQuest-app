package com.travelquest.dto;

public record StepResponse(
        String id,
        String name,
        String note,
        double lat,
        double lng
) {
}
