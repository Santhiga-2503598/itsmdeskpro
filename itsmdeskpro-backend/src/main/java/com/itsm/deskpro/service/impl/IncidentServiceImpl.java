package com.itsm.deskpro.service.impl;

import com.itsm.deskpro.dto.request.*;
import com.itsm.deskpro.entity.Incident;
import com.itsm.deskpro.entity.IncidentNote;
import com.itsm.deskpro.entity.SatisfactionScore;
import com.itsm.deskpro.enums.IncidentStatus;
import com.itsm.deskpro.enums.NoteType;
import com.itsm.deskpro.enums.Priority;
import com.itsm.deskpro.exception.BadRequestException;
import com.itsm.deskpro.exception.ResourceNotFoundException;
import com.itsm.deskpro.repository.IncidentNoteRepository;
import com.itsm.deskpro.repository.IncidentRepository;
import com.itsm.deskpro.repository.SatisfactionScoreRepository;
import com.itsm.deskpro.service.AuditService;
import com.itsm.deskpro.service.IncidentService;
import com.itsm.deskpro.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class IncidentServiceImpl implements IncidentService {

    private final IncidentRepository incidentRepository;
    private final IncidentNoteRepository noteRepository;
    private final SatisfactionScoreRepository scoreRepository;
    private final AuditService auditService;
    private final NotificationService notificationService;

    @Override
    public Incident createIncident(IncidentRequest req, Long reporterID) {
        Priority priority = req.priority() != null ? req.priority() : Priority.P3;

        int slaHours = switch (priority) { case P1 -> 4; case P2 -> 8; case P3 -> 24; case P4 -> 72; };
        Incident incident = Incident.builder()
                .reporterID(reporterID)
                .description(req.description())
                .category(req.category())
                .priority(priority)
                .slaDueDate(LocalDateTime.now().plusHours(slaHours))
                .build();
        incident = incidentRepository.save(incident);
        auditService.log(reporterID, "CREATE", "Incident", incident.getIncidentID());
        notificationService.createNotification(reporterID,
                "Your incident INC-" + incident.getIncidentID() + " has been logged.",
                com.itsm.deskpro.enums.NotificationCategory.INCIDENT);
        return incident;
    }

    @Override
    public Incident getIncidentById(Long id) {
        return incidentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Incident not found: " + id));
    }

    @Override
    public List<Incident> getAllIncidents() {
        return incidentRepository.findAll();
    }

    @Override
    public List<Incident> getMyIncidents(Long reporterID) {
        return incidentRepository.findByReporterID(reporterID);
    }

    @Override
    public List<Incident> getAssignedIncidents(Long engineerID) {
        return incidentRepository.findByAssignedToID(engineerID);
    }

    @Override
    public List<Incident> getIncidentsByStatus(IncidentStatus status) {
        return incidentRepository.findByStatus(status);
    }

    @Override
    public Incident assignIncident(Long id, Long assignedToID, Long teamID) {
        Incident incident = getIncidentById(id);
        incident.setAssignedToID(assignedToID);
        incident.setAssignedTeamID(teamID);
        incident.setStatus(IncidentStatus.IN_PROGRESS);
        return incidentRepository.save(incident);
    }

    @Override
    public Incident escalateIncident(Long id, EscalateRequest req, Long authorID) {
        Incident incident = getIncidentById(id);
        incident.setAssignedToID(req.assignedToID());
        if (req.assignedTeamID() != null) incident.setAssignedTeamID(req.assignedTeamID());
        incident.setStatus(IncidentStatus.IN_PROGRESS);
        IncidentNote note = IncidentNote.builder()
                .incidentID(id)
                .authorID(authorID)
                .noteText("Escalated: " + (req.reason() != null ? req.reason() : "No reason provided"))
                .noteType(NoteType.ESCALATION)
                .build();
        noteRepository.save(note);
        return incidentRepository.save(incident);
    }

    @Override
    public Incident resolveIncident(Long id, String resolutionNote, Long authorID) {
        Incident incident = getIncidentById(id);
        if (incident.getStatus() == IncidentStatus.CLOSED) {
            throw new BadRequestException("Cannot resolve a closed incident.");
        }
        incident.setStatus(IncidentStatus.RESOLVED);
        incident.setResolutionDate(LocalDateTime.now());
        IncidentNote note = IncidentNote.builder()
                .incidentID(id).authorID(authorID)
                .noteText(resolutionNote != null ? resolutionNote : "Incident resolved.")
                .noteType(NoteType.PUBLIC_UPDATE)
                .build();
        noteRepository.save(note);
        notificationService.createNotification(incident.getReporterID(),
                "Your incident INC-" + id + " has been resolved. Please rate your experience.",
                com.itsm.deskpro.enums.NotificationCategory.INCIDENT);
        return incidentRepository.save(incident);
    }

    @Override
    public Incident closeIncident(Long id) {
        Incident incident = getIncidentById(id);
        incident.setStatus(IncidentStatus.CLOSED);
        return incidentRepository.save(incident);
    }

    @Override
    public Incident reopenIncident(Long id) {
        Incident incident = getIncidentById(id);
        incident.setStatus(IncidentStatus.REOPENED);
        incident.setResolutionDate(null);
        return incidentRepository.save(incident);
    }

    @Override
    public IncidentNote addNote(Long incidentID, IncidentNoteRequest req, Long authorID) {
        getIncidentById(incidentID); // validate exists
        return noteRepository.save(IncidentNote.builder()
                .incidentID(incidentID)
                .authorID(authorID)
                .noteText(req.noteText())
                .noteType(req.noteType())
                .build());
    }

    @Override
    public List<IncidentNote> getNotes(Long incidentID) {
        getIncidentById(incidentID);
        return noteRepository.findByIncidentIDOrderByCreatedDateAsc(incidentID);
    }

    @Override
    public SatisfactionScore submitSatisfaction(Long incidentID, SatisfactionRequest req, Long userID) {
        Incident incident = getIncidentById(incidentID);
        if (incident.getStatus() != IncidentStatus.RESOLVED && incident.getStatus() != IncidentStatus.CLOSED) {
            throw new BadRequestException("Satisfaction can only be submitted for resolved/closed incidents.");
        }
        if (scoreRepository.findByIncidentIDAndUserID(incidentID, userID).isPresent()) {
            throw new BadRequestException("Satisfaction already submitted for this incident.");
        }
        return scoreRepository.save(SatisfactionScore.builder()
                .incidentID(incidentID)
                .userID(userID)
                .rating(req.rating())
                .feedback(req.feedback())
                .build());
    }
}
