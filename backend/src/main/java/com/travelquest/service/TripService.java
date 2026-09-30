package com.travelquest.service;

import com.travelquest.dto.TripRequest;
import com.travelquest.dto.TripResponse;
import com.travelquest.exception.InvalidTripDatesException;
import com.travelquest.mapper.TripMapper;
import com.travelquest.model.Trip;
import com.travelquest.repository.TripRepository;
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
}
