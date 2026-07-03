package com.itsm.deskpro.dto.request;

import jakarta.validation.constraints.NotNull;

public record EscalateRequest(
        @NotNull Long assignedToID,
        Long assignedTeamID,
        String reason
) {}
