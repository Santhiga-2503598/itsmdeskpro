package com.itsm.deskpro.repository;

import com.itsm.deskpro.entity.ProblemRecord;
import com.itsm.deskpro.enums.ProblemStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProblemRecordRepository extends JpaRepository<ProblemRecord, Long> {
    List<ProblemRecord> findByAssignedToID(Long assignedToID);
    List<ProblemRecord> findByStatus(ProblemStatus status);
}
