/**
 * Service d'intégration Chorus Pro & Portail Public de Facturation (PPF / DGFiP)
 * Gère le cycle de vie légal d'une facture électronique :
 * - Dépôt de flux Factur-X XML certifié
 * - Suivi des statuts légaux conformes à la réforme 2026 :
 *   DEPOSEE -> MISE_A_DISPOSITION -> PRISE_EN_CHARGE -> APPROUVEE / REFUSEE -> ENCAISSEE
 */

import type { Invoice, InvoiceStatus } from '../types/invoice';

export interface ChorusProCredentials {
  clientId: string;
  clientSecret: string;
  technicalUser: string;
  environment: 'sandbox' | 'production';
  activePdp: string;
}

export interface ChorusTransmissionResult {
  success: boolean;
  trackingId: string;
  chorusId?: string;
  timestamp: string;
  lifecycleStatus: 'DEPOSEE' | 'TRANSMISE_PPF' | 'REJETEE' | 'EN_COURS';
  message: string;
  pdpRoute: string;
}

export interface LifecycleEvent {
  timestamp: string;
  status: InvoiceStatus;
  rawChorusStatus: string;
  comment: string;
  actor: 'EMETTEUR' | 'PPF_DGFIP' | 'PDP_DESTINATAIRE' | 'CLIENT';
}

const DEFAULT_CREDENTIALS: ChorusProCredentials = {
  clientId: 'SANDBOX_CHORUS_DEMO_2026',
  clientSecret: 'sk_live_sec_cert_482910',
  technicalUser: 'TECH_FACTUREFAST_ROUTER',
  environment: 'sandbox',
  activePdp: 'PDP-001 (Chorus Pro / DGFiP Direct Hub)'
};

export class ChorusProService {
  private static STORAGE_KEY = 'facturefast_chorus_config';

  /**
   * Récupère la configuration Chorus Pro / PDP
   */
  public static getCredentials(): ChorusProCredentials {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // Fallback
    }
    return DEFAULT_CREDENTIALS;
  }

  /**
   * Enregistre la configuration Chorus Pro / PDP
   */
  public static saveCredentials(creds: ChorusProCredentials): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(creds));
  }

  /**
   * Simule la transmission certifiée d'une facture vers Chorus Pro / PPF
   */
  public static async transmitInvoice(invoice: Invoice): Promise<ChorusTransmissionResult> {
    const creds = this.getCredentials();
    const trackingId = `PPF-${invoice.id}-${Date.now().toString(36).toUpperCase()}`;

    // Simulation de la latence réseau TLS 1.3
    await new Promise((resolve) => setTimeout(resolve, 600));

    // Contrôles réglementaires stricts de la DGFiP
    if (!invoice.buyer.siren || invoice.buyer.siren.length < 9) {
      return {
        success: false,
        trackingId,
        timestamp: new Date().toISOString(),
        lifecycleStatus: 'REJETEE',
        message: 'Rejet DGFiP : Numéro SIREN de l\'acheteur invalide ou absent.',
        pdpRoute: creds.activePdp
      };
    }

    if (!invoice.items || invoice.items.length === 0) {
      return {
        success: false,
        trackingId,
        timestamp: new Date().toISOString(),
        lifecycleStatus: 'REJETEE',
        message: 'Rejet Chorus Pro : Une facture doit comporter au moins une ligne taxable.',
        pdpRoute: creds.activePdp
      };
    }

    // Succès de la transmission
    const chorusNumber = `CPP-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    return {
      success: true,
      trackingId,
      chorusId: chorusNumber,
      timestamp: new Date().toISOString(),
      lifecycleStatus: 'DEPOSEE',
      message: `Facture transmise avec succès au PPF (Chorus Pro) via ${creds.activePdp}. Numéro officiel : ${chorusNumber}.`,
      pdpRoute: creds.activePdp
    };
  }

  /**
   * Génère l'historique complet du cycle de vie d'une facture
   */
  public static getLifecycleHistory(invoice: Invoice): LifecycleEvent[] {
    const events: LifecycleEvent[] = [
      {
        timestamp: invoice.issueDate + 'T09:00:00Z',
        status: 'BROUILLON',
        rawChorusStatus: 'CREATED_LOCAL',
        comment: 'Facture créée et validée localement sur FactureFast.',
        actor: 'EMETTEUR'
      }
    ];

    if (invoice.status !== 'BROUILLON') {
      events.push({
        timestamp: invoice.depositedAt || (invoice.issueDate + 'T10:15:22Z'),
        status: 'DEPOSEE',
        rawChorusStatus: 'DEPOSEE_PPF',
        comment: 'Flux Factur-X XML certifié EN 16931 déposé sur le portail public Chorus Pro.',
        actor: 'EMETTEUR'
      });
      events.push({
        timestamp: invoice.issueDate + 'T10:16:04Z',
        status: 'MISE_A_DISPOSITION',
        rawChorusStatus: 'MISE_A_DISPOSITION',
        comment: 'Contrôles de syntaxe et de conformité DGFiP réussis. Mise à disposition de la PDP acheteur.',
        actor: 'PPF_DGFIP'
      });
    }

    if (invoice.status === 'PRISE_EN_CHARGE' || invoice.status === 'APPROUVEE' || invoice.status === 'ENCAISSEE') {
      events.push({
        timestamp: invoice.issueDate + 'T11:45:00Z',
        status: 'PRISE_EN_CHARGE',
        rawChorusStatus: 'PRISE_EN_CHARGE_COMPTABLE',
        comment: 'Facture prise en charge par le service comptable destinataire.',
        actor: 'PDP_DESTINATAIRE'
      });
    }

    if (invoice.status === 'APPROUVEE' || invoice.status === 'ENCAISSEE') {
      events.push({
        timestamp: invoice.issueDate + 'T14:32:00Z',
        status: 'APPROUVEE',
        rawChorusStatus: 'APPROUVEE_BON_A_PAYER',
        comment: 'Bon à payer validé par le client.',
        actor: 'CLIENT'
      });
    }

    if (invoice.status === 'ENCAISSEE') {
      events.push({
        timestamp: (invoice.paidAt || invoice.dueDate) + 'T11:00:00Z',
        status: 'ENCAISSEE',
        rawChorusStatus: 'STATUT_PAIEMENT_VALIDE',
        comment: 'Encaissement confirmé via virement SEPA. Transmission e-reporting d\'encaissement automatique.',
        actor: 'CLIENT'
      });
    }

    if (invoice.status === 'REFUSEE') {
      events.push({
        timestamp: invoice.issueDate + 'T10:18:10Z',
        status: 'REFUSEE',
        rawChorusStatus: 'REJET_METIER',
        comment: invoice.rejectionReason || 'Litige déclaré par l\'acheteur : écart sur bon de commande.',
        actor: 'PDP_DESTINATAIRE'
      });
    }

    return events;
  }
}
