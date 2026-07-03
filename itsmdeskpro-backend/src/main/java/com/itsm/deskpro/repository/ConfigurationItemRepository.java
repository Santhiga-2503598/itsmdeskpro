package com.itsm.deskpro.repository;

import com.itsm.deskpro.entity.ConfigurationItem;
import com.itsm.deskpro.enums.CIStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ConfigurationItemRepository extends JpaRepository<ConfigurationItem, Long> {
    List<ConfigurationItem> findByStatus(CIStatus status);
    List<ConfigurationItem> findByLinkedAssetID(Long assetID);
}
