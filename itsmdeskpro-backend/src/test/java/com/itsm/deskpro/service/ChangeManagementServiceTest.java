package com.itsm.deskpro.service;

import com.itsm.deskpro.dto.request.CABReviewRequest;
import com.itsm.deskpro.dto.request.ChangeRequestRequest;
import com.itsm.deskpro.dto.request.ImplementationRequest;
import com.itsm.deskpro.entity.CABReview;
import com.itsm.deskpro.entity.ChangeRequest;
import com.itsm.deskpro.enums.*;
import com.itsm.deskpro.exception.BadRequestException;
import com.itsm.deskpro.exception.ResourceNotFoundException;
import com.itsm.deskpro.repository.CABReviewRepository;
import com.itsm.deskpro.repository.ChangeImplementationRepository;
import com.itsm.deskpro.repository.ChangeRequestRepository;
import com.itsm.deskpro.service.impl.ChangeManagementServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ChangeManagementServiceTest {

    @Mock private ChangeRequestRepository changeRepo;
    @Mock private CABReviewRepository cabReviewRepo;
    @Mock private ChangeImplementationRepository implRepo;

    @InjectMocks private ChangeManagementServiceImpl service;

    private ChangeRequest sampleChange;

    @BeforeEach
    void setUp() {
        sampleChange = ChangeRequest.builder()
                .changeID(1L)
                .requestedByID(5L)
                .title("Upgrade database")
                .changeType(ChangeType.NORMAL)
                .riskLevel(RiskLevel.MEDIUM)
                .status(ChangeStatus.DRAFT)
                .build();
    }

    @Test
    @DisplayName("Create change request saves entity")
    void createChangeRequest_savesEntity() {
        ChangeRequestRequest req = new ChangeRequestRequest("Upgrade DB", "desc", ChangeType.NORMAL, null, RiskLevel.LOW, null, null, null);
        when(changeRepo.save(any())).thenReturn(sampleChange);

        ChangeRequest result = service.createChangeRequest(req, 5L);

        assertThat(result).isNotNull();
        verify(changeRepo).save(any());
    }

    @Test
    @DisplayName("Submit for CAB changes status from DRAFT to CAB_REVIEW")
    void submitForCAB_draftToCABReview() {
        when(changeRepo.findById(1L)).thenReturn(Optional.of(sampleChange));
        when(changeRepo.save(any())).thenReturn(sampleChange);

        ChangeRequest result = service.submitForCAB(1L);

        assertThat(result.getStatus()).isEqualTo(ChangeStatus.CAB_REVIEW);
    }

    @Test
    @DisplayName("Submit for CAB fails when already approved")
    void submitForCAB_approvedStatus_throws() {
        sampleChange.setStatus(ChangeStatus.APPROVED);
        when(changeRepo.findById(1L)).thenReturn(Optional.of(sampleChange));

        assertThatThrownBy(() -> service.submitForCAB(1L))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    @DisplayName("CAB review with APPROVED decision updates change status")
    void conductCABReview_approved_updatesChangeStatus() {
        sampleChange.setStatus(ChangeStatus.CAB_REVIEW);
        when(changeRepo.findById(1L)).thenReturn(Optional.of(sampleChange));
        CABReview review = CABReview.builder().reviewID(1L).changeID(1L).decision(CABDecision.APPROVED).build();
        when(cabReviewRepo.save(any())).thenReturn(review);
        when(changeRepo.save(any())).thenReturn(sampleChange);

        CABReviewRequest req = new CABReviewRequest(null, "1,2,3", CABDecision.APPROVED, "All good");
        CABReview result = service.conductCABReview(1L, req, 99L);

        assertThat(result.getDecision()).isEqualTo(CABDecision.APPROVED);
        assertThat(sampleChange.getStatus()).isEqualTo(ChangeStatus.APPROVED);
    }

    @Test
    @DisplayName("Record implementation fails when change not approved")
    void recordImplementation_notApproved_throws() {
        sampleChange.setStatus(ChangeStatus.DRAFT);
        when(changeRepo.findById(1L)).thenReturn(Optional.of(sampleChange));

        ImplementationRequest req = new ImplementationRequest(null, null, ImplementationOutcome.SUCCESSFUL, null);
        assertThatThrownBy(() -> service.recordImplementation(1L, req, 5L))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    @DisplayName("Get change by non-existent ID throws ResourceNotFoundException")
    void getChangeById_notFound_throws() {
        when(changeRepo.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getChangeById(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
