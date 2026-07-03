package com.itsm.deskpro.repository;

import com.itsm.deskpro.entity.SoftwareLicense;
import com.itsm.deskpro.enums.LicenseStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface SoftwareLicenseRepository extends JpaRepository<SoftwareLicense, Long> {
    List<SoftwareLicense> findByStatus(LicenseStatus status);
    List<SoftwareLicense> findByExpiryDateBefore(LocalDate date);
}
