package com.itsm.deskpro.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.itsm.deskpro.dto.request.IncidentRequest;
import com.itsm.deskpro.entity.Incident;
import com.itsm.deskpro.entity.User;
import com.itsm.deskpro.enums.IncidentCategory;
import com.itsm.deskpro.enums.IncidentStatus;
import com.itsm.deskpro.enums.Priority;
import com.itsm.deskpro.enums.Role;
import com.itsm.deskpro.service.IncidentService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(IncidentController.class)
class IncidentControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @MockBean private IncidentService incidentService;

    private User mockUser(Long id, Role role) {
        return User.builder().userID(id).email("test@itsm.com").role(role)
                .password("pass").name("Test").build();
    }

    @Test
    @DisplayName("GET /api/v1/incidents - accessible by L1_SUPPORT")
    @WithMockUser(roles = "L1_SUPPORT")
    void getAllIncidents_l1Support_returnsOk() throws Exception {
        Incident inc = Incident.builder().incidentID(1L).description("Test").status(IncidentStatus.OPEN).build();
        when(incidentService.getAllIncidents()).thenReturn(List.of(inc));

        mockMvc.perform(get("/api/v1/incidents"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].incidentID").value(1));
    }

    @Test
    @DisplayName("GET /api/v1/incidents - forbidden for END_USER")
    @WithMockUser(roles = "END_USER")
    void getAllIncidents_endUser_forbidden() throws Exception {
        mockMvc.perform(get("/api/v1/incidents"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("POST /api/v1/incidents - END_USER can create")
    void createIncident_endUser_created() throws Exception {
        User endUser = mockUser(1L, Role.END_USER);
        IncidentRequest req = new IncidentRequest("Laptop not booting", IncidentCategory.HARDWARE, Priority.P2);
        Incident saved = Incident.builder().incidentID(1L).description("Laptop not booting")
                .priority(Priority.P2).status(IncidentStatus.OPEN).build();
        when(incidentService.createIncident(any(), any())).thenReturn(saved);

        mockMvc.perform(post("/api/v1/incidents")
                .with(user(endUser))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.incidentID").value(1))
                .andExpect(jsonPath("$.priority").value("P2"));
    }

    @Test
    @DisplayName("GET /api/v1/incidents/{id} - returns incident by ID")
    @WithMockUser(roles = "L1_SUPPORT")
    void getIncidentById_returnsIncident() throws Exception {
        Incident inc = Incident.builder().incidentID(1L).description("Test incident").status(IncidentStatus.OPEN).build();
        when(incidentService.getIncidentById(1L)).thenReturn(inc);

        mockMvc.perform(get("/api/v1/incidents/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.description").value("Test incident"));
    }
}
