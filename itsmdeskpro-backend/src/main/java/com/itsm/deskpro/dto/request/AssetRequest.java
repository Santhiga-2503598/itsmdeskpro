package com.itsm.deskpro.dto.request;

import com.itsm.deskpro.enums.AssetStatus;
import com.itsm.deskpro.enums.AssetType;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record AssetRequest(
        @NotNull AssetType assetType,
        String make,
        String model,
        String serialNumber,
        Long assignedToID,
        String locationID,
        LocalDate purchaseDate,
        LocalDate warrantyExpiry,
        AssetStatus status
) {}
