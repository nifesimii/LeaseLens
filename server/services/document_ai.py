"""
Document AI service for processing Nigerian lease documents
Mock implementation ready for Google Document AI integration
"""
import re
from typing import Optional
from models import DocumentAIResponse, ExtractedLeaseTerms

class DocumentAIService:
    """Mock Document AI service for processing lease documents"""
    
    def __init__(self):
        # In production, initialize Google Document AI client here
        pass
    
    async def process_document(self, file_content: bytes, filename: str) -> DocumentAIResponse:
        """
        Process lease document and extract terms
        Currently returns mock data based on filename patterns
        """
        # Mock OCR text extraction
        text = f"Lease Agreement for {self.extract_property_name(filename)}"
        
        # Mock entity extraction
        entities = [
            {"type": "PROPERTY_NAME", "value": self.extract_property_name(filename)},
            {"type": "LOCATION", "value": self.extract_location(filename)},
            {"type": "LEASE_TYPE", "value": self.extract_lease_type(filename)}
        ]
        
        # Mock lease terms extraction
        extracted_terms = ExtractedLeaseTerms(
            property_name=self.extract_property_name(filename),
            location=self.extract_location(filename),
            lessor="Lagos Commercial Properties Ltd",
            lessee="Nigerian Business Enterprise",
            lease_type=self.extract_lease_type(filename),
            commencement_date="2024-01-01",
            termination_date="2029-01-01",
            monthly_rent=2500000.0,  # 2.5M NGN
            lease_term=60,  # 5 years
            extension_options=[
                {"duration": 24, "probability": 0.7, "rent_increase": 0.1}
            ],
            initial_direct_costs=150000.0,  # 150K NGN
            prepaid_rent=2500000.0  # First month rent
        )
        
        return DocumentAIResponse(
            text=text,
            entities=entities,
            extracted_terms=extracted_terms
        )
    
    def extract_property_name(self, filename: str) -> str:
        """Extract property name from filename"""
        # Remove file extension and common prefixes
        name = filename.replace('.pdf', '').replace('_', ' ').replace('-', ' ')
        
        # Common property patterns in Nigerian lease documents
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
        """Extract location from filename"""
        nigerian_cities = [
            'Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt', 'Benin',
            'Kaduna', 'Maiduguri', 'Zaria', 'Aba', 'Jos', 'Ilorin',
            'Oyo', 'Enugu', 'Abeokuta', 'Bauchi', 'Akure', 'Sokoto'
        ]
        
        filename_lower = filename.lower()
        
        for city in nigerian_cities:
            if city.lower() in filename_lower:
                return f"{city}, Nigeria"
        
        # Default to Lagos if no city detected
        return "Lagos, Nigeria"
    
    def extract_lease_type(self, filename: str) -> str:
        """Extract lease type from filename"""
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
    
    async def get_processing_status(self, document_id: int) -> str:
        """Get processing status for a document"""
        # In real implementation, check Document AI processing status
        return "completed"