package com.travelquest.mapper;

import com.travelquest.dto.StepRequest;
import com.travelquest.dto.StepResponse;
import com.travelquest.dto.TripRequest;
import com.travelquest.dto.TripResponse;
import com.travelquest.model.Step;
import com.travelquest.model.Trip;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class TripMapper {

    public Trip toNewTrip(TripRequest request) {
        return new Trip(null, request.name(), request.startDate(), request.endDate(), List.of());
    }

    public TripResponse toResponse(Trip trip) {
        List<StepResponse> steps = trip.steps().stream().map(this::toResponse).toList();
        return new TripResponse(trip.id(), trip.name(), trip.startDate(), trip.endDate(), steps);
    }

    public Step toNewStep(StepRequest request) {
        return new Step(UUID.randomUUID().toString(), request.name(), request.note(), request.lat(), request.lng());
    }

    public StepResponse toResponse(Step step) {
        return new StepResponse(step.id(), step.name(), step.note(), step.lat(), step.lng());
    }
}
