package com.travelquest.controller;

import com.travelquest.dto.StepRequest;
import com.travelquest.dto.StepResponse;
import com.travelquest.dto.TripRequest;
import com.travelquest.dto.TripResponse;
import com.travelquest.service.TripService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/trips")
public class TripController {

    private final TripService tripService;

    public TripController(TripService tripService) {
        this.tripService = tripService;
    }

    @PostMapping
    public ResponseEntity<TripResponse> createTrip(@Valid @RequestBody TripRequest request) {
        TripResponse response = tripService.createTrip(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    public TripResponse updateTrip(@PathVariable String id, @Valid @RequestBody TripRequest request) {
        return tripService.updateTrip(id, request);
    }

    @GetMapping
    public List<TripResponse> getAllTrips() {
        return tripService.getAllTrips();
    }

    @GetMapping("/{id}")
    public TripResponse getTripById(@PathVariable String id) {
        return tripService.getTripById(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTrip(@PathVariable String id) {
        tripService.deleteTrip(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{tripId}/steps")
    public ResponseEntity<StepResponse> addStep(@PathVariable String tripId, @Valid @RequestBody StepRequest request) {
        StepResponse response = tripService.addStep(tripId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{tripId}/steps/{stepId}")
    public StepResponse updateStep(
            @PathVariable String tripId, @PathVariable String stepId, @Valid @RequestBody StepRequest request) {
        return tripService.updateStep(tripId, stepId, request);
    }

    @DeleteMapping("/{tripId}/steps/{stepId}")
    public ResponseEntity<Void> deleteStep(@PathVariable String tripId, @PathVariable String stepId) {
        tripService.deleteStep(tripId, stepId);
        return ResponseEntity.noContent().build();
    }
}
