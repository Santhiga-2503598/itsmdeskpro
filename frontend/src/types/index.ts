export type Role = 'END_USER' | 'L1_SUPPORT' | 'L2_SUPPORT' | 'L3_SUPPORT' | 'CHANGE_MANAGER' | 'ASSET_MANAGER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type IncidentStatus = 'OPEN' | 'IN_PROGRESS' | 'PENDING' | 'RESOLVED' | 'CLOSED' | 'REOPENED';
export type Priority = 'P1' | 'P2' | 'P3' | 'P4';
export type IncidentCategory = 'HARDWARE' | 'SOFTWARE' | 'NETWORK' | 'ACCESS' | 'APPLICATION' | 'OTHER';
export type NoteType = 'WORK_NOTE' | 'PUBLIC_UPDATE' | 'ESCALATION';
export type ServiceRequestStatus = 'SUBMITTED' | 'IN_PROGRESS' | 'PENDING_APPROVAL' | 'FULFILLED' | 'REJECTED' | 'CANCELLED';
export type CatalogCategory = 'HARDWARE' | 'SOFTWARE' | 'ACCESS' | 'NETWORK' | 'OTHER';
export type ProblemStatus = 'OPEN' | 'UNDER_INVESTIGATION' | 'KNOWN_ERROR' | 'RESOLVED' | 'CLOSED';
export type ProblemPriority = 'HIGH' | 'MEDIUM' | 'LOW';
export type KnownErrorStatus = 'ACTIVE' | 'FIX_APPLIED' | 'CLOSED';
export type ChangeType = 'STANDARD' | 'NORMAL' | 'EMERGENCY';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type ChangeStatus = 'DRAFT' | 'SUBMITTED' | 'CAB_REVIEW' | 'APPROVED' | 'SCHEDULED' | 'IMPLEMENTED' | 'PIR_PENDING' | 'CLOSED' | 'REJECTED';
export type CABDecision = 'APPROVED' | 'REJECTED' | 'DEFERRED_PENDING_MORE_INFO';
export type ImplementationOutcome = 'SUCCESSFUL' | 'PARTIALLY_SUCCESSFUL' | 'FAILED' | 'ROLLED_BACK';
export type AssetType = 'LAPTOP' | 'SERVER' | 'NETWORK_DEVICE' | 'PRINTER' | 'MOBILE_DEVICE';
export type AssetStatus = 'IN_USE' | 'IN_STOCK' | 'UNDER_REPAIR' | 'RETIRED' | 'DISPOSED';
export type LicenseType = 'PER_SEAT' | 'CONCURRENT' | 'ENTERPRISE';
export type LicenseStatus = 'ACTIVE' | 'EXPIRED' | 'UNDER_RENEWAL';
export type CIStatus = 'ACTIVE' | 'INACTIVE' | 'DECOMMISSIONED';
export type Environment = 'PRODUCTION' | 'UAT' | 'DEV';
export type NotificationCategory = 'INCIDENT' | 'SERVICE_REQUEST' | 'PROBLEM' | 'CHANGE' | 'ASSET' | 'SLA';
export type NotificationStatus = 'UNREAD' | 'READ' | 'DISMISSED';
export type ReportScope = 'TEAM' | 'CATEGORY' | 'PRIORITY' | 'PERIOD';

export interface AuthUser {
  token: string;
  tokenType: string;
  userID: number;
  name: string;
  email: string;
  role: Role;
}

export interface User {
  userID: number;
  name: string;
  role: Role;
  email: string;
  phone?: string;
  teamID?: number;
  locationID?: string;
  status: UserStatus;
}

export interface Incident {
  incidentID: number;
  reporterID: number;
  category: IncidentCategory;
  description: string;
  priority: Priority;
  assignedTeamID?: number;
  assignedToID?: number;
  loggedDate: string;
  resolutionDate?: string;
  slaDueDate?: string;
  status: IncidentStatus;
}

export interface IncidentNote {
  noteID: number;
  incidentID: number;
  authorID: number;
  noteText: string;
  noteType: NoteType;
  createdDate: string;
}

export interface SatisfactionScore {
  scoreID: number;
  incidentID: number;
  userID: number;
  rating: number;
  feedback?: string;
  submittedDate: string;
}

export interface ServiceCatalogItem {
  itemID: number;
  serviceName: string;
  category: CatalogCategory;
  description?: string;
  fulfilmentSLAHours?: number;
  approvalRequired: boolean;
  deliveryTeamID?: number;
  active: boolean;
}

export interface ServiceRequest {
  requestID: number;
  requesterID: number;
  catalogItemID: number;
  details?: string;
  submissionDate: string;
  assignedToID?: number;
  fulfilmentDueDate?: string;
  status: ServiceRequestStatus;
}

export interface ProblemRecord {
  problemID: number;
  linkedIncidentIDs?: string;
  title: string;
  description?: string;
  assignedToID?: number;
  priority: ProblemPriority;
  rootCause?: string;
  raisedDate: string;
  resolvedDate?: string;
  status: ProblemStatus;
}

export interface KnownError {
  keID: number;
  problemID: number;
  description: string;
  workaround?: string;
  permanentFixETA?: string;
  status: KnownErrorStatus;
}

export interface ChangeRequest {
  changeID: number;
  requestedByID: number;
  changeType: ChangeType;
  title: string;
  description?: string;
  impactAssessment?: string;
  riskLevel: RiskLevel;
  rollbackPlan?: string;
  plannedStartDate?: string;
  plannedEndDate?: string;
  status: ChangeStatus;
}

export interface CABReview {
  reviewID: number;
  changeID: number;
  reviewDate?: string;
  attendeeIDs?: string;
  decision: CABDecision;
  comments?: string;
  status: string;
}

export interface ChangeImplementation {
  implementationID: number;
  changeID: number;
  implementedByID: number;
  actualStartDate?: string;
  actualEndDate?: string;
  outcome: ImplementationOutcome;
  pirComments?: string;
}

export interface AssetRecord {
  assetID: number;
  assetType: AssetType;
  make?: string;
  model?: string;
  serialNumber?: string;
  assignedToID?: number;
  locationID?: string;
  purchaseDate?: string;
  warrantyExpiry?: string;
  status: AssetStatus;
}

export interface SoftwareLicense {
  licenseID: number;
  softwareName: string;
  vendor?: string;
  licenseType: LicenseType;
  totalSeats?: number;
  usedSeats?: number;
  expiryDate?: string;
  status: LicenseStatus;
}

export interface ConfigurationItem {
  ciID: number;
  ciName: string;
  ciType?: string;
  linkedAssetID?: number;
  owner?: string;
  environment?: Environment;
  dependsOnCIIDs?: string;
  status: CIStatus;
}

export interface ITSMReport {
  reportID: number;
  scope: ReportScope;
  scopeValue?: string;
  ticketCount?: number;
  slaComplianceRate?: number;
  mttr?: number;
  firstCallResolutionRate?: number;
  changeSuccessRate?: number;
  problemRecurrenceRate?: number;
  licenseCompliancePercent?: number;
  generatedDate: string;
}

export interface Notification {
  notificationID: number;
  userID: number;
  message: string;
  category: NotificationCategory;
  status: NotificationStatus;
  createdDate: string;
}

export interface AuditLog {
  auditID: number;
  userID: number;
  action: string;
  entityType?: string;
  recordID?: number;
  timestamp: string;
}
