package com.itsm.deskpro.dto.request;

import com.itsm.deskpro.enums.ChangeType;
import com.itsm.deskpro.enums.RiskLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public record ChangeRequestRequest(
        @NotBlank String title,
        String description,
        @NotNull ChangeType changeType,
        String impactAssessment,
        RiskLevel riskLevel,
        String rollbackPlan,
        LocalDateTime plannedStartDate,
        LocalDateTime plannedEndDate
) {}
