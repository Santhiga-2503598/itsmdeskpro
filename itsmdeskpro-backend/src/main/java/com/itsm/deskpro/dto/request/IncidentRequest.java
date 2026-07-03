package com.itsm.deskpro.dto.request;

import com.itsm.deskpro.enums.IncidentCategory;
import com.itsm.deskpro.enums.Priority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record IncidentRequest(
        @NotBlank String description,
        @NotNull IncidentCategory category,
        Priority priority
) {}
