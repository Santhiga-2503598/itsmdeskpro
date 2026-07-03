package com.itsm.deskpro.repository;

import com.itsm.deskpro.entity.AssetRecord;
import com.itsm.deskpro.enums.AssetStatus;
import com.itsm.deskpro.enums.AssetType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface AssetRecordRepository extends JpaRepository<AssetRecord, Long> {
    List<AssetRecord> findByAssignedToID(Long assignedToID);
    List<AssetRecord> findByStatus(AssetStatus status);
    List<AssetRecord> findByAssetType(AssetType assetType);
    List<AssetRecord> findByWarrantyExpiryBefore(LocalDate date);
}
