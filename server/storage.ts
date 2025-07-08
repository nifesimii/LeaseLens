import { 
  leaseDocuments, 
  leases, 
  leaseCalculations,
  type LeaseDocument, 
  type Lease, 
  type LeaseCalculation,
  type InsertLeaseDocument, 
  type InsertLease, 
  type InsertLeaseCalculation 
} from "@shared/schema";

export interface IStorage {
  // Lease Documents
  createLeaseDocument(doc: InsertLeaseDocument): Promise<LeaseDocument>;
  getLeaseDocument(id: number): Promise<LeaseDocument | undefined>;
  getAllLeaseDocuments(): Promise<LeaseDocument[]>;
  updateLeaseDocument(id: number, updates: Partial<InsertLeaseDocument>): Promise<LeaseDocument>;
  
  // Leases
  createLease(lease: InsertLease): Promise<Lease>;
  getLease(id: number): Promise<Lease | undefined>;
  getAllLeases(): Promise<Lease[]>;
  updateLease(id: number, updates: Partial<InsertLease>): Promise<Lease>;
  getLeasesByStatus(status: string): Promise<Lease[]>;
  
  // Lease Calculations
  createLeaseCalculation(calc: InsertLeaseCalculation): Promise<LeaseCalculation>;
  getLeaseCalculation(id: number): Promise<LeaseCalculation | undefined>;
  getLeaseCalculationsByLeaseId(leaseId: number): Promise<LeaseCalculation[]>;
  getAllLeaseCalculations(): Promise<LeaseCalculation[]>;
  
  // Dashboard Stats
  getDashboardStats(): Promise<{
    totalLeases: number;
    totalLiability: string;
    totalRouAssets: string;
    processedDocs: number;
    statusCounts: Record<string, number>;
  }>;
}

export class MemStorage implements IStorage {
  private leaseDocuments: Map<number, LeaseDocument>;
  private leases: Map<number, Lease>;
  private leaseCalculations: Map<number, LeaseCalculation>;
  private currentLeaseDocId: number;
  private currentLeaseId: number;
  private currentCalcId: number;

  constructor() {
    this.leaseDocuments = new Map();
    this.leases = new Map();
    this.leaseCalculations = new Map();
    this.currentLeaseDocId = 1;
    this.currentLeaseId = 1;
    this.currentCalcId = 1;
  }

  async createLeaseDocument(doc: InsertLeaseDocument): Promise<LeaseDocument> {
    const id = this.currentLeaseDocId++;
    const leaseDoc: LeaseDocument = {
      ...doc,
      id,
      uploadDate: new Date(),
      processingStatus: doc.processingStatus || "pending",
    };
    this.leaseDocuments.set(id, leaseDoc);
    return leaseDoc;
  }

  async getLeaseDocument(id: number): Promise<LeaseDocument | undefined> {
    return this.leaseDocuments.get(id);
  }

  async getAllLeaseDocuments(): Promise<LeaseDocument[]> {
    return Array.from(this.leaseDocuments.values());
  }

  async updateLeaseDocument(id: number, updates: Partial<InsertLeaseDocument>): Promise<LeaseDocument> {
    const existing = this.leaseDocuments.get(id);
    if (!existing) {
      throw new Error(`Lease document with id ${id} not found`);
    }
    const updated = { ...existing, ...updates };
    this.leaseDocuments.set(id, updated);
    return updated;
  }

  async createLease(lease: InsertLease): Promise<Lease> {
    const id = this.currentLeaseId++;
    const newLease: Lease = {
      ...lease,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: lease.status || "active",
    };
    this.leases.set(id, newLease);
    return newLease;
  }

  async getLease(id: number): Promise<Lease | undefined> {
    return this.leases.get(id);
  }

  async getAllLeases(): Promise<Lease[]> {
    return Array.from(this.leases.values());
  }

  async updateLease(id: number, updates: Partial<InsertLease>): Promise<Lease> {
    const existing = this.leases.get(id);
    if (!existing) {
      throw new Error(`Lease with id ${id} not found`);
    }
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.leases.set(id, updated);
    return updated;
  }

  async getLeasesByStatus(status: string): Promise<Lease[]> {
    return Array.from(this.leases.values()).filter(lease => lease.status === status);
  }

  async createLeaseCalculation(calc: InsertLeaseCalculation): Promise<LeaseCalculation> {
    const id = this.currentCalcId++;
    const calculation: LeaseCalculation = {
      ...calc,
      id,
      calculationDate: new Date(),
      ifrsCompliant: calc.ifrsCompliant ?? true,
    };
    this.leaseCalculations.set(id, calculation);
    return calculation;
  }

  async getLeaseCalculation(id: number): Promise<LeaseCalculation | undefined> {
    return this.leaseCalculations.get(id);
  }

  async getLeaseCalculationsByLeaseId(leaseId: number): Promise<LeaseCalculation[]> {
    return Array.from(this.leaseCalculations.values()).filter(calc => calc.leaseId === leaseId);
  }

  async getAllLeaseCalculations(): Promise<LeaseCalculation[]> {
    return Array.from(this.leaseCalculations.values());
  }

  async getDashboardStats(): Promise<{
    totalLeases: number;
    totalLiability: string;
    totalRouAssets: string;
    processedDocs: number;
    statusCounts: Record<string, number>;
  }> {
    const allLeases = Array.from(this.leases.values());
    const allCalculations = Array.from(this.leaseCalculations.values());
    const allDocs = Array.from(this.leaseDocuments.values());

    const totalLiability = allCalculations.reduce((sum, calc) => 
      sum + parseFloat(calc.leaseLiability || "0"), 0);
    
    const totalRouAssets = allCalculations.reduce((sum, calc) => 
      sum + parseFloat(calc.rouAsset || "0"), 0);

    const statusCounts = allLeases.reduce((counts, lease) => {
      counts[lease.status || "active"] = (counts[lease.status || "active"] || 0) + 1;
      return counts;
    }, {} as Record<string, number>);

    return {
      totalLeases: allLeases.length,
      totalLiability: totalLiability.toFixed(2),
      totalRouAssets: totalRouAssets.toFixed(2),
      processedDocs: allDocs.filter(doc => doc.processingStatus === "completed").length,
      statusCounts,
    };
  }
}

export const storage = new MemStorage();
