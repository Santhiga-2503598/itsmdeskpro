package com.itsm.deskpro.service.impl;

import com.itsm.deskpro.dto.request.AssetRequest;
import com.itsm.deskpro.dto.request.ConfigItemRequest;
import com.itsm.deskpro.dto.request.LicenseRequest;
import com.itsm.deskpro.entity.AssetRecord;
import com.itsm.deskpro.entity.ConfigurationItem;
import com.itsm.deskpro.entity.SoftwareLicense;
import com.itsm.deskpro.enums.AssetStatus;
import com.itsm.deskpro.enums.CIStatus;
import com.itsm.deskpro.enums.LicenseStatus;
import com.itsm.deskpro.exception.ResourceNotFoundException;
import com.itsm.deskpro.repository.AssetRecordRepository;
import com.itsm.deskpro.repository.ConfigurationItemRepository;
import com.itsm.deskpro.repository.SoftwareLicenseRepository;
import com.itsm.deskpro.service.AssetService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AssetServiceImpl implements AssetService {

    private final AssetRecordRepository assetRepo;
    private final SoftwareLicenseRepository licenseRepo;
    private final ConfigurationItemRepository ciRepo;

    @Override
    public AssetRecord createAsset(AssetRequest req) {
        return assetRepo.save(AssetRecord.builder()
                .assetType(req.assetType()).make(req.make()).model(req.model())
                .serialNumber(req.serialNumber()).assignedToID(req.assignedToID())
                .locationID(req.locationID()).purchaseDate(req.purchaseDate())
                .warrantyExpiry(req.warrantyExpiry())
                .status(req.status() != null ? req.status() : AssetStatus.IN_STOCK)
                .build());
    }

    @Override
    public AssetRecord getAssetById(Long id) {
        return assetRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Asset not found: " + id));
    }

    @Override
    public List<AssetRecord> getAllAssets() { return assetRepo.findAll(); }

    @Override
    public AssetRecord updateAsset(Long id, AssetRequest req) {
        AssetRecord a = getAssetById(id);
        a.setAssetType(req.assetType()); a.setMake(req.make()); a.setModel(req.model());
        a.setSerialNumber(req.serialNumber()); a.setAssignedToID(req.assignedToID());
        a.setLocationID(req.locationID()); a.setPurchaseDate(req.purchaseDate());
        a.setWarrantyExpiry(req.warrantyExpiry());
        if (req.status() != null) a.setStatus(req.status());
        return assetRepo.save(a);
    }

    @Override
    public void deleteAsset(Long id) {
        assetRepo.delete(getAssetById(id));
    }

    @Override
    public List<AssetRecord> getExpiringWarrantyAssets() {
        return assetRepo.findByWarrantyExpiryBefore(LocalDate.now().plusDays(30));
    }

    @Override
    public SoftwareLicense createLicense(LicenseRequest req) {
        return licenseRepo.save(SoftwareLicense.builder()
                .softwareName(req.softwareName()).vendor(req.vendor())
                .licenseType(req.licenseType()).totalSeats(req.totalSeats())
                .usedSeats(req.usedSeats() != null ? req.usedSeats() : 0)
                .expiryDate(req.expiryDate())
                .status(req.status() != null ? req.status() : LicenseStatus.ACTIVE)
                .build());
    }

    @Override
    public SoftwareLicense getLicenseById(Long id) {
        return licenseRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("License not found: " + id));
    }

    @Override
    public List<SoftwareLicense> getAllLicenses() { return licenseRepo.findAll(); }

    @Override
    public SoftwareLicense updateLicense(Long id, LicenseRequest req) {
        SoftwareLicense l = getLicenseById(id);
        l.setSoftwareName(req.softwareName()); l.setVendor(req.vendor());
        l.setLicenseType(req.licenseType()); l.setTotalSeats(req.totalSeats());
        if (req.usedSeats() != null) l.setUsedSeats(req.usedSeats());
        l.setExpiryDate(req.expiryDate());
        if (req.status() != null) l.setStatus(req.status());
        return licenseRepo.save(l);
    }

    @Override
    public List<SoftwareLicense> getExpiringLicenses() {
        return licenseRepo.findByExpiryDateBefore(LocalDate.now().plusDays(30));
    }

    @Override
    public ConfigurationItem createCI(ConfigItemRequest req) {
        return ciRepo.save(ConfigurationItem.builder()
                .ciName(req.ciName()).ciType(req.ciType())
                .linkedAssetID(req.linkedAssetID()).owner(req.owner())
                .environment(req.environment()).dependsOnCIIDs(req.dependsOnCIIDs())
                .status(req.status() != null ? req.status() : CIStatus.ACTIVE)
                .build());
    }

    @Override
    public ConfigurationItem getCIById(Long id) {
        return ciRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Configuration item not found: " + id));
    }

    @Override
    public List<ConfigurationItem> getAllCIs() { return ciRepo.findAll(); }

    @Override
    public ConfigurationItem updateCI(Long id, ConfigItemRequest req) {
        ConfigurationItem ci = getCIById(id);
        ci.setCiName(req.ciName()); ci.setCiType(req.ciType());
        ci.setLinkedAssetID(req.linkedAssetID()); ci.setOwner(req.owner());
        ci.setEnvironment(req.environment()); ci.setDependsOnCIIDs(req.dependsOnCIIDs());
        if (req.status() != null) ci.setStatus(req.status());
        return ciRepo.save(ci);
    }
}
