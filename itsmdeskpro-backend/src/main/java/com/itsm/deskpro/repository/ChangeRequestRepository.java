package com.itsm.deskpro.repository;

import com.itsm.deskpro.entity.ChangeRequest;
import com.itsm.deskpro.enums.ChangeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChangeRequestRepository extends JpaRepository<ChangeRequest, Long> {
    List<ChangeRequest> findByRequestedByID(Long requestedByID);
    List<ChangeRequest> findByStatus(ChangeStatus status);
}
