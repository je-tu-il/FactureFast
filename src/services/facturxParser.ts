import type { ReceivedInvoice, OperationCategory } from '../types/invoice';
import { isValidSiren } from './luhnValidator';

/**
 * Analyseur et vérificateur de conformité de facture électronique entrante (Factur-X / CII / UBL)
 * Répond à l'obligation entrée en vigueur au 1er septembre 2026 : réception de factures électroniques.
 */
export function parseFacturXXml(xmlString: string, fileName?: string): ReceivedInvoice {
  const issues: string[] = [];
  let complianceScore = 100;

  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, 'text/xml');

    // Vérifier si c'est du XML valide
    const parserError = xmlDoc.querySelector('parsererror');
    if (parserError) {
      return createErrorInvoice('Fichier XML invalide ou malformé', fileName, [
        'Le fichier ne respecte pas la syntaxe XML requise.',
      ]);
    }

    // Extraction Numéro de facture
    const idNode = xmlDoc.getElementsByTagName('ram:ID')[0] || xmlDoc.getElementsByTagName('ID')[0];
    const invoiceNumber = idNode?.textContent?.trim() || `REC-${Date.now().toString().slice(-6)}`;

    // Dates
    const issueDateNode = xmlDoc.getElementsByTagName('ram:IssueDateTime')[0];
    const issueDateRaw = issueDateNode?.textContent?.trim() || '';
    const issueDate = parseXmlDate(issueDateRaw);

    const dueDateNode = xmlDoc.getElementsByTagName('ram:DueDateDateTime')[0];
    const dueDateRaw = dueDateNode?.textContent?.trim() || '';
    const dueDate = parseXmlDate(dueDateRaw) || issueDate;

    // Fournisseur (Vendeur)
    const sellerParty = xmlDoc.getElementsByTagName('ram:SellerTradeParty')[0];
    const supplierName = sellerParty?.getElementsByTagName('ram:Name')[0]?.textContent?.trim() || 'Fournisseur Inconnu';
    
    // SIREN Fournisseur
    let supplierSiren = '';
    const sellerLegalOrg = sellerParty?.getElementsByTagName('ram:SpecifiedLegalOrganization')[0];
    const sellerOrgId = sellerLegalOrg?.getElementsByTagName('ram:ID')[0]?.textContent?.trim();
    if (sellerOrgId) {
      supplierSiren = sellerOrgId;
    } else {
      issues.push('SIREN Fournisseur non détecté dans les métadonnées structurées');
      complianceScore -= 20;
    }

    // SIREN Client (Obligation 2026 n°1)
    const buyerParty = xmlDoc.getElementsByTagName('ram:BuyerTradeParty')[0];
    const buyerLegalOrg = buyerParty?.getElementsByTagName('ram:SpecifiedLegalOrganization')[0];
    const buyerSiren = buyerLegalOrg?.getElementsByTagName('ram:ID')[0]?.textContent?.trim() || '';

    if (!buyerSiren) {
      issues.push('Mention 2026 manquante : Numéro SIREN de l\'acheteur non spécifié dans le document XML');
      complianceScore -= 30;
    } else {
      const sirenCheck = isValidSiren(buyerSiren);
      if (!sirenCheck.valid) {
        issues.push(`SIREN acheteur non valide : ${sirenCheck.message}`);
        complianceScore -= 15;
      }
    }

    // Catégorie d'opération (Obligation 2026 n°2)
    let operationCategory: OperationCategory = 'PS';
    const allNotes = xmlDoc.getElementsByTagName('ram:IncludedNote');
    let hasCategoryMention = false;

    for (let i = 0; i < allNotes.length; i++) {
      const noteText = allNotes[i].textContent || '';
      if (noteText.includes('Livraison de biens') || noteText.includes('LB')) {
        operationCategory = 'LB';
        hasCategoryMention = true;
      }
      if (noteText.includes('Prestation de services') || noteText.includes('PS')) {
        operationCategory = noteText.includes('Livraison de biens') ? 'LBPS' : 'PS';
        hasCategoryMention = true;
      }
    }

    if (!hasCategoryMention) {
      issues.push('Mention 2026 manquante : Aucune mention explicite de la catégorie d\'opération (LB, PS, LBPS)');
      complianceScore -= 20;
    }

    // Totaux financiers
    const summation = xmlDoc.getElementsByTagName('ram:SpecifiedTradeSettlementHeaderMonetarySummation')[0];
    const lineTotalStr = summation?.getElementsByTagName('ram:LineTotalAmount')[0]?.textContent || '0';
    const taxTotalStr = summation?.getElementsByTagName('ram:TaxTotalAmount')[0]?.textContent || '0';
    const grandTotalStr = summation?.getElementsByTagName('ram:GrandTotalAmount')[0]?.textContent || '0';

    const totalHT = parseFloat(lineTotalStr.replace(',', '.')) || 0;
    const totalVAT = parseFloat(taxTotalStr.replace(',', '.')) || 0;
    const totalTTC = parseFloat(grandTotalStr.replace(',', '.')) || (totalHT + totalVAT);

    if (totalHT <= 0) {
      issues.push('Montant Total HT nul ou manquant');
      complianceScore -= 15;
    }

    // Profil de contexte EN 16931
    const contextParam = xmlDoc.getElementsByTagName('ram:GuidelineSpecifiedDocumentContextParameter')[0];
    const contextId = contextParam?.getElementsByTagName('ram:ID')[0]?.textContent || '';
    if (!contextId.includes('en16931') && !contextId.includes('factur-x')) {
      issues.push('Norme EN 16931 : Profil Factur-X non standardisé');
      complianceScore -= 15;
    }

    complianceScore = Math.max(0, Math.min(100, complianceScore));

    return {
      id: `rec-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      invoiceNumber,
      supplierName,
      supplierSiren: supplierSiren || 'Non renseigné',
      issueDate: issueDate || new Date().toISOString().split('T')[0],
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      totalHT,
      totalVAT,
      totalTTC,
      operationCategory,
      status: 'DEPOSEE',
      receivedAt: new Date().toISOString(),
      complianceScore,
      complianceIssues: issues,
      rawXml: xmlString,
      fileName: fileName || 'factur-x.xml',
    };
  } catch (err) {
    return createErrorInvoice(`Erreur d'analyse XML: ${(err as Error).message}`, fileName, [
      'Impossible de décoder les données du fichier.',
    ]);
  }
}

function parseXmlDate(dateStr: string): string {
  if (!dateStr) return '';
  const cleaned = dateStr.replace(/\D/g, '');
  if (cleaned.length === 8) {
    // YYYYMMDD
    return `${cleaned.slice(0, 4)}-${cleaned.slice(4, 6)}-${cleaned.slice(6, 8)}`;
  }
  if (dateStr.includes('-') && dateStr.length >= 10) {
    return dateStr.slice(0, 10);
  }
  return '';
}

function createErrorInvoice(title: string, fileName?: string, issues: string[] = []): ReceivedInvoice {
  return {
    id: `rec-err-${Date.now()}`,
    invoiceNumber: 'ERREUR-FICHIER',
    supplierName: 'Fichier non conforme',
    supplierSiren: 'Inconnu',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: new Date().toISOString().split('T')[0],
    totalHT: 0,
    totalVAT: 0,
    totalTTC: 0,
    operationCategory: 'PS',
    status: 'REFUSEE',
    receivedAt: new Date().toISOString(),
    complianceScore: 0,
    complianceIssues: [title, ...issues],
    fileName: fileName || 'document-inconnu.xml',
  };
}
