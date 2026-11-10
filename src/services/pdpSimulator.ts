import type { Invoice, InvoiceStatus } from '../types/invoice';

export interface TransmissionLog {
  timestamp: string;
  status: InvoiceStatus;
  message: string;
  pdpSender: string;
  pdpReceiver: string;
  dgfipStatus: 'TRANSMIS' | 'VALIDE' | 'EN_ATTENTE';
}

/**
 * Simule la communication avec l'annuaire central (PPF) et le réseau des Plateformes Agréées (PDP / PA)
 */
export function simulatePdpTransmission(invoice: Invoice): TransmissionLog[] {
  const logs: TransmissionLog[] = [];
  const now = new Date();

  // 1. Dépôt sur la PDP émettrice
  logs.push({
    timestamp: new Date(now.getTime() - 60000 * 5).toLocaleTimeString('fr-FR'),
    status: 'DEPOSEE',
    message: `Facture ${invoice.invoiceNumber} reçue par la PDP émettrice [${invoice.seller.pdpIdentifier || 'Docaposte B2B'}]`,
    pdpSender: invoice.seller.pdpIdentifier || 'Docaposte B2B',
    pdpReceiver: 'Interrogation Annuaire PPF...',
    dgfipStatus: 'EN_ATTENTE',
  });

  // 2. Consultation annuaire PPF
  logs.push({
    timestamp: new Date(now.getTime() - 60000 * 4).toLocaleTimeString('fr-FR'),
    status: 'PRISE_EN_CHARGE',
    message: `Résolution annuaire pour SIREN client ${invoice.buyer.siren} : PDP destinataire identifiée [Yooz / JeFacture]`,
    pdpSender: invoice.seller.pdpIdentifier || 'Docaposte B2B',
    pdpReceiver: 'PDP Yooz Network',
    dgfipStatus: 'TRANSMIS',
  });

  // 3. Validation syntaxique EN 16931
  logs.push({
    timestamp: new Date(now.getTime() - 60000 * 2).toLocaleTimeString('fr-FR'),
    status: 'MISE_A_DISPOSITION',
    message: `Validation syntaxique EN 16931 réussie. Transmission des données de facturation (e-invoicing) au concentrateur DGFiP effectuée.`,
    pdpSender: invoice.seller.pdpIdentifier || 'Docaposte B2B',
    pdpReceiver: 'PDP Yooz Network',
    dgfipStatus: 'VALIDE',
  });

  // 4. Mise à disposition
  logs.push({
    timestamp: now.toLocaleTimeString('fr-FR'),
    status: invoice.status === 'APPROUVEE' ? 'APPROUVEE' : 'MISE_A_DISPOSITION',
    message: invoice.status === 'APPROUVEE' 
      ? 'Facture validée et approuvée sans réserve par l\'acheteur.'
      : 'Facture mise à disposition dans l\'espace de réception du destinataire.',
    pdpSender: invoice.seller.pdpIdentifier || 'Docaposte B2B',
    pdpReceiver: 'PDP Yooz Network',
    dgfipStatus: 'VALIDE',
  });

  return logs;
}
