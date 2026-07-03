package com.itsm.deskpro.service.impl;

import com.itsm.deskpro.dto.request.CatalogItemRequest;
import com.itsm.deskpro.dto.request.ServiceRequestRequest;
import com.itsm.deskpro.entity.ServiceCatalogItem;
import com.itsm.deskpro.entity.ServiceRequest;
import com.itsm.deskpro.enums.ServiceRequestStatus;
import com.itsm.deskpro.exception.ResourceNotFoundException;
import com.itsm.deskpro.repository.ServiceCatalogItemRepository;
import com.itsm.deskpro.repository.ServiceRequestRepository;
import com.itsm.deskpro.service.ServiceCatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceCatalogServiceImpl implements ServiceCatalogService {

    private final ServiceCatalogItemRepository catalogRepo;
    private final ServiceRequestRepository requestRepo;

    @Override
    public List<ServiceCatalogItem> getActiveCatalog() {
        return catalogRepo.findByActiveTrue();
    }

    @Override
    public ServiceCatalogItem getCatalogItemById(Long id) {
        return catalogRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Catalog item not found: " + id));
    }

    @Override
    public ServiceCatalogItem createCatalogItem(CatalogItemRequest req) {
        return catalogRepo.save(ServiceCatalogItem.builder()
                .serviceName(req.serviceName())
                .category(req.category())
                .description(req.description())
                .fulfilmentSLAHours(req.fulfilmentSLAHours())
                .approvalRequired(req.approvalRequired() != null ? req.approvalRequired() : false)
                .deliveryTeamID(req.deliveryTeamID())
                .build());
    }

    @Override
    public ServiceCatalogItem updateCatalogItem(Long id, CatalogItemRequest req) {
        ServiceCatalogItem item = getCatalogItemById(id);
        item.setServiceName(req.serviceName());
        item.setCategory(req.category());
        item.setDescription(req.description());
        item.setFulfilmentSLAHours(req.fulfilmentSLAHours());
        if (req.approvalRequired() != null) item.setApprovalRequired(req.approvalRequired());
        item.setDeliveryTeamID(req.deliveryTeamID());
        return catalogRepo.save(item);
    }

    @Override
    public void deactivateCatalogItem(Long id) {
        ServiceCatalogItem item = getCatalogItemById(id);
        item.setActive(false);
        catalogRepo.save(item);
    }

    @Override
    public ServiceRequest submitRequest(ServiceRequestRequest req, Long requesterID) {
        ServiceCatalogItem item = getCatalogItemById(req.catalogItemID());
        LocalDateTime dueDate = item.getFulfilmentSLAHours() != null
                ? LocalDateTime.now().plusHours(item.getFulfilmentSLAHours()) : null;
        ServiceRequestStatus initStatus = Boolean.TRUE.equals(item.getApprovalRequired())
                ? ServiceRequestStatus.PENDING_APPROVAL : ServiceRequestStatus.SUBMITTED;
        return requestRepo.save(ServiceRequest.builder()
                .requesterID(requesterID)
                .catalogItemID(req.catalogItemID())
                .details(req.details())
                .fulfilmentDueDate(dueDate)
                .status(initStatus)
                .build());
    }

    @Override
    public ServiceRequest getRequestById(Long id) {
        return requestRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service request not found: " + id));
    }

    @Override
    public List<ServiceRequest> getMyRequests(Long requesterID) {
        return requestRepo.findByRequesterID(requesterID);
    }

    @Override
    public List<ServiceRequest> getAllRequests() {
        return requestRepo.findAll();
    }

    @Override
    public ServiceRequest updateRequestStatus(Long id, ServiceRequestStatus status, Long assignedToID) {
        ServiceRequest req = getRequestById(id);
        req.setStatus(status);
        if (assignedToID != null) req.setAssignedToID(assignedToID);
        return requestRepo.save(req);
    }
}
