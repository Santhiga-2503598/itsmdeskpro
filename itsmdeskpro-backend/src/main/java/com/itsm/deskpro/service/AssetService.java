package com.itsm.deskpro.service;

import com.itsm.deskpro.dto.request.AssetRequest;
import com.itsm.deskpro.dto.request.ConfigItemRequest;
import com.itsm.deskpro.dto.request.LicenseRequest;
import com.itsm.deskpro.entity.AssetRecord;
import com.itsm.deskpro.entity.ConfigurationItem;
import com.itsm.deskpro.entity.SoftwareLicense;

import java.util.List;

public interface AssetService {
    AssetRecord createAsset(AssetRequest request);
    AssetRecord getAssetById(Long id);
    List<AssetRecord> getAllAssets();
    AssetRecord updateAsset(Long id, AssetRequest request);
    void deleteAsset(Long id);
    List<AssetRecord> getExpiringWarrantyAssets();

    SoftwareLicense createLicense(LicenseRequest request);
    SoftwareLicense getLicenseById(Long id);
    List<SoftwareLicense> getAllLicenses();
    SoftwareLicense updateLicense(Long id, LicenseRequest request);
    List<SoftwareLicense> getExpiringLicenses();

    ConfigurationItem createCI(ConfigItemRequest request);
    ConfigurationItem getCIById(Long id);
    List<ConfigurationItem> getAllCIs();
    ConfigurationItem updateCI(Long id, ConfigItemRequest request);
}
