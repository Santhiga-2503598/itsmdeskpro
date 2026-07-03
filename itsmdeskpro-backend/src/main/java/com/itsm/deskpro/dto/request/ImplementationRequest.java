package com.itsm.deskpro.dto.request;

import com.itsm.deskpro.enums.ImplementationOutcome;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public record ImplementationRequest(
        LocalDateTime actualStartDate,
        LocalDateTime actualEndDate,
        @NotNull ImplementationOutcome outcome,
        String pirComments
) {}
