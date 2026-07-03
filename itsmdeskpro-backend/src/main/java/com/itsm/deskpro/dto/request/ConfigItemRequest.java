package com.itsm.deskpro.dto.request;

import com.itsm.deskpro.enums.CIStatus;
import com.itsm.deskpro.enums.Environment;
import jakarta.validation.constraints.NotBlank;

public record ConfigItemRequest(
        @NotBlank String ciName,
        String ciType,
        Long linkedAssetID,
        String owner,
        Environment environment,
        String dependsOnCIIDs,
        CIStatus status
) {}
