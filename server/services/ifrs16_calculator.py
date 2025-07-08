"""
IFRS 16 Calculator service for Nigerian lease accounting
Implements present value calculations and Nigerian market rates
"""
import math
from datetime import datetime, timedelta
from typing import Dict, Any, List, Literal
from dateutil.parser import parse

class IFRS16Calculator:
    """Calculator for IFRS 16 lease accounting values"""
    
    def __init__(self):
        # Nigerian market-specific rates and factors
        self.nigerian_base_rates = {
            'cbn_rate': 18.75,  # Central Bank of Nigeria rate (2024)
            'inflation_rate': 22.79,  # Nigerian inflation rate
            'risk_premium': 2.5  # Country risk premium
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
        """
        Calculate IFRS 16 lease liability and ROU asset
        """
        monthly_rent = float(input_data['monthly_rent'])
        lease_term = int(input_data['lease_term'])
        commencement_date = input_data['commencement_date']
        ibr = float(input_data['incremental_borrowing_rate']) / 100  # Convert to decimal
        initial_direct_costs = float(input_data.get('initial_direct_costs', 0))
        prepaid_rent = float(input_data.get('prepaid_rent', 0))
        extension_options = input_data.get('lease_extension_options', [])
        
        # Parse commencement date
        if isinstance(commencement_date, str):
            start_date = parse(commencement_date).date()
        else:
            start_date = commencement_date
        
        # Calculate effective lease term considering extension options
        effective_term = self._calculate_effective_term(lease_term, extension_options)
        
        # Calculate present value of lease payments
        monthly_discount_rate = ibr / 12
        
        # Build present value table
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
        
        # Calculate lease liability (present value of unpaid lease payments)
        lease_liability = total_pv
        
        # Calculate ROU asset
        rou_asset = lease_liability + initial_direct_costs + prepaid_rent
        
        # Calculate effective interest rate
        effective_interest_rate = ibr
        
        calculation_details = {
            'monthly_payment': monthly_rent,
            'total_payments': effective_term,
            'discount_rate': ibr,
            'present_value_table': pv_table[:12],  # First 12 months for display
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
        """
        Calculate Nigerian market-specific Incremental Borrowing Rate
        """
        # Base rate (CBN monetary policy rate)
        base_rate = self.nigerian_base_rates['cbn_rate']
        
        # Credit spread based on rating
        credit_spread = self.credit_spreads[credit_rating]
        
        # Asset class adjustment
        asset_adjustment = self.asset_class_adjustments[asset_class]
        
        # Term adjustment (longer terms = higher rates)
        term_years = lease_term_months / 12
        if term_years <= 1:
            term_adjustment = 0
        elif term_years <= 3:
            term_adjustment = 0.5
        elif term_years <= 5:
            term_adjustment = 1.0
        else:
            term_adjustment = 1.5
        
        # Country risk premium for Nigeria
        country_risk = self.nigerian_base_rates['risk_premium']
        
        # Calculate final IBR
        ibr = base_rate + credit_spread + asset_adjustment + term_adjustment + country_risk
        
        # Ensure IBR is reasonable (between 10% and 35% for Nigerian market)
        ibr = max(10.0, min(35.0, ibr))
        
        return round(ibr, 2)
    
    def _calculate_effective_term(self, base_term: int, extension_options: List[Dict[str, Any]]) -> int:
        """Calculate effective lease term considering extension options"""
        effective_term = base_term
        
        for option in extension_options:
            duration = option.get('duration', 0)
            probability = option.get('probability', 0)
            
            # Include extension if probability > 70%
            if probability > 0.7:
                effective_term += duration
        
        return effective_term
    
    def _calculate_extension_probability(self, extension_options: List[Dict[str, Any]]) -> float:
        """Calculate weighted average extension probability"""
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
    
    def calculate_monthly_depreciation(self, rou_asset: float, lease_term: int) -> float:
        """Calculate monthly straight-line depreciation of ROU asset"""
        return rou_asset / lease_term
    
    def calculate_interest_expense(self, lease_liability: float, ibr: float) -> float:
        """Calculate monthly interest expense on lease liability"""
        monthly_rate = ibr / 12 / 100
        return lease_liability * monthly_rate