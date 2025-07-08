export const nigerianStates = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", 
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT Abuja", "Gombe", 
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", 
  "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", 
  "Taraba", "Yobe", "Zamfara"
];

export const majorCities = [
  "Lagos", "Abuja", "Kano", "Ibadan", "Port Harcourt", "Benin City", "Kaduna", 
  "Maiduguri", "Zaria", "Aba", "Jos", "Ilorin", "Oyo", "Enugu", "Abeokuta", 
  "Onitsha", "Warri", "Okene", "Calabar", "Uyo", "Katsina", "Ado-Ekiti", 
  "Ikeja", "Ogbomoso", "Akure", "Osogbo", "Owerri", "Sokoto", "Minna", "Yola"
];

export const leaseDocumentTypes = [
  "Commercial Lease Agreement",
  "Deed of Lease", 
  "Deed of Sub-Lease",
  "Certificate of Occupancy",
  "Deed of Assignment",
  "Governor's Consent"
];

export const propertyTypes = [
  "Office Building",
  "Warehouse",
  "Retail Space",
  "Industrial Facility",
  "Mixed Use Development",
  "Commercial Plaza",
  "Shopping Complex",
  "Manufacturing Plant"
];

export const creditRatings = [
  { value: "AAA", label: "AAA (Excellent)" },
  { value: "AA", label: "AA (Very Good)" },
  { value: "A", label: "A (Good)" },
  { value: "BBB", label: "BBB (Investment Grade)" },
  { value: "BB", label: "BB (Below Investment Grade)" },
  { value: "B", label: "B (Speculative)" }
];

export const assetClasses = [
  { value: "office", label: "Office" },
  { value: "warehouse", label: "Warehouse" },
  { value: "retail", label: "Retail" },
  { value: "industrial", label: "Industrial" }
];

export const getCurrentNigerianIBRRange = () => {
  return {
    min: 11.5,
    max: 16.5,
    benchmark: 14.5
  };
};
