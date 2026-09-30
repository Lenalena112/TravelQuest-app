package com.travelquest.service;

import com.travelquest.dto.StepRequest;
import com.travelquest.dto.StepResponse;
import com.travelquest.dto.TripRequest;
import com.travelquest.dto.TripResponse;
import com.travelquest.exception.InvalidTripDatesException;
import com.travelquest.exception.StepNotFoundException;
import com.travelquest.exception.TripNotFoundException;
import com.travelquest.mapper.TripMapper;
import com.travelquest.model.Step;
import com.travelquest.model.Trip;
import com.travelquest.repository.TripRepository;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class TripService {

    private final TripRepository tripRepository;
    private final TripMapper tripMapper;

    public TripService(TripRepository tripRepository, TripMapper tripMapper) {
        this.tripRepository = tripRepository;
        this.tripMapper = tripMapper;
    }

    public TripResponse createTrip(TripRequest request) {
        if (request.endDate().isBefore(request.startDate())) {
            throw new InvalidTripDatesException("La date de fin ne peut pas être avant la date de début.");
        }

        Trip savedTrip = tripRepository.save(tripMapper.toNewTrip(request));
        return tripMapper.toResponse(savedTrip);
    }

    public TripResponse updateTrip(String id, TripRequest request) {
        if (request.endDate().isBefore(request.startDate())) {
            throw new InvalidTripDatesException("La date de fin ne peut pas être avant la date de début.");
        }

        Trip trip = tripRepository.findById(id)
                .orElseThrow(() -> new TripNotFoundException(id));

        Trip updatedTrip = tripRepository.save(
                new Trip(trip.id(), request.name(), request.startDate(), request.endDate(), trip.steps()));
        return tripMapper.toResponse(updatedTrip);
    }

    public List<TripResponse> getAllTrips() {
        return tripRepository.findAll().stream()
                .map(tripMapper::toResponse)
                .toList();
    }

    public TripResponse getTripById(String id) {
        Trip trip = tripRepository.findById(id)
                .orElseThrow(() -> new TripNotFoundException(id));
        return tripMapper.toResponse(trip);
    }

    public void deleteTrip(String id) {
        if (!tripRepository.existsById(id)) {
            throw new TripNotFoundException(id);
        }
        tripRepository.deleteById(id);
    }

    public StepResponse addStep(String tripId, StepRequest request) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new TripNotFoundException(tripId));

        Step newStep = tripMapper.toNewStep(request);
        List<Step> updatedSteps = new ArrayList<>(trip.steps());
        updatedSteps.add(newStep);

        tripRepository.save(new Trip(trip.id(), trip.name(), trip.startDate(), trip.endDate(), updatedSteps));

        return tripMapper.toResponse(newStep);
    }

    public StepResponse updateStep(String tripId, String stepId, StepRequest request) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new TripNotFoundException(tripId));

        boolean stepExists = trip.steps().stream().anyMatch(step -> step.id().equals(stepId));
        if (!stepExists) {
            throw new StepNotFoundException(stepId);
        }

        Step updatedStep = new Step(stepId, request.name(), request.note(), request.lat(), request.lng());
        List<Step> updatedSteps = trip.steps().stream()
                .map(step -> step.id().equals(stepId) ? updatedStep : step)
                .toList();

        tripRepository.save(new Trip(trip.id(), trip.name(), trip.startDate(), trip.endDate(), updatedSteps));

        return tripMapper.toResponse(updatedStep);
    }

    public void deleteStep(String tripId, String stepId) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new TripNotFoundException(tripId));

        List<Step> updatedSteps = trip.steps().stream()
                .filter(step -> !step.id().equals(stepId))
                .toList();

        if (updatedSteps.size() == trip.steps().size()) {
            throw new StepNotFoundException(stepId);
        }

        tripRepository.save(new Trip(trip.id(), trip.name(), trip.startDate(), trip.endDate(), updatedSteps));
    }
}
