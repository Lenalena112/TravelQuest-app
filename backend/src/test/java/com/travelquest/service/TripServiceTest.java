package com.travelquest.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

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
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TripServiceTest {

    @Mock
    private TripRepository tripRepository;

    private TripService tripService;

    @BeforeEach
    void setUp() {
        tripService = new TripService(tripRepository, new TripMapper());
    }

    @Test
    void createTrip_devraitEnregistrerLeVoyageQuandLesDatesSontValides() {
        TripRequest request = new TripRequest("Japon", LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 15));
        Trip savedTrip = new Trip("1", "Japon", request.startDate(), request.endDate(), List.of());
        when(tripRepository.save(any(Trip.class))).thenReturn(savedTrip);

        TripResponse response = tripService.createTrip(request);

        assertThat(response.id()).isEqualTo("1");
        assertThat(response.name()).isEqualTo("Japon");
    }

    @Test
    void createTrip_devraitRejeterUneDateDeFinAvantLaDateDeDebut() {
        TripRequest request = new TripRequest("Japon", LocalDate.of(2026, 4, 15), LocalDate.of(2026, 4, 1));

        assertThatThrownBy(() -> tripService.createTrip(request))
                .isInstanceOf(InvalidTripDatesException.class);

        verify(tripRepository, never()).save(any());
    }

    @Test
    void getTripById_devraitRenvoyerLeVoyageQuandIlExiste() {
        Trip trip = new Trip("1", "Japon", LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 15), List.of());
        when(tripRepository.findById("1")).thenReturn(Optional.of(trip));

        TripResponse response = tripService.getTripById("1");

        assertThat(response.id()).isEqualTo("1");
    }

    @Test
    void getTripById_devraitLeverUneExceptionQuandLeVoyageEstIntrouvable() {
        when(tripRepository.findById("inconnu")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> tripService.getTripById("inconnu"))
                .isInstanceOf(TripNotFoundException.class);
    }

    @Test
    void deleteTrip_devraitSupprimerLeVoyageQuandIlExiste() {
        when(tripRepository.existsById("1")).thenReturn(true);

        tripService.deleteTrip("1");

        verify(tripRepository).deleteById("1");
    }

    @Test
    void deleteTrip_devraitLeverUneExceptionQuandLeVoyageEstIntrouvable() {
        when(tripRepository.existsById("inconnu")).thenReturn(false);

        assertThatThrownBy(() -> tripService.deleteTrip("inconnu"))
                .isInstanceOf(TripNotFoundException.class);

        verify(tripRepository, never()).deleteById(any());
    }

    @Test
    void addStep_devraitAjouterUneEtapeAuVoyageExistant() {
        Trip trip = new Trip("1", "Japon", LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 15), List.of());
        when(tripRepository.findById("1")).thenReturn(Optional.of(trip));
        when(tripRepository.save(any(Trip.class))).thenAnswer(invocation -> invocation.getArgument(0));

        StepRequest request = new StepRequest("Tokyo", "Quartier de Shibuya", 35.6762, 139.6503);
        StepResponse response = tripService.addStep("1", request);

        assertThat(response.name()).isEqualTo("Tokyo");
        verify(tripRepository).save(any(Trip.class));
    }

    @Test
    void addStep_devraitLeverUneExceptionQuandLeVoyageEstIntrouvable() {
        when(tripRepository.findById("inconnu")).thenReturn(Optional.empty());

        StepRequest request = new StepRequest("Tokyo", null, 35.6762, 139.6503);

        assertThatThrownBy(() -> tripService.addStep("inconnu", request))
                .isInstanceOf(TripNotFoundException.class);
    }

    @Test
    void deleteStep_devraitSupprimerLEtapeExistante() {
        Step step = new Step("s1", "Tokyo", null, 35.6762, 139.6503);
        Trip trip = new Trip("1", "Japon", LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 15), List.of(step));
        when(tripRepository.findById("1")).thenReturn(Optional.of(trip));
        when(tripRepository.save(any(Trip.class))).thenAnswer(invocation -> invocation.getArgument(0));

        tripService.deleteStep("1", "s1");

        verify(tripRepository).save(new Trip("1", "Japon", trip.startDate(), trip.endDate(), List.of()));
    }

    @Test
    void deleteStep_devraitLeverUneExceptionQuandLEtapeEstIntrouvable() {
        Trip trip = new Trip("1", "Japon", LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 15), List.of());
        when(tripRepository.findById("1")).thenReturn(Optional.of(trip));

        assertThatThrownBy(() -> tripService.deleteStep("1", "inconnue"))
                .isInstanceOf(StepNotFoundException.class);
    }

    @Test
    void deleteStep_devraitLeverUneExceptionQuandLeVoyageEstIntrouvable() {
        when(tripRepository.findById("inconnu")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> tripService.deleteStep("inconnu", "s1"))
                .isInstanceOf(TripNotFoundException.class);
    }
}
