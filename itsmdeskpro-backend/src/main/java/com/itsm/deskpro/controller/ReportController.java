package com.itsm.deskpro.controller;

import com.itsm.deskpro.entity.ITSMReport;
import com.itsm.deskpro.enums.ReportScope;
import com.itsm.deskpro.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
@Tag(name = "ITSM Analytics & Reports", description = "Generate and retrieve ITSM reports")
@PreAuthorize("hasAnyRole('L2_SUPPORT','L3_SUPPORT','CHANGE_MANAGER','ASSET_MANAGER','ADMIN')")
public class ReportController {

    private final ReportService reportService;

    @PostMapping("/generate")
    @Operation(summary = "Generate ITSM report")
    public ResponseEntity<ITSMReport> generate(@RequestParam ReportScope scope,
                                               @RequestParam(required = false) String scopeValue) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reportService.generateReport(scope, scopeValue));
    }

    @GetMapping
    @Operation(summary = "Get all reports")
    public ResponseEntity<List<ITSMReport>> getAll() {
        return ResponseEntity.ok(reportService.getAllReports());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get report by ID")
    public ResponseEntity<ITSMReport> getById(@PathVariable Long id) {
        return ResponseEntity.ok(reportService.getReportById(id));
    }
}
