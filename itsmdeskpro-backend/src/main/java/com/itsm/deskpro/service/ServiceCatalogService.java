package com.itsm.deskpro.service;

import com.itsm.deskpro.dto.request.CatalogItemRequest;
import com.itsm.deskpro.dto.request.ServiceRequestRequest;
import com.itsm.deskpro.entity.ServiceCatalogItem;
import com.itsm.deskpro.entity.ServiceRequest;
import com.itsm.deskpro.enums.ServiceRequestStatus;

import java.util.List;

public interface ServiceCatalogService {
    List<ServiceCatalogItem> getActiveCatalog();
    ServiceCatalogItem getCatalogItemById(Long id);
    ServiceCatalogItem createCatalogItem(CatalogItemRequest request);
    ServiceCatalogItem updateCatalogItem(Long id, CatalogItemRequest request);
    void deactivateCatalogItem(Long id);

    ServiceRequest submitRequest(ServiceRequestRequest request, Long requesterID);
    ServiceRequest getRequestById(Long id);
    List<ServiceRequest> getMyRequests(Long requesterID);
    List<ServiceRequest> getAllRequests();
    ServiceRequest updateRequestStatus(Long id, ServiceRequestStatus status, Long assignedToID);
}
