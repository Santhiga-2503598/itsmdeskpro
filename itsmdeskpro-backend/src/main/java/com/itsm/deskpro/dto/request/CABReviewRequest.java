package com.itsm.deskpro.dto.request;

import com.itsm.deskpro.enums.CABDecision;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public record CABReviewRequest(
        LocalDateTime reviewDate,
        String attendeeIDs,
        @NotNull CABDecision decision,
        String comments
) {}
