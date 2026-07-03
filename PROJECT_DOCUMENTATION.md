# ITSMDeskPro — Project Documentation

## Overview

ITSMDeskPro is a full-stack IT Service Management (ITSM) and Help Desk platform built with **Spring Boot (Java 21)** backend and **React** frontend. It covers incident management, service requests, problem management, change management, asset/CMDB management, notifications, and analytics — all secured with JWT-based authentication and RBAC.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 3.2.5 |
| Security | Spring Security, JWT (jjwt 0.12.5) |
| Database | H2 (dev), PostgreSQL/MySQL (prod) |
| ORM | Spring Data JPA / Hibernate |
| API Docs | SpringDoc OpenAPI (Swagger UI) |
| Testing | JUnit 5, Mockito |
| Frontend | React 18, Axios, React Router v6 |
| Build | Maven (backend), npm (frontend) |

---

## Project Structure

```
ITSMDeskPro/
├── backend/                          # Spring Boot Application
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/itsmdeskpro/
│       │   │   ├── ITSMDeskProApplication.java     # Main entry point
│       │   │   ├── config/
│       │   │   │   ├── SecurityConfig.java         # JWT + RBAC security config
│       │   │   │   └── SwaggerConfig.java          # OpenAPI config
│       │   │   ├── controller/                     # REST controllers (8 modules)
│       │   │   ├── dto/
│       │   │   │   ├── request/                    # Input DTOs with validation
│       │   │   │   └── response/                   # Output DTOs
│       │   │   ├── entity/                         # JPA entities
│       │   │   ├── enums/                          # Domain enumerations
│       │   │   ├── exception/                      # Custom exceptions + global handler
│       │   │   ├── repository/                     # Spring Data JPA repositories
│       │   │   ├── security/                       # JWT filter, token provider, UserDetailsService
│       │   │   └── service/                        # Service interfaces + implementations
│       │   └── resources/
│       │       └── application.properties
│       └── test/
│           └── java/com/itsmdeskpro/service/       # JUnit 5 + Mockito tests
├── frontend/                         # React Application
│   ├── package.json
│   ├── public/
│   └── src/
│       ├── app/
│       │   ├── components/           # UI components per module
│       │   ├── services/             # Axios API service calls
│       │   ├── models/               # TypeScript interfaces
│       │   ├── guards/               # Route guards (auth, role)
│       │   └── interceptors/         # Axios JWT interceptors
│       └── environments/
└── PROJECT_DOCUMENTATION.md
```

---

## Module Architecture

### 2.1 Identity & Access Management (IAM)
- **Entities**: `User`, `AuditLog`
- **Controller**: `AuthController`, `UserController`, `AuditController`
- **Security**: JWT issued on login, stored in `Authorization: Bearer <token>` header
- **RBAC Roles**: `END_USER`, `L1_SUPPORT`, `L2_SUPPORT`, `L3_SUPPORT`, `CHANGE_MANAGER`, `ASSET_MANAGER`, `ADMIN`
- **Files**: `SecurityConfig.java`, `JwtTokenProvider.java`, `JwtAuthenticationFilter.java`, `CustomUserDetailsService.java`

### 2.2 Service Catalog & Request Management
- **Entities**: `ServiceCatalogItem`, `ServiceRequest`
- **Controller**: `ServiceCatalogController`
- **RBAC**: Catalog admin (ADMIN only); Request submission (all authenticated); Fulfilment (L1_SUPPORT, L2_SUPPORT, ADMIN)
- **Files**: `ServiceCatalogService.java`, `ServiceCatalogServiceImpl.java`

### 2.3 Incident Management
- **Entities**: `Incident`, `IncidentNote`, `SatisfactionScore`
- **Controller**: `IncidentController`
- **RBAC**: Log (all); Triage/update (L1+); Admin delete (ADMIN only)
- **SLA**: Auto-computed by priority (P1=1h, P2=4h, P3=8h, P4=24h)
- **Files**: `IncidentService.java`, `IncidentServiceImpl.java`

### 2.4 Problem Management
- **Entities**: `ProblemRecord`, `KnownError`
- **Controller**: `ProblemController`
- **RBAC**: L2_SUPPORT, L3_SUPPORT, ADMIN
- **Files**: `ProblemService.java`, `ProblemServiceImpl.java`

### 2.5 Change Management
- **Entities**: `ChangeRequest`, `CABReview`, `ChangeImplementation`
- **Controller**: `ChangeManagementController`
- **RBAC**: Create (all); CAB review (CHANGE_MANAGER, ADMIN); Implementation (L2+, ADMIN)
- **Files**: `ChangeManagementService.java`, `ChangeManagementServiceImpl.java`

### 2.6 IT Asset & CMDB Management
- **Entities**: `AssetRecord`, `SoftwareLicense`, `ConfigurationItem`
- **Controller**: `AssetController`
- **RBAC**: ASSET_MANAGER, ADMIN
- **Files**: `AssetService.java`, `AssetServiceImpl.java`

### 2.7 Notifications
- **Entity**: `Notification`
- **Controller**: `NotificationController`
- **RBAC**: All authenticated (own notifications only)
- **Files**: `NotificationService.java`, `NotificationServiceImpl.java`

### 2.8 Audit Logs
- **Entity**: `AuditLog`
- **Controller**: `AuditController`
- **RBAC**: ADMIN only
- **Files**: `AuditService.java`, `AuditServiceImpl.java`

---

## Security Model

```
Client → [Request] → JwtAuthenticationFilter
             ↓
       Validates JWT
             ↓
       Sets SecurityContext
             ↓
   Controller → @PreAuthorize("hasRole(...)")
             ↓
   Business Logic → Service Layer
```

All endpoints except `/api/auth/**`, `/swagger-ui/**`, `/api-docs/**`, and `/h2-console/**` require a valid JWT.

---

## Database (H2 Dev / PostgreSQL Prod)

The application uses **JPA DDL auto** (`create-drop` in dev). For production, switch to `validate` and manage schema with Flyway or Liquibase.

Key tables: `users`, `incidents`, `incident_notes`, `satisfaction_scores`, `service_catalog_items`, `service_requests`, `problem_records`, `known_errors`, `change_requests`, `cab_reviews`, `change_implementations`, `asset_records`, `software_licenses`, `configuration_items`, `notifications`, `audit_logs`

---

## Running the Application

### Backend
```bash
cd ITSMDeskPro/backend
mvn spring-boot:run
```
Access:
- Swagger UI: http://localhost:8080/swagger-ui.html
- H2 Console: http://localhost:8080/h2-console

### Frontend
```bash
cd ITSMDeskPro/frontend
npm install
npm start
```
Access: http://localhost:3000

---

## Testing

```bash
cd ITSMDeskPro/backend
mvn test
```

Test classes:
- `IncidentServiceTest` — 8 tests covering create, update, status, delete
- `AuthServiceTest` — 3 tests covering register, duplicate email, login
- `ChangeManagementServiceTest` — 5 tests covering create, status, CAB review

---

## Non-Functional Requirements

| Requirement | Implementation |
|---|---|
| Performance | Stateless JWT, connection pooling, lazy fetch |
| Security | BCrypt passwords, JWT tokens, RBAC @PreAuthorize |
| Scalability | Stateless backend, multi-datasource support |
| Availability | H2 in-memory for dev; configure PostgreSQL for HA prod |
| Observability | Swagger UI, structured logging |

