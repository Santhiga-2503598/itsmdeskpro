package com.itsm.deskpro.dto.request;

import com.itsm.deskpro.enums.ProblemPriority;
import jakarta.validation.constraints.NotBlank;

public record ProblemRequest(
        @NotBlank String title,
        String description,
        String linkedIncidentIDs,
        ProblemPriority priority,
        Long assignedToID
) {}
