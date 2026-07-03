package com.itsm.deskpro.service;

import com.itsm.deskpro.dto.request.AssetRequest;
import com.itsm.deskpro.dto.request.LicenseRequest;
import com.itsm.deskpro.entity.AssetRecord;
import com.itsm.deskpro.entity.SoftwareLicense;
import com.itsm.deskpro.enums.AssetStatus;
import com.itsm.deskpro.enums.AssetType;
import com.itsm.deskpro.enums.LicenseStatus;
import com.itsm.deskpro.enums.LicenseType;
import com.itsm.deskpro.exception.ResourceNotFoundException;
import com.itsm.deskpro.repository.AssetRecordRepository;
import com.itsm.deskpro.repository.ConfigurationItemRepository;
import com.itsm.deskpro.repository.SoftwareLicenseRepository;
import com.itsm.deskpro.service.impl.AssetServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AssetServiceTest {

    @Mock private AssetRecordRepository assetRepo;
    @Mock private SoftwareLicenseRepository licenseRepo;
    @Mock private ConfigurationItemRepository ciRepo;

    @InjectMocks private AssetServiceImpl assetService;

    @Test
    @DisplayName("Create asset saves and returns record")
    void createAsset_savesRecord() {
        AssetRequest req = new AssetRequest(AssetType.LAPTOP, "Dell", "XPS15", "SN001", null, "LOC1", null, null, null);
        AssetRecord saved = AssetRecord.builder().assetID(1L).assetType(AssetType.LAPTOP).make("Dell").build();
        when(assetRepo.save(any())).thenReturn(saved);

        AssetRecord result = assetService.createAsset(req);

        assertThat(result.getAssetID()).isEqualTo(1L);
        assertThat(result.getMake()).isEqualTo("Dell");
    }

    @Test
    @DisplayName("Get asset by non-existent ID throws")
    void getAsset_notFound_throws() {
        when(assetRepo.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> assetService.getAssetById(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("Create software license saves record")
    void createLicense_savesRecord() {
        LicenseRequest req = new LicenseRequest("Microsoft Office", "Microsoft", LicenseType.PER_SEAT, 100, 50,
                LocalDate.now().plusYears(1), null);
        SoftwareLicense saved = SoftwareLicense.builder().licenseID(1L).softwareName("Microsoft Office")
                .totalSeats(100).usedSeats(50).status(LicenseStatus.ACTIVE).build();
        when(licenseRepo.save(any())).thenReturn(saved);

        SoftwareLicense result = assetService.createLicense(req);

        assertThat(result.getSoftwareName()).isEqualTo("Microsoft Office");
        assertThat(result.getTotalSeats()).isEqualTo(100);
    }

    @Test
    @DisplayName("Get expiring warranty assets queries by date")
    void getExpiringWarrantyAssets_queriesByDate() {
        AssetRecord expiring = AssetRecord.builder().assetID(2L).warrantyExpiry(LocalDate.now().plusDays(10)).build();
        when(assetRepo.findByWarrantyExpiryBefore(any(LocalDate.class))).thenReturn(List.of(expiring));

        List<AssetRecord> result = assetService.getExpiringWarrantyAssets();

        assertThat(result).hasSize(1);
        verify(assetRepo).findByWarrantyExpiryBefore(any());
    }

    @Test
    @DisplayName("Delete asset removes record from repository")
    void deleteAsset_removesRecord() {
        AssetRecord asset = AssetRecord.builder().assetID(1L).build();
        when(assetRepo.findById(1L)).thenReturn(Optional.of(asset));
        doNothing().when(assetRepo).delete(asset);

        assetService.deleteAsset(1L);

        verify(assetRepo).delete(asset);
    }
}
