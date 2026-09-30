package com.travelquest.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.travelquest.dto.StepRequest;
import com.travelquest.dto.StepResponse;
import com.travelquest.dto.TripRequest;
import com.travelquest.dto.TripResponse;
import com.travelquest.exception.TripNotFoundException;
import com.travelquest.service.TripService;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(TripController.class)
class TripControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private TripService tripService;

    @Test
    void createTrip_devraitRenvoyer201AvecLeVoyageCree() throws Exception {
        TripRequest request = new TripRequest("Japon", LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 15));
        TripResponse response = new TripResponse("1", "Japon", request.startDate(), request.endDate(), List.of());
        when(tripService.createTrip(any(TripRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/trips")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("1"))
                .andExpect(jsonPath("$.name").value("Japon"));
    }

    @Test
    void createTrip_devraitRenvoyer400QuandLeNomEstManquant() throws Exception {
        TripRequest request = new TripRequest("", LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 15));

        mockMvc.perform(post("/api/trips")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void updateTrip_devraitRenvoyer200AvecLeVoyageMisAJour() throws Exception {
        TripRequest request = new TripRequest("Japon (v2)", LocalDate.of(2026, 5, 1), LocalDate.of(2026, 5, 10));
        TripResponse response = new TripResponse("1", "Japon (v2)", request.startDate(), request.endDate(), List.of());
        when(tripService.updateTrip(eq("1"), any(TripRequest.class))).thenReturn(response);

        mockMvc.perform(put("/api/trips/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Japon (v2)"));
    }

    @Test
    void updateTrip_devraitRenvoyer404QuandLeVoyageEstIntrouvable() throws Exception {
        TripRequest request = new TripRequest("Japon", LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 15));
        when(tripService.updateTrip(eq("inconnu"), any(TripRequest.class))).thenThrow(new TripNotFoundException("inconnu"));

        mockMvc.perform(put("/api/trips/inconnu")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void getAllTrips_devraitRenvoyerLaListeDesVoyages() throws Exception {
        TripResponse trip = new TripResponse("1", "Japon", LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 15), List.of());
        when(tripService.getAllTrips()).thenReturn(List.of(trip));

        mockMvc.perform(get("/api/trips"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value("1"));
    }

    @Test
    void getTripById_devraitRenvoyerLeVoyage() throws Exception {
        TripResponse trip = new TripResponse("1", "Japon", LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 15), List.of());
        when(tripService.getTripById("1")).thenReturn(trip);

        mockMvc.perform(get("/api/trips/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Japon"));
    }

    @Test
    void getTripById_devraitRenvoyer404QuandLeVoyageEstIntrouvable() throws Exception {
        when(tripService.getTripById("inconnu")).thenThrow(new TripNotFoundException("inconnu"));

        mockMvc.perform(get("/api/trips/inconnu"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void deleteTrip_devraitRenvoyer204() throws Exception {
        mockMvc.perform(delete("/api/trips/1"))
                .andExpect(status().isNoContent());

        verify(tripService).deleteTrip("1");
    }

    @Test
    void addStep_devraitRenvoyer201AvecLEtapeCreee() throws Exception {
        StepRequest request = new StepRequest("Tokyo", "Quartier de Shibuya", 35.6762, 139.6503);
        StepResponse response = new StepResponse("s1", "Tokyo", "Quartier de Shibuya", 35.6762, 139.6503);
        when(tripService.addStep(eq("1"), any(StepRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/trips/1/steps")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("s1"))
                .andExpect(jsonPath("$.name").value("Tokyo"));
    }

    @Test
    void updateStep_devraitRenvoyer200AvecLEtapeMiseAJour() throws Exception {
        StepRequest request = new StepRequest("Tokyo (v2)", "Quartier d'Asakusa", 35.6762, 139.6503);
        StepResponse response = new StepResponse("s1", "Tokyo (v2)", "Quartier d'Asakusa", 35.6762, 139.6503);
        when(tripService.updateStep(eq("1"), eq("s1"), any(StepRequest.class))).thenReturn(response);

        mockMvc.perform(put("/api/trips/1/steps/s1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Tokyo (v2)"));
    }

    @Test
    void deleteStep_devraitRenvoyer204() throws Exception {
        mockMvc.perform(delete("/api/trips/1/steps/s1"))
                .andExpect(status().isNoContent());

        verify(tripService).deleteStep("1", "s1");
    }
}
