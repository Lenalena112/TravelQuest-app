package com.travelquest.mapper;

import com.travelquest.dto.TripRequest;
import com.travelquest.dto.TripResponse;
import com.travelquest.model.Trip;
import org.springframework.stereotype.Component;

@Component
public class TripMapper {

    public Trip toNewTrip(TripRequest request) {
        return new Trip(null, request.name(), request.startDate(), request.endDate());
    }

    public TripResponse toResponse(Trip trip) {
        return new TripResponse(trip.id(), trip.name(), trip.startDate(), trip.endDate());
    }
}
