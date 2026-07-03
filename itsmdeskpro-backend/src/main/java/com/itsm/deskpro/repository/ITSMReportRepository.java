package com.itsm.deskpro.repository;

import com.itsm.deskpro.entity.ITSMReport;
import com.itsm.deskpro.enums.ReportScope;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ITSMReportRepository extends JpaRepository<ITSMReport, Long> {
    List<ITSMReport> findByScope(ReportScope scope);
    List<ITSMReport> findAllByOrderByGeneratedDateDesc();
}
