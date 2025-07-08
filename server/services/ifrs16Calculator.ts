export interface IFRS16CalculationInput {
  monthlyRent: number;
  leaseTerm: number; // in months
  commencementDate: Date;
  incrementalBorrowingRate: number;
  initialDirectCosts?: number;
  prepaidRent?: number;
  leaseExtensionOptions?: any[];
}

export interface IFRS16CalculationResult {
  leaseLiability: number;
  rouAsset: number;
  presentValueOfPayments: number;
  effectiveInterestRate: number;
  calculationDetails: {
    monthlyPayment: number;
    totalPayments: number;
    discountRate: number;
    presentValueTable: Array<{
      month: number;
      payment: number;
      presentValue: number;
      cumulativePV: number;
    }>;
  };
}

export class IFRS16Calculator {
  
  calculateLeaseAccounting(input: IFRS16CalculationInput): IFRS16CalculationResult {
    const {
      monthlyRent,
      leaseTerm,
      incrementalBorrowingRate,
      initialDirectCosts = 0,
      prepaidRent = 0,
    } = input;

    // Convert annual rate to monthly rate
    const monthlyRate = incrementalBorrowingRate / 12;
    
    // Calculate present value of lease payments
    const presentValueTable = this.calculatePresentValueTable(
      monthlyRent, 
      leaseTerm, 
      monthlyRate
    );

    const presentValueOfPayments = presentValueTable[presentValueTable.length - 1].cumulativePV;

    // Initial measurement of lease liability
    const leaseLiability = presentValueOfPayments;

    // Initial measurement of ROU asset
    const rouAsset = leaseLiability + initialDirectCosts + prepaidRent;

    return {
      leaseLiability,
      rouAsset,
      presentValueOfPayments,
      effectiveInterestRate: incrementalBorrowingRate,
      calculationDetails: {
        monthlyPayment: monthlyRent,
        totalPayments: monthlyRent * leaseTerm,
        discountRate: incrementalBorrowingRate,
        presentValueTable,
      },
    };
  }

  private calculatePresentValueTable(
    monthlyPayment: number,
    leaseTerm: number,
    monthlyRate: number
  ): Array<{
    month: number;
    payment: number;
    presentValue: number;
    cumulativePV: number;
  }> {
    const table = [];
    let cumulativePV = 0;

    for (let month = 1; month <= leaseTerm; month++) {
      const presentValue = monthlyPayment / Math.pow(1 + monthlyRate, month);
      cumulativePV += presentValue;

      table.push({
        month,
        payment: monthlyPayment,
        presentValue,
        cumulativePV,
      });
    }

    return table;
  }

  calculateNigerianIBR(
    creditRating: 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' = 'BBB',
    leaseTerm: number,
    assetClass: 'office' | 'warehouse' | 'retail' | 'industrial' = 'office'
  ): number {
    // Nigerian market base rates (mock implementation)
    const baseRates = {
      'AAA': 0.115, // 11.5%
      'AA': 0.125,  // 12.5%
      'A': 0.135,   // 13.5%
      'BBB': 0.145, // 14.5%
      'BB': 0.155,  // 15.5%
      'B': 0.165,   // 16.5%
    };

    // Asset class risk adjustments
    const assetClassAdjustments = {
      'office': 0.00,
      'warehouse': 0.005,
      'retail': 0.010,
      'industrial': 0.015,
    };

    // Term structure adjustments
    const termAdjustment = leaseTerm > 120 ? 0.005 : 0; // 5 years+

    const baseRate = baseRates[creditRating];
    const assetAdjustment = assetClassAdjustments[assetClass];
    
    return baseRate + assetAdjustment + termAdjustment;
  }
}

export const ifrs16Calculator = new IFRS16Calculator();
