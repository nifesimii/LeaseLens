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
import sys
import re
import math
from pathlib import Path
from pydantic import BaseModel
from dateutil.parser import parse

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
    
    if document.size > 10 * 1024 * 1024:  # 10MB limit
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
        "commencement_date": lease.commencement_date.isoformat(),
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

# Serve static files in production
if os.getenv("NODE_ENV") == "production":
    # Mount static files
    static_path = Path(__file__).parent.parent / "dist" / "public"
    if static_path.exists():
        app.mount("/", StaticFiles(directory=str(static_path), html=True), name="static")

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=os.getenv("NODE_ENV") == "development"
    )