// API Response Types
export interface DashboardStats {
  totalLeases: number;
  totalLiability: string;
  totalRouAssets: string;
  processedDocs: number;
  statusCounts: Record<string, number>;
}

export interface LeaseDocument {
  id: number;
  filename: string;
  documentType: string;
  uploadDate?: string;
  processingStatus: "pending" | "processing" | "completed" | "failed";
  ocrData?: any;
  extractedTerms?: any;
}

export interface Lease {
  id: number;
  documentId?: number;
  propertyName: string;
  location: string;
  lessor: string;
  lessee: string;
  leaseType: string;
  commencementDate: string;
  terminationDate: string;
  leaseTerm: number;
  monthlyRent: string;
  incrementalBorrowingRate: string;
  leaseExtensionOptions?: any[];
  initialDirectCosts?: string;
  prepaidRent?: string;
  status?: "active" | "terminated" | "pending" | "expiring_soon";
  createdAt?: string;
  updatedAt?: string;
}

export interface LeaseCalculation {
  id: number;
  leaseId: number;
  leaseLiability: string;
  rouAsset: string;
  presentValueOfPayments: string;
  calculationDate?: string;
  ifrsCompliant?: boolean;
  calculationDetails?: any;
}

export interface IBRCalculationRequest {
  creditRating: 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B';
  leaseTerm: number;
  assetClass: 'office' | 'warehouse' | 'retail' | 'industrial';
}

export interface IBRCalculationResponse {
  ibr: number;
}