package com.itsm.deskpro.repository;

import com.itsm.deskpro.entity.IncidentNote;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IncidentNoteRepository extends JpaRepository<IncidentNote, Long> {
    List<IncidentNote> findByIncidentIDOrderByCreatedDateAsc(Long incidentID);
}
