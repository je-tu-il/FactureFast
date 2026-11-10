import type { 
  Invoice, 
  ReceivedInvoice, 
  EReportingTransaction, 
  CompanyProfile, 
  ClientProfile 
} from '../types/invoice';
import { generateFacturXXml } from './facturxGenerator';

const STORAGE_KEYS = {
  COMPANY: 'facturefast_company',
  INVOICES: 'facturefast_invoices',
  RECEIVED_INVOICES: 'facturefast_received_invoices',
  CLIENTS: 'facturefast_clients',
  E_REPORTING: 'facturefast_ereporting',
};

export const defaultCompany: CompanyProfile = {
  name: 'ATELIER NUMÉRIQUE & DESIGN SAS',
  siren: '834567890',
  siret: '83456789000012',
  vatNumber: 'FR84834567890',
  legalForm: 'SAS',
  capital: '10 000 €',
  address: '14 Boulevard Voltaire',
  city: 'Paris',
  postalCode: '75011',
  country: 'France',
  email: 'contact@ateliernumerique.fr',
  phone: '01 42 68 00 90',
  iban: 'FR76 3000 4000 0100 2345 6789 012',
  bic: 'BNPAFRPPXXX',
  rcsNumber: 'Paris B 834 567 890',
  hasDebitVatOption: true, // Option TVA sur les débits active
  pdpIdentifier: import.meta.env.VITE_DEFAULT_PDP_NAME || 'Docaposte B2B Connect (Plateforme Agréée PA-0012)',
  routingCode: import.meta.env.VITE_DEFAULT_PDP_ROUTING_CODE || 'PDP-DOCA-834567890',
};

export const defaultClients: ClientProfile[] = [
  {
    id: 'cli-1',
    name: 'NEXUS CONSULTING SERVICES',
    siren: '532104567', // SIREN valide
    siret: '53210456700028',
    vatNumber: 'FR18532104567',
    address: '25 Rue de la République',
    postalCode: '69002',
    city: 'Lyon',
    country: 'France',
    email: 'compta@nexus-consulting.fr',
    isB2B: true,
    hasDifferentDeliveryAddress: false,
  },
  {
    id: 'cli-2',
    name: 'LOGISTIQUE & TRANSPORTS RHÔNE',
    siren: '421890345', // SIREN valide
    siret: '42189034500014',
    vatNumber: 'FR77421890345',
    address: '8 Avenue des Entreprises',
    postalCode: '31000',
    city: 'Toulouse',
    country: 'France',
    email: 'factures@logistique-rhone.com',
    isB2B: true,
    hasDifferentDeliveryAddress: true, // Adresse de livraison distincte !
    deliveryAddress: 'Plateforme Logistique Quai 4, ZI Paléficat',
    deliveryPostalCode: '31200',
    deliveryCity: 'Toulouse',
    deliveryCountry: 'France',
  },
  {
    id: 'cli-3',
    name: 'SOLUTIONS BIOMÉDICALES SAS',
    siren: '789123456',
    siret: '78912345600035',
    vatNumber: 'FR35789123456',
    address: '100 Route de Bordeaux',
    postalCode: '33000',
    city: 'Bordeaux',
    country: 'France',
    email: 'direction@solutions-biomedicales.fr',
    isB2B: true,
    hasDifferentDeliveryAddress: false,
  },
];

export const defaultInvoices: Invoice[] = [
  {
    id: 'inv-2026-001',
    invoiceNumber: 'FAC-2026-001',
    issueDate: '2026-09-02',
    dueDate: '2026-10-02',
    deliveryOrServiceDate: '2026-09-01',
    status: 'APPROUVEE',
    seller: defaultCompany,
    buyer: defaultClients[0],
    operationCategory: 'PS', // Prestation de services
    hasDebitVatOption: true,
    items: [
      {
        id: 'it-1',
        description: 'Audit d\'architecture Cloud & Sécurité des données',
        quantity: 1,
        unitPriceHT: 2800,
        vatRate: 20,
        category: 'PS',
      },
      {
        id: 'it-2',
        description: 'Formation équipe technique (4 jours)',
        quantity: 4,
        unitPriceHT: 650,
        vatRate: 20,
        category: 'PS',
      },
    ],
    totalHT: 5400,
    vatDetails: [{ rate: 20, baseHT: 5400, vatAmount: 1080 }],
    totalVAT: 1080,
    totalTTC: 6480,
    paymentTerms: 'Paiement à 30 jours net par virement bancaire',
    lateFeeInterestRate: '3 fois le taux d\'intérêt légal en vigueur',
    recoveryIndemnityAmount: 40,
    depositedAt: '2026-09-02T09:15:00Z',
    paidAt: '2026-09-28T14:30:00Z',
    paymentMethod: 'VIREMENT',
    facturXProfile: 'EN16931',
  },
  {
    id: 'inv-2026-002',
    invoiceNumber: 'FAC-2026-002',
    issueDate: '2026-09-15',
    dueDate: '2026-10-15',
    deliveryOrServiceDate: '2026-09-12',
    status: 'DEPOSEE',
    seller: defaultCompany,
    buyer: defaultClients[1],
    operationCategory: 'LBPS', // Mixte : Matériel + Installation
    hasDebitVatOption: true,
    items: [
      {
        id: 'it-3',
        description: 'Fourniture de 3 serveurs rack 1U ProLiant',
        quantity: 3,
        unitPriceHT: 1250,
        vatRate: 20,
        category: 'LB',
      },
      {
        id: 'it-4',
        description: 'Prestation d\'intégration et déploiement sur site client',
        quantity: 2,
        unitPriceHT: 800,
        vatRate: 20,
        category: 'PS',
      },
    ],
    totalHT: 5350,
    vatDetails: [{ rate: 20, baseHT: 5350, vatAmount: 1070 }],
    totalVAT: 1070,
    totalTTC: 6420,
    paymentTerms: 'Paiement à 30 jours net par virement bancaire',
    lateFeeInterestRate: '3 fois le taux d\'intérêt légal en vigueur',
    recoveryIndemnityAmount: 40,
    depositedAt: '2026-09-15T11:00:00Z',
    paymentMethod: 'VIREMENT',
    facturXProfile: 'EN16931',
    notes: 'Livraison effectuée sur plateforme logistique désignée.',
  },
  {
    id: 'inv-2026-003',
    invoiceNumber: 'FAC-2026-003',
    issueDate: '2026-10-01',
    dueDate: '2026-11-01',
    deliveryOrServiceDate: '2026-10-01',
    status: 'BROUILLON',
    seller: defaultCompany,
    buyer: defaultClients[2],
    operationCategory: 'PS',
    hasDebitVatOption: true,
    items: [
      {
        id: 'it-5',
        description: 'Développement d\'un connecteur d\'API Factur-X personnalisé',
        quantity: 1,
        unitPriceHT: 3500,
        vatRate: 20,
        category: 'PS',
      },
    ],
    totalHT: 3500,
    vatDetails: [{ rate: 20, baseHT: 3500, vatAmount: 700 }],
    totalVAT: 700,
    totalTTC: 4200,
    paymentTerms: 'Paiement à 30 jours net par virement bancaire',
    lateFeeInterestRate: '3 fois le taux d\'intérêt légal en vigueur',
    recoveryIndemnityAmount: 40,
    paymentMethod: 'VIREMENT',
    facturXProfile: 'EN16931',
  },
];

export const defaultReceivedInvoices: ReceivedInvoice[] = [
  {
    id: 'rec-001',
    invoiceNumber: 'SUP-2026-8812',
    supplierName: 'OVH HOSTING & CLOUD SAS',
    supplierSiren: '424761419',
    issueDate: '2026-09-01',
    dueDate: '2026-09-30',
    totalHT: 480.00,
    totalVAT: 96.00,
    totalTTC: 576.00,
    operationCategory: 'PS',
    status: 'ENCAISSEE',
    receivedAt: '2026-09-01T08:00:00Z',
    paidAt: '2026-09-25T10:00:00Z',
    complianceScore: 100,
    complianceIssues: [],
    fileName: 'ovh-cloud-septembre-2026.xml',
  },
  {
    id: 'rec-002',
    invoiceNumber: 'MAT-2026-0419',
    supplierName: 'LDLC PRO INFORMATIQUE',
    supplierSiren: '442295617',
    issueDate: '2026-09-18',
    dueDate: '2026-10-18',
    totalHT: 1250.00,
    totalVAT: 250.00,
    totalTTC: 1500.00,
    operationCategory: 'LB',
    status: 'APPROUVEE',
    receivedAt: '2026-09-18T14:22:00Z',
    complianceScore: 100,
    complianceIssues: [],
    fileName: 'ldlc-pro-factur-x.xml',
  },
  {
    id: 'rec-003',
    invoiceNumber: 'CONS-2026-77',
    supplierName: 'CABINET COMPTABLE EXPERT RHÔNE',
    supplierSiren: '398456123',
    issueDate: '2026-10-05',
    dueDate: '2026-11-05',
    totalHT: 750.00,
    totalVAT: 150.00,
    totalTTC: 900.00,
    operationCategory: 'PS',
    status: 'DEPOSEE',
    receivedAt: '2026-10-05T16:45:00Z',
    complianceScore: 90,
    complianceIssues: ['Option TVA sur les débits non précisée par le prestataire'],
    fileName: 'facture-expert-rhone.xml',
  },
];

export const defaultEReportingTransactions: EReportingTransaction[] = [
  {
    id: 'erep-1',
    date: '2026-09-30',
    type: 'B2C_DAILY_SALES',
    description: 'Récapitulatif Z de caisse - Ventes directes B2C Septembre',
    totalHT: 1850.00,
    vatAmount: 370.00,
    vatRate: 20,
    totalTTC: 2220.00,
    currency: 'EUR',
    status: 'TRANSMIS',
  },
  {
    id: 'erep-2',
    date: '2026-09-28',
    type: 'PAYMENT_RECEIPT',
    description: 'Encaissement Facture FAC-2026-001 (NEXUS CONSULTING) - Prestation de services',
    totalHT: 5400.00,
    vatAmount: 1080.00,
    vatRate: 20,
    totalTTC: 6480.00,
    currency: 'EUR',
    paymentDate: '2026-09-28',
    status: 'VALIDE',
  },
  {
    id: 'erep-3',
    date: '2026-10-05',
    type: 'B2B_INTRACOMM',
    description: 'Prestation conseil - Client situé en Allemagne (DE312984521)',
    totalHT: 3200.00,
    vatAmount: 0.00,
    vatRate: 0,
    totalTTC: 3200.00,
    currency: 'EUR',
    clientCountry: 'DE',
    status: 'A_TRANSMETTRE',
  },
];

export function getCompanyProfile(): CompanyProfile {
  const data = localStorage.getItem(STORAGE_KEYS.COMPANY);
  if (!data) {
    localStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(defaultCompany));
    return defaultCompany;
  }
  return JSON.parse(data);
}

export function saveCompanyProfile(profile: CompanyProfile): void {
  localStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(profile));
}

export function getClients(): ClientProfile[] {
  const data = localStorage.getItem(STORAGE_KEYS.CLIENTS);
  if (!data) {
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(defaultClients));
    return defaultClients;
  }
  return JSON.parse(data);
}

export function saveClients(clients: ClientProfile[]): void {
  localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
}

export function getInvoices(): Invoice[] {
  const data = localStorage.getItem(STORAGE_KEYS.INVOICES);
  if (!data) {
    // Injecter le XML initial dans chaque facture démo
    const withXml = defaultInvoices.map((inv) => ({
      ...inv,
      xmlContent: generateFacturXXml(inv),
    }));
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(withXml));
    return withXml;
  }
  return JSON.parse(data);
}

export function saveInvoices(invoices: Invoice[]): void {
  localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices));
}

export function getReceivedInvoices(): ReceivedInvoice[] {
  const data = localStorage.getItem(STORAGE_KEYS.RECEIVED_INVOICES);
  if (!data) {
    localStorage.setItem(STORAGE_KEYS.RECEIVED_INVOICES, JSON.stringify(defaultReceivedInvoices));
    return defaultReceivedInvoices;
  }
  return JSON.parse(data);
}

export function saveReceivedInvoices(invoices: ReceivedInvoice[]): void {
  localStorage.setItem(STORAGE_KEYS.RECEIVED_INVOICES, JSON.stringify(invoices));
}

export function getEReportingTransactions(): EReportingTransaction[] {
  const data = localStorage.getItem(STORAGE_KEYS.E_REPORTING);
  if (!data) {
    localStorage.setItem(STORAGE_KEYS.E_REPORTING, JSON.stringify(defaultEReportingTransactions));
    return defaultEReportingTransactions;
  }
  return JSON.parse(data);
}

export function saveEReportingTransactions(transactions: EReportingTransaction[]): void {
  localStorage.setItem(STORAGE_KEYS.E_REPORTING, JSON.stringify(transactions));
}
