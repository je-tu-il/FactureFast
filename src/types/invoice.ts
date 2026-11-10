export type OperationCategory = 'LB' | 'PS' | 'LBPS'; // Livraison de Biens, Prestation de Services, Mixte

export type InvoiceStatus = 
  | 'BROUILLON'
  | 'DEPOSEE'          // Émise et transmise vers la PDP
  | 'MISE_A_DISPOSITION' 
  | 'PRISE_EN_CHARGE'
  | 'APPROUVEE'        // Validée par le client
  | 'REFUSEE'          // Litige ou refus par le client
  | 'ENCAISSEE';       // Payée, déclencheur de l'e-reporting d'encaissement

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPriceHT: number;
  vatRate: number; // 20, 10, 5.5, 2.1, 0
  category: 'LB' | 'PS';
}

export interface CompanyProfile {
  name: string;
  siren: string;
  siret: string;
  vatNumber: string;
  legalForm: string;
  capital: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  email: string;
  phone: string;
  iban: string;
  bic: string;
  rcsNumber: string;
  hasDebitVatOption: boolean; // 4e mention obligatoire : Option paiement taxe d'après les débits
  pdpIdentifier?: string; // Nom de la Plateforme Agréée (ex: "PDP Docaposte / Chorus / Yooz / JeFacture")
  routingCode?: string;
}

export interface ClientProfile {
  id: string;
  name: string;
  siren: string; // 1re nouvelle mention obligatoire
  siret?: string;
  vatNumber?: string;
  address: string;
  postalCode: string;
  city: string;
  country: string;
  email: string;
  isB2B: boolean;
  // 2e nouvelle mention obligatoire : Adresse de livraison distincte
  hasDifferentDeliveryAddress: boolean;
  deliveryAddress?: string;
  deliveryPostalCode?: string;
  deliveryCity?: string;
  deliveryCountry?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string; // Numérotation séquentielle continue
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  deliveryOrServiceDate: string; // Date de réalisation / livraison
  status: InvoiceStatus;
  
  // Vendeur & Client
  seller: CompanyProfile;
  buyer: ClientProfile;
  
  // 3e mention obligatoire : Catégorie de l'opération
  operationCategory: OperationCategory;
  
  // 4e mention obligatoire : Mention option débits
  hasDebitVatOption: boolean;
  
  // Lignes
  items: LineItem[];
  
  // Totaux calculés
  totalHT: number;
  vatDetails: { rate: number; baseHT: number; vatAmount: number }[];
  totalVAT: number;
  totalTTC: number;
  
  // Informations de paiement & réglementaires
  paymentTerms: string;
  lateFeeInterestRate: string; // ex: "3 fois le taux d'intérêt légal"
  recoveryIndemnityAmount: number; // 40 € obligatoire B2B
  
  // Cycle de vie & Horodatage
  depositedAt?: string;
  paidAt?: string;
  paymentMethod?: 'VIREMENT' | 'PRELEVEMENT' | 'CB' | 'CHEQUE';
  rejectionReason?: string;
  notes?: string;

  // Métadonnées Factur-X
  facturXProfile: 'MINIMUM' | 'BASIC' | 'EN16931';
  xmlContent?: string;
}

export interface ReceivedInvoice {
  id: string;
  invoiceNumber: string;
  supplierName: string;
  supplierSiren: string;
  issueDate: string;
  dueDate: string;
  totalHT: number;
  totalVAT: number;
  totalTTC: number;
  operationCategory: OperationCategory;
  status: InvoiceStatus;
  receivedAt: string;
  paidAt?: string;
  complianceScore: number; // 0 - 100%
  complianceIssues: string[];
  rawXml?: string;
  fileName?: string;
}

export interface EReportingTransaction {
  id: string;
  date: string;
  type: 'B2C_DAILY_SALES' | 'B2B_INTRACOMM' | 'B2B_EXPORT' | 'PAYMENT_RECEIPT';
  description: string;
  totalHT: number;
  vatAmount: number;
  vatRate: number;
  totalTTC: number;
  currency: string;
  paymentDate?: string;
  clientCountry?: string;
  status: 'A_TRANSMETTRE' | 'TRANSMIS' | 'VALIDE';
}
