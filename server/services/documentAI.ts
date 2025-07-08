export interface ExtractedLeaseTerms {
  propertyName?: string;
  location?: string;
  lessor?: string;
  lessee?: string;
  leaseType?: string;
  commencementDate?: string;
  terminationDate?: string;
  monthlyRent?: number;
  leaseTerm?: number;
  extensionOptions?: any[];
  initialDirectCosts?: number;
  prepaidRent?: number;
}

export interface DocumentAIResponse {
  text: string;
  entities: any[];
  extractedTerms: ExtractedLeaseTerms;
}

export class DocumentAIService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.GOOGLE_CLOUD_API_KEY || 
                  process.env.DOCUMENT_AI_API_KEY || 
                  "demo_key";
  }

  async processDocument(fileBuffer: Buffer, fileName: string): Promise<DocumentAIResponse> {
    // Mock implementation for MVP - in production, this would call Google Document AI
    const mockResponse: DocumentAIResponse = {
      text: "COMMERCIAL LEASE AGREEMENT\n\nThis lease agreement is made between...",
      entities: [],
      extractedTerms: {
        propertyName: this.extractPropertyName(fileName),
        location: this.extractLocation(fileName),
        lessor: "Sample Lessor Limited",
        lessee: "Sample Lessee Corporation",
        leaseType: this.extractLeaseType(fileName),
        commencementDate: "2024-01-01",
        terminationDate: "2029-01-01",
        monthlyRent: 2500000, // ₦2.5M
        leaseTerm: 60, // 5 years
        extensionOptions: [
          { period: 60, months: 60 }, // 5 years extension
          { period: 60, months: 60 }  // Another 5 years extension
        ],
        initialDirectCosts: 500000,
        prepaidRent: 2500000,
      }
    };

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    return mockResponse;
  }

  private extractPropertyName(fileName: string): string {
    if (fileName.toLowerCase().includes('lagos')) return 'Victoria Island Office Complex';
    if (fileName.toLowerCase().includes('abuja')) return 'Central Business District Office';
    if (fileName.toLowerCase().includes('port')) return 'Port Harcourt Commercial Plaza';
    return 'Commercial Property';
  }

  private extractLocation(fileName: string): string {
    if (fileName.toLowerCase().includes('lagos')) return 'Lagos State';
    if (fileName.toLowerCase().includes('abuja')) return 'FCT Abuja';
    if (fileName.toLowerCase().includes('port')) return 'Rivers State';
    return 'Nigeria';
  }

  private extractLeaseType(fileName: string): string {
    if (fileName.toLowerCase().includes('commercial')) return 'Commercial Lease Agreement';
    if (fileName.toLowerCase().includes('deed')) return 'Deed of Lease';
    if (fileName.toLowerCase().includes('sub')) return 'Deed of Sub-Lease';
    return 'Commercial Lease Agreement';
  }

  async getProcessingStatus(documentId: number): Promise<string> {
    // Mock implementation
    return "completed";
  }
}

export const documentAI = new DocumentAIService();
