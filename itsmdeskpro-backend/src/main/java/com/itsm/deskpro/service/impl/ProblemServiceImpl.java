package com.itsm.deskpro.service.impl;

import com.itsm.deskpro.dto.request.KnownErrorRequest;
import com.itsm.deskpro.dto.request.ProblemRequest;
import com.itsm.deskpro.entity.KnownError;
import com.itsm.deskpro.entity.ProblemRecord;
import com.itsm.deskpro.enums.ProblemPriority;
import com.itsm.deskpro.enums.ProblemStatus;
import com.itsm.deskpro.exception.ResourceNotFoundException;
import com.itsm.deskpro.repository.KnownErrorRepository;
import com.itsm.deskpro.repository.ProblemRecordRepository;
import com.itsm.deskpro.service.ProblemService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProblemServiceImpl implements ProblemService {

    private final ProblemRecordRepository problemRepo;
    private final KnownErrorRepository knownErrorRepo;

    @Override
    public ProblemRecord createProblem(ProblemRequest req, Long createdByID) {
        return problemRepo.save(ProblemRecord.builder()
                .title(req.title())
                .description(req.description())
                .linkedIncidentIDs(req.linkedIncidentIDs())
                .priority(req.priority() != null ? req.priority() : ProblemPriority.MEDIUM)
                .assignedToID(req.assignedToID() != null ? req.assignedToID() : createdByID)
                .build());
    }

    @Override
    public ProblemRecord getProblemById(Long id) {
        return problemRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Problem record not found: " + id));
    }

    @Override
    public List<ProblemRecord> getAllProblems() {
        return problemRepo.findAll();
    }

    @Override
    public ProblemRecord updateProblem(Long id, ProblemRequest req) {
        ProblemRecord p = getProblemById(id);
        p.setTitle(req.title());
        if (req.description() != null) p.setDescription(req.description());
        if (req.linkedIncidentIDs() != null) p.setLinkedIncidentIDs(req.linkedIncidentIDs());
        if (req.priority() != null) p.setPriority(req.priority());
        if (req.assignedToID() != null) p.setAssignedToID(req.assignedToID());
        return problemRepo.save(p);
    }

    @Override
    public ProblemRecord updateProblemStatus(Long id, ProblemStatus status, String rootCause) {
        ProblemRecord p = getProblemById(id);
        p.setStatus(status);
        if (rootCause != null) p.setRootCause(rootCause);
        if (status == ProblemStatus.RESOLVED || status == ProblemStatus.CLOSED) {
            p.setResolvedDate(LocalDateTime.now());
        }
        return problemRepo.save(p);
    }

    @Override
    public KnownError createKnownError(KnownErrorRequest req) {
        getProblemById(req.problemID()); // validate problem exists
        return knownErrorRepo.save(KnownError.builder()
                .problemID(req.problemID())
                .description(req.description())
                .workaround(req.workaround())
                .permanentFixETA(req.permanentFixETA())
                .build());
    }

    @Override
    public KnownError getKnownErrorById(Long id) {
        return knownErrorRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Known error not found: " + id));
    }

    @Override
    public List<KnownError> getKnownErrorsByProblem(Long problemID) {
        return knownErrorRepo.findByProblemID(problemID);
    }

    @Override
    public List<KnownError> getAllKnownErrors() {
        return knownErrorRepo.findAll();
    }

    @Override
    public KnownError updateKnownError(Long id, KnownErrorRequest req) {
        KnownError ke = getKnownErrorById(id);
        ke.setDescription(req.description());
        if (req.workaround() != null) ke.setWorkaround(req.workaround());
        if (req.permanentFixETA() != null) ke.setPermanentFixETA(req.permanentFixETA());
        return knownErrorRepo.save(ke);
    }
}
