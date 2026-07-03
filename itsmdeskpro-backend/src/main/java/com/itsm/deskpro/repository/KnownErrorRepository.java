package com.itsm.deskpro.repository;

import com.itsm.deskpro.entity.KnownError;
import com.itsm.deskpro.enums.KnownErrorStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface KnownErrorRepository extends JpaRepository<KnownError, Long> {
    List<KnownError> findByProblemID(Long problemID);
    List<KnownError> findByStatus(KnownErrorStatus status);
}
