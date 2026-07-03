package com.itsm.deskpro.dto.request;

import com.itsm.deskpro.enums.LicenseStatus;
import com.itsm.deskpro.enums.LicenseType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record LicenseRequest(
        @NotBlank String softwareName,
        String vendor,
        @NotNull LicenseType licenseType,
        Integer totalSeats,
        Integer usedSeats,
        LocalDate expiryDate,
        LicenseStatus status
) {}
