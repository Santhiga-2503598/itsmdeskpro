package com.itsm.deskpro.service;

import com.itsm.deskpro.entity.ITSMReport;
import com.itsm.deskpro.enums.ReportScope;

import java.util.List;

public interface ReportService {
    ITSMReport generateReport(ReportScope scope, String scopeValue);
    List<ITSMReport> getAllReports();
    ITSMReport getReportById(Long id);
}
