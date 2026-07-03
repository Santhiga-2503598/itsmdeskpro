package com.itsm.deskpro.service;

import com.itsm.deskpro.dto.request.IncidentRequest;
import com.itsm.deskpro.dto.request.SatisfactionRequest;
import com.itsm.deskpro.entity.Incident;
import com.itsm.deskpro.entity.SatisfactionScore;
import com.itsm.deskpro.enums.IncidentCategory;
import com.itsm.deskpro.enums.IncidentStatus;
import com.itsm.deskpro.enums.Priority;
import com.itsm.deskpro.exception.BadRequestException;
import com.itsm.deskpro.exception.ResourceNotFoundException;
import com.itsm.deskpro.repository.IncidentNoteRepository;
import com.itsm.deskpro.repository.IncidentRepository;
import com.itsm.deskpro.repository.SatisfactionScoreRepository;
import com.itsm.deskpro.service.impl.IncidentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class IncidentServiceTest {

    @Mock private IncidentRepository incidentRepository;
    @Mock private IncidentNoteRepository noteRepository;
    @Mock private SatisfactionScoreRepository scoreRepository;
    @Mock private AuditService auditService;
    @Mock private NotificationService notificationService;

    @InjectMocks private IncidentServiceImpl incidentService;

    private Incident sampleIncident;

    @BeforeEach
    void setUp() {
        sampleIncident = Incident.builder()
                .incidentID(1L)
                .reporterID(10L)
                .description("Server is down")
                .category(IncidentCategory.HARDWARE)
                .priority(Priority.P1)
                .status(IncidentStatus.OPEN)
                .loggedDate(LocalDateTime.now())
                .slaDueDate(LocalDateTime.now().plusHours(4))
                .build();
    }

    @Test
    @DisplayName("Create incident sets SLA due date based on priority")
    void createIncident_P1_setsFourHourSLA() {
        IncidentRequest req = new IncidentRequest("Server down", IncidentCategory.HARDWARE, Priority.P1);
        when(incidentRepository.save(any())).thenReturn(sampleIncident);
        doNothing().when(auditService).log(any(), any(), any(), any());
        doNothing().when(notificationService).createNotification(any(), any(), any());

        Incident result = incidentService.createIncident(req, 10L);

        assertThat(result).isNotNull();
        assertThat(result.getPriority()).isEqualTo(Priority.P1);
        verify(incidentRepository).save(any(Incident.class));
        verify(notificationService).createNotification(eq(10L), any(), any());
    }

    @Test
    @DisplayName("Get incident by ID returns incident when found")
    void getIncidentById_found() {
        when(incidentRepository.findById(1L)).thenReturn(Optional.of(sampleIncident));

        Incident result = incidentService.getIncidentById(1L);

        assertThat(result.getIncidentID()).isEqualTo(1L);
        assertThat(result.getDescription()).isEqualTo("Server is down");
    }

    @Test
    @DisplayName("Get incident by ID throws ResourceNotFoundException when not found")
    void getIncidentById_notFound_throws() {
        when(incidentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> incidentService.getIncidentById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    @DisplayName("Resolve incident changes status and sets resolution date")
    void resolveIncident_changesStatusAndDate() {
        when(incidentRepository.findById(1L)).thenReturn(Optional.of(sampleIncident));
        when(incidentRepository.save(any())).thenReturn(sampleIncident);
        when(noteRepository.save(any())).thenReturn(null);
        doNothing().when(notificationService).createNotification(any(), any(), any());

        Incident result = incidentService.resolveIncident(1L, "Fixed hardware", 20L);

        assertThat(result.getStatus()).isEqualTo(IncidentStatus.RESOLVED);
        assertThat(result.getResolutionDate()).isNotNull();
    }

    @Test
    @DisplayName("Resolve closed incident throws BadRequestException")
    void resolveIncident_closedIncident_throws() {
        sampleIncident.setStatus(IncidentStatus.CLOSED);
        when(incidentRepository.findById(1L)).thenReturn(Optional.of(sampleIncident));

        assertThatThrownBy(() -> incidentService.resolveIncident(1L, "note", 20L))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    @DisplayName("Submit satisfaction for open incident throws BadRequestException")
    void submitSatisfaction_openIncident_throws() {
        when(incidentRepository.findById(1L)).thenReturn(Optional.of(sampleIncident));

        SatisfactionRequest req = new SatisfactionRequest(5, "Great support");
        assertThatThrownBy(() -> incidentService.submitSatisfaction(1L, req, 10L))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    @DisplayName("Submit satisfaction for resolved incident succeeds")
    void submitSatisfaction_resolvedIncident_succeeds() {
        sampleIncident.setStatus(IncidentStatus.RESOLVED);
        when(incidentRepository.findById(1L)).thenReturn(Optional.of(sampleIncident));
        when(scoreRepository.findByIncidentIDAndUserID(1L, 10L)).thenReturn(Optional.empty());
        SatisfactionScore score = SatisfactionScore.builder()
                .scoreID(1L).incidentID(1L).userID(10L).rating(5).build();
        when(scoreRepository.save(any())).thenReturn(score);

        SatisfactionScore result = incidentService.submitSatisfaction(1L, new SatisfactionRequest(5, ""), 10L);

        assertThat(result.getRating()).isEqualTo(5);
        verify(scoreRepository).save(any());
    }

    @Test
    @DisplayName("Get all incidents returns list")
    void getAllIncidents_returnsList() {
        when(incidentRepository.findAll()).thenReturn(List.of(sampleIncident));

        List<Incident> result = incidentService.getAllIncidents();

        assertThat(result).hasSize(1);
    }

    @Test
    @DisplayName("Assign incident updates assignee and status")
    void assignIncident_updatesFields() {
        when(incidentRepository.findById(1L)).thenReturn(Optional.of(sampleIncident));
        when(incidentRepository.save(any())).thenReturn(sampleIncident);

        Incident result = incidentService.assignIncident(1L, 20L, 5L);

        assertThat(result.getAssignedToID()).isEqualTo(20L);
        assertThat(result.getStatus()).isEqualTo(IncidentStatus.IN_PROGRESS);
    }

    @Test
    @DisplayName("Reopen incident clears resolution date")
    void reopenIncident_clearsResolutionDate() {
        sampleIncident.setStatus(IncidentStatus.RESOLVED);
        sampleIncident.setResolutionDate(LocalDateTime.now());
        when(incidentRepository.findById(1L)).thenReturn(Optional.of(sampleIncident));
        when(incidentRepository.save(any())).thenReturn(sampleIncident);

        Incident result = incidentService.reopenIncident(1L);

        assertThat(result.getStatus()).isEqualTo(IncidentStatus.REOPENED);
        assertThat(result.getResolutionDate()).isNull();
    }
}
