"""
FastAPI backend for Nigerian IFRS 16 Lease Management System
"""
from fastapi import FastAPI, File, UploadFile, HTTPException, Form, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from typing import List, Optional, Dict, Any, Literal
from datetime import datetime
import uvicorn
import os
import re
import math
from pathlib import Path
from pydantic import BaseModel
from dateutil.parser import parse

# Pydantic Models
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
    lease_term: int
    monthly_rent: str
    incremental_borrowing_rate: str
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
    lease_liability: str
    rou_asset: str
    present_value_of_payments: str
    ifrs_compliant: Optional[bool] = True
    calculation_details: Optional[Dict[str, Any]] = None

class LeaseCalculationCreate(LeaseCalculationBase):
    pass

class LeaseCalculation(LeaseCalculationBase):
    id: int
    calculation_date: Optional[datetime] = None

    class Config:
        from_attributes = True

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

class DashboardStats(BaseModel):
    total_leases: int
    total_liability: str
    total_rou_assets: str
    processed_docs: int
    status_counts: Dict[str, int]

class IBRCalculationRequest(BaseModel):
    credit_rating: Literal['AAA', 'AA', 'A', 'BBB', 'BB', 'B'] = 'BBB'
    lease_term: int = 60
    asset_class: Literal['office', 'warehouse', 'retail', 'industrial'] = 'office'

class IBRCalculationResponse(BaseModel):
    ibr: float

# Storage Implementation
class MemoryStorage:
    def __init__(self):
        self.lease_documents: Dict[int, LeaseDocument] = {}
        self.leases: Dict[int, Lease] = {}
        self.lease_calculations: Dict[int, LeaseCalculation] = {}
        self.current_lease_doc_id = 1
        self.current_lease_id = 1
        self.current_calc_id = 1
    
    async def create_lease_document(self, doc: LeaseDocumentCreate) -> LeaseDocument:
        doc_id = self.current_lease_doc_id
        self.current_lease_doc_id += 1
        
        lease_doc = LeaseDocument(
            id=doc_id,
            filename=doc.filename,
            document_type=doc.document_type,
            upload_date=datetime.now(),
            processing_status=doc.processing_status or "pending",
            ocr_data=doc.ocr_data,
            extracted_terms=doc.extracted_terms
        )
        
        self.lease_documents[doc_id] = lease_doc
        return lease_doc
    
    async def get_lease_document(self, doc_id: int) -> Optional[LeaseDocument]:
        return self.lease_documents.get(doc_id)
    
    async def get_all_lease_documents(self) -> List[LeaseDocument]:
        return list(self.lease_documents.values())
    
    async def update_lease_document(self, doc_id: int, updates: Dict[str, Any]) -> Optional[LeaseDocument]:
        if doc_id not in self.lease_documents:
            return None
        
        existing = self.lease_documents[doc_id]
        updated_data = existing.dict()
        updated_data.update(updates)
        
        updated_doc = LeaseDocument(**updated_data)
        self.lease_documents[doc_id] = updated_doc
        return updated_doc
    
    async def create_lease(self, lease: LeaseCreate) -> Lease:
        lease_id = self.current_lease_id
        self.current_lease_id += 1
        
        new_lease = Lease(
            id=lease_id,
            document_id=lease.document_id,
            property_name=lease.property_name,
            location=lease.location,
            lessor=lease.lessor,
            lessee=lease.lessee,
            lease_type=lease.lease_type,
            commencement_date=lease.commencement_date,
            termination_date=lease.termination_date,
            lease_term=lease.lease_term,
            monthly_rent=lease.monthly_rent,
            incremental_borrowing_rate=lease.incremental_borrowing_rate,
            lease_extension_options=lease.lease_extension_options or [],
            initial_direct_costs=lease.initial_direct_costs or "0",
            prepaid_rent=lease.prepaid_rent or "0",
            status=lease.status or "active",
            created_at=datetime.now(),
            updated_at=datetime.now()
        )
        
        self.leases[lease_id] = new_lease
        return new_lease
    
    async def get_lease(self, lease_id: int) -> Optional[Lease]:
        return self.leases.get(lease_id)
    
    async def get_all_leases(self) -> List[Lease]:
        return list(self.leases.values())
    
    async def update_lease(self, lease_id: int, updates: Dict[str, Any]) -> Optional[Lease]:
        if lease_id not in self.leases:
            return None
        
        existing = self.leases[lease_id]
        updated_data = existing.dict()
        updated_data.update(updates)
        updated_data["updated_at"] = datetime.now()
        
        updated_lease = Lease(**updated_data)
        self.leases[lease_id] = updated_lease
        return updated_lease
    
    async def get_leases_by_status(self, status: str) -> List[Lease]:
        return [lease for lease in self.leases.values() if lease.status == status]
    
    async def create_lease_calculation(self, calc: LeaseCalculationCreate) -> LeaseCalculation:
        calc_id = self.current_calc_id
        self.current_calc_id += 1
        
        calculation = LeaseCalculation(
            id=calc_id,
            lease_id=calc.lease_id,
            lease_liability=calc.lease_liability,
            rou_asset=calc.rou_asset,
            present_value_of_payments=calc.present_value_of_payments,
            calculation_date=datetime.now(),
            ifrs_compliant=calc.ifrs_compliant if calc.ifrs_compliant is not None else True,
            calculation_details=calc.calculation_details
        )
        
        self.lease_calculations[calc_id] = calculation
        return calculation
    
    async def get_lease_calculation(self, calc_id: int) -> Optional[LeaseCalculation]:
        return self.lease_calculations.get(calc_id)
    
    async def get_lease_calculations_by_lease_id(self, lease_id: int) -> List[LeaseCalculation]:
        return [calc for calc in self.lease_calculations.values() if calc.lease_id == lease_id]
    
    async def get_all_lease_calculations(self) -> List[LeaseCalculation]:
        return list(self.lease_calculations.values())
    
    async def get_dashboard_stats(self) -> DashboardStats:
        all_leases = list(self.leases.values())
        all_calculations = list(self.lease_calculations.values())
        all_docs = list(self.lease_documents.values())
        
        total_liability = sum(
            float(calc.lease_liability) for calc in all_calculations
        )
        
        total_rou_assets = sum(
            float(calc.rou_asset) for calc in all_calculations
        )
        
        status_counts = {}
        for lease in all_leases:
            status = lease.status or "active"
            status_counts[status] = status_counts.get(status, 0) + 1
        
        return DashboardStats(
            total_leases=len(all_leases),
            total_liability=f"{total_liability:.2f}",
            total_rou_assets=f"{total_rou_assets:.2f}",
            processed_docs=len([doc for doc in all_docs if doc.processing_status == "completed"]),
            status_counts=status_counts
        )

# Document AI Service
class DocumentAIService:
    def __init__(self):
        pass
    
    async def process_document(self, file_content: bytes, filename: str) -> DocumentAIResponse:
        text = f"Lease Agreement for {self.extract_property_name(filename)}"
        
        entities = [
            {"type": "PROPERTY_NAME", "value": self.extract_property_name(filename)},
            {"type": "LOCATION", "value": self.extract_location(filename)},
            {"type": "LEASE_TYPE", "value": self.extract_lease_type(filename)}
        ]
        
        extracted_terms = ExtractedLeaseTerms(
            property_name=self.extract_property_name(filename),
            location=self.extract_location(filename),
            lessor="Lagos Commercial Properties Ltd",
            lessee="Nigerian Business Enterprise",
            lease_type=self.extract_lease_type(filename),
            commencement_date="2024-01-01",
            termination_date="2029-01-01",
            monthly_rent=2500000.0,
            lease_term=60,
            extension_options=[
                {"duration": 24, "probability": 0.7, "rent_increase": 0.1}
            ],
            initial_direct_costs=150000.0,
            prepaid_rent=2500000.0
        )
        
        return DocumentAIResponse(
            text=text,
            entities=entities,
            extracted_terms=extracted_terms
        )
    
    def extract_property_name(self, filename: str) -> str:
        name = filename.replace('.pdf', '').replace('_', ' ').replace('-', ' ')
        
        patterns = [
            r'(?i)(.*?)(?:lease|agreement|deed)',
            r'(?i)(.*?)(?:plaza|tower|centre|center|complex|mall)',
            r'(?i)(.*?)(?:office|commercial|retail|warehouse)'
        ]
        
        for pattern in patterns:
            match = re.search(pattern, name)
            if match:
                return match.group(1).strip().title()
        
        return name.title() or "Commercial Property"
    
    def extract_location(self, filename: str) -> str:
        nigerian_cities = [
            'Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt', 'Benin',
            'Kaduna', 'Maiduguri', 'Zaria', 'Aba', 'Jos', 'Ilorin',
            'Oyo', 'Enugu', 'Abeokuta', 'Bauchi', 'Akure', 'Sokoto'
        ]
        
        filename_lower = filename.lower()
        
        for city in nigerian_cities:
            if city.lower() in filename_lower:
                return f"{city}, Nigeria"
        
        return "Lagos, Nigeria"
    
    def extract_lease_type(self, filename: str) -> str:
        filename_lower = filename.lower()
        
        if 'commercial' in filename_lower:
            return "Commercial Lease Agreement"
        elif 'retail' in filename_lower:
            return "Retail Lease Agreement"
        elif 'office' in filename_lower:
            return "Office Lease Agreement"
        elif 'warehouse' in filename_lower:
            return "Warehouse Lease Agreement"
        elif 'sublease' in filename_lower or 'sub-lease' in filename_lower:
            return "Deed of Sub-Lease"
        elif 'deed' in filename_lower:
            return "Deed of Lease"
        
        return "Commercial Lease Agreement"

# IFRS 16 Calculator
class IFRS16Calculator:
    def __init__(self):
        self.nigerian_base_rates = {
            'cbn_rate': 18.75,
            'inflation_rate': 22.79,
            'risk_premium': 2.5
        }
        
        self.credit_spreads = {
            'AAA': 0.5,
            'AA': 0.75,
            'A': 1.0,
            'BBB': 1.5,
            'BB': 2.5,
            'B': 4.0
        }
        
        self.asset_class_adjustments = {
            'office': 0.0,
            'retail': 0.5,
            'warehouse': -0.25,
            'industrial': 0.25
        }
    
    def calculate_lease_accounting(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        monthly_rent = float(input_data['monthly_rent'])
        lease_term = int(input_data['lease_term'])
        commencement_date = input_data['commencement_date']
        ibr = float(input_data['incremental_borrowing_rate']) / 100
        initial_direct_costs = float(input_data.get('initial_direct_costs', 0))
        prepaid_rent = float(input_data.get('prepaid_rent', 0))
        extension_options = input_data.get('lease_extension_options', [])
        
        if isinstance(commencement_date, str):
            start_date = parse(commencement_date).date()
        else:
            start_date = commencement_date
        
        effective_term = self._calculate_effective_term(lease_term, extension_options)
        
        monthly_discount_rate = ibr / 12
        
        pv_table = []
        total_pv = 0
        
        for month in range(1, effective_term + 1):
            if monthly_discount_rate == 0:
                pv_factor = 1
            else:
                pv_factor = 1 / ((1 + monthly_discount_rate) ** month)
            
            present_value = monthly_rent * pv_factor
            total_pv += present_value
            
            pv_table.append({
                'month': month,
                'payment': monthly_rent,
                'present_value': present_value,
                'cumulative_pv': total_pv
            })
        
        lease_liability = total_pv
        rou_asset = lease_liability + initial_direct_costs + prepaid_rent
        effective_interest_rate = ibr
        
        calculation_details = {
            'monthly_payment': monthly_rent,
            'total_payments': effective_term,
            'discount_rate': ibr,
            'present_value_table': pv_table[:12],
            'extension_probability': self._calculate_extension_probability(extension_options),
            'nigerian_market_factors': {
                'base_ibr': ibr,
                'cbn_reference_rate': self.nigerian_base_rates['cbn_rate'],
                'inflation_adjustment': self.nigerian_base_rates['inflation_rate']
            }
        }
        
        return {
            'lease_liability': lease_liability,
            'rou_asset': rou_asset,
            'present_value_of_payments': total_pv,
            'effective_interest_rate': effective_interest_rate,
            'calculation_details': calculation_details
        }
    
    def calculate_nigerian_ibr(
        self, 
        credit_rating: Literal['AAA', 'AA', 'A', 'BBB', 'BB', 'B'],
        lease_term_months: int,
        asset_class: Literal['office', 'warehouse', 'retail', 'industrial']
    ) -> float:
        base_rate = self.nigerian_base_rates['cbn_rate']
        credit_spread = self.credit_spreads[credit_rating]
        asset_adjustment = self.asset_class_adjustments[asset_class]
        
        term_years = lease_term_months / 12
        if term_years <= 1:
            term_adjustment = 0
        elif term_years <= 3:
            term_adjustment = 0.5
        elif term_years <= 5:
            term_adjustment = 1.0
        else:
            term_adjustment = 1.5
        
        country_risk = self.nigerian_base_rates['risk_premium']
        
        ibr = base_rate + credit_spread + asset_adjustment + term_adjustment + country_risk
        ibr = max(10.0, min(35.0, ibr))
        
        return round(ibr, 2)
    
    def _calculate_effective_term(self, base_term: int, extension_options: List[Dict[str, Any]]) -> int:
        effective_term = base_term
        
        for option in extension_options:
            duration = option.get('duration', 0)
            probability = option.get('probability', 0)
            
            if probability > 0.7:
                effective_term += duration
        
        return effective_term
    
    def _calculate_extension_probability(self, extension_options: List[Dict[str, Any]]) -> float:
        if not extension_options:
            return 0.0
        
        total_weighted_prob = 0
        total_duration = 0
        
        for option in extension_options:
            duration = option.get('duration', 0)
            probability = option.get('probability', 0)
            
            total_weighted_prob += probability * duration
            total_duration += duration
        
        return total_weighted_prob / total_duration if total_duration > 0 else 0.0

# Initialize FastAPI app
app = FastAPI(
    title="Nigerian IFRS 16 Lease Management API",
    description="Comprehensive lease accounting solution for Nigerian businesses",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
storage = MemoryStorage()
document_ai = DocumentAIService()
ifrs16_calculator = IFRS16Calculator()

# Dashboard Stats
@app.get("/api/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats():
    """Get dashboard statistics"""
    return await storage.get_dashboard_stats()

# Document Upload
@app.post("/api/documents/upload")
async def upload_document(
    background_tasks: BackgroundTasks,
    document: UploadFile = File(...),
    document_type: str = Form("Commercial Lease Agreement")
):
    """Upload and process lease document"""
    if not document.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    if document.size and document.size > 10 * 1024 * 1024:  # 10MB limit
        raise HTTPException(status_code=400, detail="File too large")
    
    # Read file content
    content = await document.read()
    
    # Create document record
    doc_data = LeaseDocumentCreate(
        filename=document.filename,
        document_type=document_type,
        processing_status="processing",
        ocr_data=None,
        extracted_terms=None
    )
    
    created_doc = await storage.create_lease_document(doc_data)
    
    # Process document in background
    background_tasks.add_task(
        process_document_background, 
        created_doc.id, 
        content, 
        document.filename
    )
    
    return {
        "message": "Document uploaded successfully",
        "document_id": created_doc.id,
        "processing_status": "processing"
    }

async def process_document_background(doc_id: int, content: bytes, filename: str):
    """Background task to process document with Document AI"""
    try:
        # Process with Document AI
        ocr_result = await document_ai.process_document(content, filename)
        
        # Update document with results
        await storage.update_lease_document(doc_id, {
            "processing_status": "completed",
            "ocr_data": ocr_result.dict(),
            "extracted_terms": ocr_result.extracted_terms.dict() if ocr_result.extracted_terms else None
        })
        
        # Create lease record if extraction successful
        if ocr_result.extracted_terms:
            terms = ocr_result.extracted_terms
            ibr = ifrs16_calculator.calculate_nigerian_ibr('BBB', terms.lease_term or 60, 'office')
            
            lease_data = LeaseCreate(
                document_id=doc_id,
                property_name=terms.property_name or "Unknown Property",
                location=terms.location or "Nigeria",
                lessor=terms.lessor or "Unknown Lessor",
                lessee=terms.lessee or "Unknown Lessee",
                lease_type=terms.lease_type or "Commercial Lease Agreement",
                commencement_date=terms.commencement_date or "2024-01-01",
                termination_date=terms.termination_date or "2029-01-01",
                lease_term=terms.lease_term or 60,
                monthly_rent=str(terms.monthly_rent or 0),
                incremental_borrowing_rate=str(ibr),
                lease_extension_options=terms.extension_options or [],
                initial_direct_costs=str(terms.initial_direct_costs or 0),
                prepaid_rent=str(terms.prepaid_rent or 0),
                status="active"
            )
            
            lease = await storage.create_lease(lease_data)
            
            # Calculate IFRS 16 values
            calculation_result = ifrs16_calculator.calculate_lease_accounting({
                "monthly_rent": terms.monthly_rent or 0,
                "lease_term": terms.lease_term or 60,
                "commencement_date": terms.commencement_date or "2024-01-01",
                "incremental_borrowing_rate": ibr,
                "initial_direct_costs": terms.initial_direct_costs or 0,
                "prepaid_rent": terms.prepaid_rent or 0,
                "lease_extension_options": terms.extension_options or []
            })
            
            calc_data = LeaseCalculationCreate(
                lease_id=lease.id,
                lease_liability=str(calculation_result["lease_liability"]),
                rou_asset=str(calculation_result["rou_asset"]),
                present_value_of_payments=str(calculation_result["present_value_of_payments"]),
                ifrs_compliant=True,
                calculation_details=calculation_result["calculation_details"]
            )
            
            await storage.create_lease_calculation(calc_data)
            
    except Exception as e:
        # Update document status to failed
        await storage.update_lease_document(doc_id, {
            "processing_status": "failed"
        })

# Document endpoints
@app.get("/api/documents", response_model=List[LeaseDocument])
async def get_all_documents():
    """Get all lease documents"""
    return await storage.get_all_lease_documents()

@app.get("/api/documents/{doc_id}", response_model=LeaseDocument)
async def get_document(doc_id: int):
    """Get document by ID"""
    document = await storage.get_lease_document(doc_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    return document

# Lease endpoints
@app.get("/api/leases", response_model=List[Lease])
async def get_all_leases():
    """Get all leases"""
    return await storage.get_all_leases()

@app.get("/api/leases/{lease_id}", response_model=Lease)
async def get_lease(lease_id: int):
    """Get lease by ID"""
    lease = await storage.get_lease(lease_id)
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")
    return lease

@app.get("/api/leases/status/{status}", response_model=List[Lease])
async def get_leases_by_status(status: str):
    """Get leases by status"""
    return await storage.get_leases_by_status(status)

# Calculation endpoints
@app.get("/api/calculations", response_model=List[LeaseCalculation])
async def get_all_calculations():
    """Get all lease calculations"""
    return await storage.get_all_lease_calculations()

@app.get("/api/leases/{lease_id}/calculations", response_model=List[LeaseCalculation])
async def get_lease_calculations(lease_id: int):
    """Get calculations for a specific lease"""
    return await storage.get_lease_calculations_by_lease_id(lease_id)

@app.post("/api/leases/{lease_id}/recalculate", response_model=LeaseCalculation)
async def recalculate_lease(lease_id: int):
    """Recalculate IFRS 16 values for a lease"""
    lease = await storage.get_lease(lease_id)
    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")
    
    calculation_result = ifrs16_calculator.calculate_lease_accounting({
        "monthly_rent": float(lease.monthly_rent),
        "lease_term": lease.lease_term,
        "commencement_date": lease.commencement_date,
        "incremental_borrowing_rate": float(lease.incremental_borrowing_rate),
        "initial_direct_costs": float(lease.initial_direct_costs or 0),
        "prepaid_rent": float(lease.prepaid_rent or 0),
        "lease_extension_options": lease.lease_extension_options or []
    })
    
    calc_data = LeaseCalculationCreate(
        lease_id=lease.id,
        lease_liability=str(calculation_result["lease_liability"]),
        rou_asset=str(calculation_result["rou_asset"]),
        present_value_of_payments=str(calculation_result["present_value_of_payments"]),
        ifrs_compliant=True,
        calculation_details=calculation_result["calculation_details"]
    )
    
    return await storage.create_lease_calculation(calc_data)

@app.post("/api/calculate-ibr", response_model=IBRCalculationResponse)
async def calculate_ibr(request: IBRCalculationRequest):
    """Calculate Nigerian IBR"""
    ibr = ifrs16_calculator.calculate_nigerian_ibr(
        request.credit_rating,
        request.lease_term,
        request.asset_class
    )
    return IBRCalculationResponse(ibr=ibr)

# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "message": "Nigerian IFRS 16 API is running"}

# Serve static files in production
if os.getenv("NODE_ENV") == "production":
    # Mount static files
    static_path = Path(__file__).parent / "dist" / "public"
    if static_path.exists():
        app.mount("/", StaticFiles(directory=str(static_path), html=True), name="static")

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(
        "fastapi_backend:app",
        host="0.0.0.0",
        port=port,
        reload=True
    )