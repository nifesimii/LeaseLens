"""
In-memory storage implementation for the Nigerian IFRS 16 Lease Management System
"""
from typing import List, Optional, Dict, Any
from datetime import datetime
from models import (
    LeaseDocument, Lease, LeaseCalculation,
    LeaseDocumentCreate, LeaseCreate, LeaseCalculationCreate,
    DashboardStats
)

class MemoryStorage:
    """In-memory storage implementation"""
    
    def __init__(self):
        self.lease_documents: Dict[int, LeaseDocument] = {}
        self.leases: Dict[int, Lease] = {}
        self.lease_calculations: Dict[int, LeaseCalculation] = {}
        self.current_lease_doc_id = 1
        self.current_lease_id = 1
        self.current_calc_id = 1
    
    # Lease Documents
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
    
    # Leases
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
    
    # Lease Calculations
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
    
    # Dashboard Stats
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