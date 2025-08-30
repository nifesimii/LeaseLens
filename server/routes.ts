import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import multer, { type FileFilterCallback } from "multer";
import session from "express-session";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken"; // Not needed for session-based auth
import { storage } from "./storage";
import { documentAI } from "./services/documentAI";
import { ifrs16Calculator } from "./services/ifrs16Calculator";
import { insertLeaseDocumentSchema, insertLeaseSchema, insertLeaseCalculationSchema } from "@shared/schema";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

// Session configuration
const sessionConfig = {
  secret: process.env.SESSION_SECRET || 'your-secret-key-here',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Middleware
  app.use(cookieParser());
  app.use(session(sessionConfig));

  // Demo user for testing
  const demoUser = {
    id: 1,
    email: "demo@leaseflow.ng",
    password: await bcrypt.hash("demo123", 10), // Hashed password
    firstName: "Demo",
    lastName: "User",
    role: "admin",
    department: "Finance"
  };

  // Authentication Routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      // For demo purposes, check against demo user
      if (email === demoUser.email) {
        const isValidPassword = await bcrypt.compare(password, demoUser.password);
        
        if (isValidPassword) {
          const userResponse = {
            id: demoUser.id,
            email: demoUser.email,
            firstName: demoUser.firstName,
            lastName: demoUser.lastName,
            role: demoUser.role,
            department: demoUser.department
          };

          // Store user in session
          (req.session as any).user = userResponse;
          
          res.json(userResponse);
          return;
        }
      }

      res.status(401).json({ error: "Invalid credentials" });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    try {
      const user = (req.session as any)?.user;
      if (user) {
        res.json(user);
      } else {
        res.status(401).json({ error: "Not authenticated" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to get user info" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    try {
      req.session.destroy((err) => {
        if (err) {
          res.status(500).json({ error: "Logout failed" });
        } else {
          res.clearCookie('connect.sid');
          res.json({ success: true });
        }
      });
    } catch (error) {
      res.status(500).json({ error: "Logout failed" });
    }
  });

  // Authentication middleware for protected routes
  const requireAuth = (req: Request, res: any, next: any) => {
    const user = (req.session as any)?.user;
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    (req as any).user = user;
    next();
  };

  // Dashboard Stats (protected)
  app.get("/api/dashboard/stats", requireAuth, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Document Upload (protected)
  app.post("/api/documents/upload", requireAuth, upload.single('document'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const { originalname, buffer } = req.file;
      const documentType = req.body.documentType || "Commercial Lease Agreement";

      // Create document record
      const document = await storage.createLeaseDocument({
        filename: originalname,
        documentType,
        processingStatus: "processing",
        ocrData: null,
        extractedTerms: null,
      });

      // Process document with Document AI (async)
      setTimeout(async () => {
        try {
          const ocrResult = await documentAI.processDocument(buffer, originalname);
          
          await storage.updateLeaseDocument(document.id, {
            processingStatus: "completed",
            ocrData: ocrResult,
            extractedTerms: ocrResult.extractedTerms,
          });

          // If extraction successful, create lease record
          if (ocrResult.extractedTerms) {
            const terms = ocrResult.extractedTerms;
            const ibr = ifrs16Calculator.calculateNigerianIBR('BBB', terms.leaseTerm || 60, 'office');
            
            const lease = await storage.createLease({
              documentId: document.id,
              propertyName: terms.propertyName || "Unknown Property",
              location: terms.location || "Nigeria",
              lessor: terms.lessor || "Unknown Lessor",
              lessee: terms.lessee || "Unknown Lessee",
              leaseType: terms.leaseType || "Commercial Lease Agreement",
              commencementDate: new Date(terms.commencementDate || Date.now()),
              terminationDate: new Date(terms.terminationDate || Date.now()),
              leaseTerm: terms.leaseTerm || 60,
              monthlyRent: terms.monthlyRent?.toString() || "0",
              incrementalBorrowingRate: ibr.toString(),
              leaseExtensionOptions: terms.extensionOptions || [],
              initialDirectCosts: terms.initialDirectCosts?.toString() || "0",
              prepaidRent: terms.prepaidRent?.toString() || "0",
              status: "active",
            });

            // Calculate IFRS 16 values
            const calculationResult = ifrs16Calculator.calculateLeaseAccounting({
              monthlyRent: terms.monthlyRent || 0,
              leaseTerm: terms.leaseTerm || 60,
              commencementDate: new Date(terms.commencementDate || Date.now()),
              incrementalBorrowingRate: ibr,
              initialDirectCosts: terms.initialDirectCosts || 0,
              prepaidRent: terms.prepaidRent || 0,
              leaseExtensionOptions: terms.extensionOptions || [],
            });

            await storage.createLeaseCalculation({
              leaseId: lease.id,
              leaseLiability: calculationResult.leaseLiability.toString(),
              rouAsset: calculationResult.rouAsset.toString(),
              presentValueOfPayments: calculationResult.presentValueOfPayments.toString(),
              ifrsCompliant: true,
              calculationDetails: calculationResult.calculationDetails,
            });
          }
        } catch (error) {
          await storage.updateLeaseDocument(document.id, {
            processingStatus: "failed",
          });
        }
      }, 1000);

      res.json({ 
        message: "Document uploaded successfully", 
        documentId: document.id,
        processingStatus: "processing"
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to upload document" });
    }
  });

  // Get all documents
  app.get("/api/documents", async (req, res) => {
    try {
      const documents = await storage.getAllLeaseDocuments();
      res.json(documents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  // Get document by ID
  app.get("/api/documents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const document = await storage.getLeaseDocument(id);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch document" });
    }
  });

  // Get all leases
  app.get("/api/leases", async (req, res) => {
    try {
      const leases = await storage.getAllLeases();
      res.json(leases);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leases" });
    }
  });

  // Get lease by ID
  app.get("/api/leases/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const lease = await storage.getLease(id);
      if (!lease) {
        return res.status(404).json({ error: "Lease not found" });
      }
      res.json(lease);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lease" });
    }
  });

  // Get leases by status
  app.get("/api/leases/status/:status", async (req, res) => {
    try {
      const status = req.params.status;
      const leases = await storage.getLeasesByStatus(status);
      res.json(leases);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leases by status" });
    }
  });

  // Get lease calculations
  app.get("/api/calculations", async (req, res) => {
    try {
      const calculations = await storage.getAllLeaseCalculations();
      res.json(calculations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch calculations" });
    }
  });

  // Get calculations for a specific lease
  app.get("/api/leases/:id/calculations", async (req, res) => {
    try {
      const leaseId = parseInt(req.params.id);
      const calculations = await storage.getLeaseCalculationsByLeaseId(leaseId);
      res.json(calculations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch lease calculations" });
    }
  });

  // Recalculate IFRS 16 values for a lease
  app.post("/api/leases/:id/recalculate", async (req, res) => {
    try {
      const leaseId = parseInt(req.params.id);
      const lease = await storage.getLease(leaseId);
      
      if (!lease) {
        return res.status(404).json({ error: "Lease not found" });
      }

      const calculationResult = ifrs16Calculator.calculateLeaseAccounting({
        monthlyRent: parseFloat(lease.monthlyRent),
        leaseTerm: lease.leaseTerm,
        commencementDate: lease.commencementDate,
        incrementalBorrowingRate: parseFloat(lease.incrementalBorrowingRate),
        initialDirectCosts: parseFloat(lease.initialDirectCosts || "0"),
        prepaidRent: parseFloat(lease.prepaidRent || "0"),
        leaseExtensionOptions: lease.leaseExtensionOptions || [],
      });

      const calculation = await storage.createLeaseCalculation({
        leaseId: lease.id,
        leaseLiability: calculationResult.leaseLiability.toString(),
        rouAsset: calculationResult.rouAsset.toString(),
        presentValueOfPayments: calculationResult.presentValueOfPayments.toString(),
        ifrsCompliant: true,
        calculationDetails: calculationResult.calculationDetails,
      });

      res.json(calculation);
    } catch (error) {
      res.status(500).json({ error: "Failed to recalculate lease values" });
    }
  });

  // Calculate Nigerian IBR
  app.post("/api/calculate-ibr", async (req, res) => {
    try {
      const { creditRating, leaseTerm, assetClass } = req.body;
      
      const ibr = ifrs16Calculator.calculateNigerianIBR(
        creditRating || 'BBB',
        leaseTerm || 60,
        assetClass || 'office'
      );

      res.json({ ibr });
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate IBR" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
