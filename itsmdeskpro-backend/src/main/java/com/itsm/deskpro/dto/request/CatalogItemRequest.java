package com.itsm.deskpro.dto.request;

import com.itsm.deskpro.enums.CatalogCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CatalogItemRequest(
        @NotBlank String serviceName,
        @NotNull CatalogCategory category,
        String description,
        Integer fulfilmentSLAHours,
        Boolean approvalRequired,
        Long deliveryTeamID
) {}
