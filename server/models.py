"""
Pydantic models for the Nigerian IFRS 16 Lease Management API
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any, Literal
from datetime import datetime
from decimal import Decimal

# Base models for database entities

class LeaseDocumentBase(BaseModel):
    filename: str
    document_type: str
    processing_status: Optional[str] = "pending"
    ocr_data: Optional[Dict[str, Any]] = None
    extracted_terms: Optional[Dict[str, Any]] = None

class LeaseDocumentCreate(LeaseDocumentBase):
    pass

class LeaseDocument(LeaseDocumentBase):
    id: int
    upload_date: Optional[datetime] = None

    class Config:
        from_attributes = True

class LeaseBase(BaseModel):
    document_id: Optional[int] = None
    property_name: str
    location: str
    lessor: str
    lessee: str
    lease_type: str
    commencement_date: str
    termination_date: str
    lease_term: int  # in months
    monthly_rent: str  # Decimal as string
    incremental_borrowing_rate: str  # Decimal as string
    lease_extension_options: Optional[List[Dict[str, Any]]] = []
    initial_direct_costs: Optional[str] = "0"
    prepaid_rent: Optional[str] = "0"
    status: Optional[str] = "active"

class LeaseCreate(LeaseBase):
    pass

class Lease(LeaseBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class LeaseCalculationBase(BaseModel):
    lease_id: int
    lease_liability: str  # Decimal as string
    rou_asset: str  # Decimal as string
    present_value_of_payments: str  # Decimal as string
    ifrs_compliant: Optional[bool] = True
    calculation_details: Optional[Dict[str, Any]] = None

class LeaseCalculationCreate(LeaseCalculationBase):
    pass

class LeaseCalculation(LeaseCalculationBase):
    id: int
    calculation_date: Optional[datetime] = None

    class Config:
        from_attributes = True

# Document AI models
class ExtractedLeaseTerms(BaseModel):
    property_name: Optional[str] = None
    location: Optional[str] = None
    lessor: Optional[str] = None
    lessee: Optional[str] = None
    lease_type: Optional[str] = None
    commencement_date: Optional[str] = None
    termination_date: Optional[str] = None
    monthly_rent: Optional[float] = None
    lease_term: Optional[int] = None
    extension_options: Optional[List[Dict[str, Any]]] = []
    initial_direct_costs: Optional[float] = None
    prepaid_rent: Optional[float] = None

class DocumentAIResponse(BaseModel):
    text: str
    entities: List[Dict[str, Any]] = []
    extracted_terms: Optional[ExtractedLeaseTerms] = None

# Dashboard models
class DashboardStats(BaseModel):
    total_leases: int
    total_liability: str
    total_rou_assets: str
    processed_docs: int
    status_counts: Dict[str, int]

# IBR Calculation models
class IBRCalculationRequest(BaseModel):
    credit_rating: Literal['AAA', 'AA', 'A', 'BBB', 'BB', 'B'] = 'BBB'
    lease_term: int = 60
    asset_class: Literal['office', 'warehouse', 'retail', 'industrial'] = 'office'

class IBRCalculationResponse(BaseModel):
    ibr: float

# IFRS 16 Calculation models
class IFRS16CalculationInput(BaseModel):
    monthly_rent: float
    lease_term: int
    commencement_date: str
    incremental_borrowing_rate: float
    initial_direct_costs: Optional[float] = 0
    prepaid_rent: Optional[float] = 0
    lease_extension_options: Optional[List[Dict[str, Any]]] = []

class IFRS16CalculationResult(BaseModel):
    lease_liability: float
    rou_asset: float
    present_value_of_payments: float
    effective_interest_rate: float
    calculation_details: Dict[str, Any]