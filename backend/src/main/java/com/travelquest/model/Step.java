package com.travelquest.model;

public record Step(
        String id,
        String name,
        String note,
        double lat,
        double lng
) {
}
