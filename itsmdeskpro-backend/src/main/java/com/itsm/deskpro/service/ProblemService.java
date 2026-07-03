package com.itsm.deskpro.service;

import com.itsm.deskpro.dto.request.KnownErrorRequest;
import com.itsm.deskpro.dto.request.ProblemRequest;
import com.itsm.deskpro.entity.KnownError;
import com.itsm.deskpro.entity.ProblemRecord;
import com.itsm.deskpro.enums.ProblemStatus;

import java.util.List;

public interface ProblemService {
    ProblemRecord createProblem(ProblemRequest request, Long createdByID);
    ProblemRecord getProblemById(Long id);
    List<ProblemRecord> getAllProblems();
    ProblemRecord updateProblem(Long id, ProblemRequest request);
    ProblemRecord updateProblemStatus(Long id, ProblemStatus status, String rootCause);

    KnownError createKnownError(KnownErrorRequest request);
    KnownError getKnownErrorById(Long id);
    List<KnownError> getKnownErrorsByProblem(Long problemID);
    List<KnownError> getAllKnownErrors();
    KnownError updateKnownError(Long id, KnownErrorRequest request);
}
