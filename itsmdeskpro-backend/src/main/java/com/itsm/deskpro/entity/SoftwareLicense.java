package com.itsm.deskpro.entity;

import com.itsm.deskpro.enums.LicenseStatus;
import com.itsm.deskpro.enums.LicenseType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "software_licenses")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SoftwareLicense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long licenseID;

    @Column(nullable = false)
    private String softwareName;

    private String vendor;

    @Enumerated(EnumType.STRING)
    private LicenseType licenseType;

    private Integer totalSeats;
    private Integer usedSeats;
    private LocalDate expiryDate;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private LicenseStatus status = LicenseStatus.ACTIVE;
}
