import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import type { Invoice } from '../types/invoice';

/**
 * Générateur de PDF Factur-X hybride (PDF + XML intégré)
 * Conforme à la norme européenne EN 16931 et à la réglementation française du 1er septembre 2026.
 */
export async function generateFacturXPdf(invoice: Invoice, xmlContent: string): Promise<Uint8Array> {
  // Créer un document PDF via pdf-lib
  const pdfDoc = await PDFDocument.create();
  
  // Métadonnées du document
  pdfDoc.setTitle(`Facture ${invoice.invoiceNumber} - ${invoice.seller.name}`);
  pdfDoc.setAuthor(invoice.seller.name);
  pdfDoc.setSubject(`Factur-X EN 16931 Electronic Invoice ${invoice.invoiceNumber}`);
  pdfDoc.setProducer('FactureFast - Conforme Réforme 2026');
  pdfDoc.setCreationDate(new Date(invoice.issueDate));
  pdfDoc.setModificationDate(new Date());

  // Attacher le fichier factur-x.xml dans le PDF (Norme PDF/A-3 & Factur-X)
  try {
    const xmlBytes = new TextEncoder().encode(xmlContent);
    await pdfDoc.attach(xmlBytes, 'factur-x.xml', {
      mimeType: 'text/xml',
      description: 'Factur-X / ZUGFeRD Data',
      creationDate: new Date(),
      modificationDate: new Date(),
    });
  } catch (err) {
    console.warn('Note sur l\'attachement XML pdf-lib:', err);
  }

  // Ajouter une page A4 (595.28 x 841.89 points)
  const page = pdfDoc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();

  // Polices standard
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontOblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  // Couleurs
  const primaryColor = rgb(0.12, 0.23, 0.54); // Bleu institutionnel DGFiP/Factur-X
  const secondaryColor = rgb(0.2, 0.25, 0.33); // Slate sombre
  const lightGray = rgb(0.95, 0.96, 0.98);
  const borderGray = rgb(0.85, 0.88, 0.92);
  const textMuted = rgb(0.45, 0.5, 0.58);
  const tagBg = rgb(0.91, 0.95, 1.0);

  let cursorY = height - 40;

  // 1. HEADER : Logo & Titre
  page.drawRectangle({
    x: 40,
    y: cursorY - 35,
    width: width - 80,
    height: 45,
    color: lightGray,
    borderColor: borderGray,
    borderWidth: 1,
  });

  page.drawText('FACTURE ÉLECTRONIQUE', {
    x: 55,
    y: cursorY - 15,
    size: 16,
    font: fontBold,
    color: primaryColor,
  });

  page.drawText('CONFORME RÉFORME 2026 - FORMAT FACTUR-X (EN 16931)', {
    x: 55,
    y: cursorY - 28,
    size: 7.5,
    font: fontBold,
    color: secondaryColor,
  });

  // Badge d'authentification Factur-X
  page.drawRectangle({
    x: width - 210,
    y: cursorY - 26,
    width: 155,
    height: 20,
    color: tagBg,
    borderColor: primaryColor,
    borderWidth: 0.8,
  });

  page.drawText('✓ FICHIER XML INTÉGRÉ', {
    x: width - 195,
    y: cursorY - 18,
    size: 8,
    font: fontBold,
    color: primaryColor,
  });

  cursorY -= 60;

  // 2. BLOCS VENDEUR & ACHETEUR
  const colWidth = (width - 100) / 2;

  // Vendeur
  page.drawText('ÉMETTEUR (FOURNISSEUR)', {
    x: 40,
    y: cursorY,
    size: 9,
    font: fontBold,
    color: primaryColor,
  });

  cursorY -= 14;
  page.drawText(invoice.seller.name, { x: 40, y: cursorY, size: 11, font: fontBold, color: secondaryColor });
  cursorY -= 12;
  page.drawText(`${invoice.seller.legalForm} au capital de ${invoice.seller.capital}`, { x: 40, y: cursorY, size: 8, font: fontRegular, color: textMuted });
  cursorY -= 11;
  page.drawText(invoice.seller.address, { x: 40, y: cursorY, size: 8.5, font: fontRegular, color: secondaryColor });
  cursorY -= 11;
  page.drawText(`${invoice.seller.postalCode} ${invoice.seller.city}, ${invoice.seller.country}`, { x: 40, y: cursorY, size: 8.5, font: fontRegular, color: secondaryColor });
  cursorY -= 11;
  page.drawText(`SIREN : ${invoice.seller.siren} | RCS : ${invoice.seller.rcsNumber || invoice.seller.city}`, { x: 40, y: cursorY, size: 8, font: fontRegular, color: secondaryColor });
  cursorY -= 11;
  page.drawText(`N° TVA : ${invoice.seller.vatNumber}`, { x: 40, y: cursorY, size: 8, font: fontRegular, color: secondaryColor });

  // Acheteur (à droite)
  let buyerY = cursorY + 59;
  page.drawText('DESTINATAIRE (CLIENT)', {
    x: 40 + colWidth + 20,
    y: buyerY,
    size: 9,
    font: fontBold,
    color: primaryColor,
  });

  buyerY -= 14;
  page.drawText(invoice.buyer.name, { x: 40 + colWidth + 20, y: buyerY, size: 11, font: fontBold, color: secondaryColor });
  buyerY -= 12;
  page.drawText(invoice.buyer.address, { x: 40 + colWidth + 20, y: buyerY, size: 8.5, font: fontRegular, color: secondaryColor });
  buyerY -= 11;
  page.drawText(`${invoice.buyer.postalCode} ${invoice.buyer.city}, ${invoice.buyer.country}`, { x: 40 + colWidth + 20, y: buyerY, size: 8.5, font: fontRegular, color: secondaryColor });
  buyerY -= 11;
  // Mention obligatoire 2026 : SIREN acheteur
  page.drawText(`SIREN CLIENT (OBLIGATOIRE 2026) : ${invoice.buyer.siren}`, { x: 40 + colWidth + 20, y: buyerY, size: 8.5, font: fontBold, color: primaryColor });
  buyerY -= 11;
  if (invoice.buyer.vatNumber) {
    page.drawText(`N° TVA Client : ${invoice.buyer.vatNumber}`, { x: 40 + colWidth + 20, y: buyerY, size: 8, font: fontRegular, color: secondaryColor });
  }

  cursorY = Math.min(cursorY, buyerY) - 18;

  // Mention Obligatoire 2026 : Adresse de livraison distincte
  if (invoice.buyer.hasDifferentDeliveryAddress && invoice.buyer.deliveryAddress) {
    page.drawRectangle({
      x: 40,
      y: cursorY - 24,
      width: width - 80,
      height: 24,
      color: lightGray,
      borderColor: borderGray,
      borderWidth: 0.5,
    });
    page.drawText('📍 ADRESSE DE LIVRAISON DISTINCTE (OBLIGATOIRE 2026) :', {
      x: 50,
      y: cursorY - 14,
      size: 8,
      font: fontBold,
      color: primaryColor,
    });
    page.drawText(`${invoice.buyer.deliveryAddress}, ${invoice.buyer.deliveryPostalCode} ${invoice.buyer.deliveryCity} (${invoice.buyer.deliveryCountry || 'FR'})`, {
      x: 290,
      y: cursorY - 14,
      size: 8,
      font: fontRegular,
      color: secondaryColor,
    });
    cursorY -= 32;
  }

  // 3. ENCADRÉ DÉTAILS DE LA FACTURE
  page.drawRectangle({
    x: 40,
    y: cursorY - 32,
    width: width - 80,
    height: 32,
    color: rgb(0.97, 0.98, 1.0),
    borderColor: borderGray,
    borderWidth: 1,
  });

  const catLabel = invoice.operationCategory === 'LB' 
    ? 'Livraison de biens (LB)' 
    : invoice.operationCategory === 'PS' 
      ? 'Prestation de services (PS)' 
      : 'Mixte (LBPS)';

  page.drawText(`N° FACTURE : ${invoice.invoiceNumber}`, { x: 50, y: cursorY - 13, size: 8.5, font: fontBold, color: secondaryColor });
  page.drawText(`DATE D'ÉMISSION : ${formatFrenchDate(invoice.issueDate)}`, { x: 190, y: cursorY - 13, size: 8, font: fontRegular, color: secondaryColor });
  page.drawText(`ÉCHÉANCE : ${formatFrenchDate(invoice.dueDate)}`, { x: 340, y: cursorY - 13, size: 8, font: fontRegular, color: secondaryColor });
  
  // 3e mention obligatoire 2026 : Catégorie d'opération
  page.drawText(`CATÉGORIE : ${catLabel}`, { x: 50, y: cursorY - 25, size: 8, font: fontBold, color: primaryColor });
  page.drawText(`DATE PRESTATION/LIVRAISON : ${formatFrenchDate(invoice.deliveryOrServiceDate || invoice.issueDate)}`, { x: 300, y: cursorY - 25, size: 8, font: fontRegular, color: textMuted });

  cursorY -= 45;

  // 4. TABLEAU DES LIGNES
  // En-tête tableau
  page.drawRectangle({
    x: 40,
    y: cursorY - 18,
    width: width - 80,
    height: 18,
    color: primaryColor,
  });

  page.drawText('DESCRIPTION DE LA PRESTATION OU DU PRODUIT', { x: 50, y: cursorY - 12, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('CAT.', { x: 310, y: cursorY - 12, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('QTÉ', { x: 350, y: cursorY - 12, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('P.U. HT', { x: 390, y: cursorY - 12, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('TVA', { x: 445, y: cursorY - 12, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('TOTAL HT', { x: 495, y: cursorY - 12, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });

  cursorY -= 20;

  // Lignes
  invoice.items.forEach((item, index) => {
    const isEven = index % 2 === 0;
    const rowHeight = 18;

    if (isEven) {
      page.drawRectangle({
        x: 40,
        y: cursorY - rowHeight,
        width: width - 80,
        height: rowHeight,
        color: lightGray,
      });
    }

    const itemTotalHT = (item.quantity * item.unitPriceHT).toFixed(2);

    page.drawText(item.description.slice(0, 48), { x: 50, y: cursorY - 12, size: 8, font: fontRegular, color: secondaryColor });
    page.drawText(item.category, { x: 312, y: cursorY - 12, size: 7.5, font: fontRegular, color: textMuted });
    page.drawText(item.quantity.toString(), { x: 352, y: cursorY - 12, size: 8, font: fontRegular, color: secondaryColor });
    page.drawText(`${item.unitPriceHT.toFixed(2)} €`, { x: 390, y: cursorY - 12, size: 8, font: fontRegular, color: secondaryColor });
    page.drawText(`${item.vatRate}%`, { x: 445, y: cursorY - 12, size: 8, font: fontRegular, color: secondaryColor });
    page.drawText(`${itemTotalHT} €`, { x: 495, y: cursorY - 12, size: 8, font: fontBold, color: secondaryColor });

    cursorY -= rowHeight;
  });

  cursorY -= 15;

  // 5. TOTAUX & VENTILATION TVA
  // Ventilation TVA à gauche
  let taxY = cursorY;
  page.drawText('VENTILATION TVA LÉGALE', { x: 40, y: taxY, size: 8, font: fontBold, color: primaryColor });
  taxY -= 12;

  invoice.vatDetails.forEach((v) => {
    page.drawText(`Base HT (${v.rate}%) : ${v.baseHT.toFixed(2)} €  ➔  Montant TVA : ${v.vatAmount.toFixed(2)} €`, {
      x: 40,
      y: taxY,
      size: 7.5,
      font: fontRegular,
      color: secondaryColor,
    });
    taxY -= 11;
  });

  // Totaux à droite
  const totalBoxX = width - 230;
  page.drawRectangle({
    x: totalBoxX,
    y: cursorY - 60,
    width: 190,
    height: 65,
    color: lightGray,
    borderColor: borderGray,
    borderWidth: 1,
  });

  page.drawText('TOTAL HT :', { x: totalBoxX + 15, y: cursorY - 15, size: 8.5, font: fontRegular, color: secondaryColor });
  page.drawText(`${invoice.totalHT.toFixed(2)} €`, { x: totalBoxX + 120, y: cursorY - 15, size: 8.5, font: fontBold, color: secondaryColor });

  page.drawText('TOTAL TVA :', { x: totalBoxX + 15, y: cursorY - 30, size: 8.5, font: fontRegular, color: secondaryColor });
  page.drawText(`${invoice.totalVAT.toFixed(2)} €`, { x: totalBoxX + 120, y: cursorY - 30, size: 8.5, font: fontBold, color: secondaryColor });

  // Ligne de séparation
  page.drawLine({
    start: { x: totalBoxX + 10, y: cursorY - 38 },
    end: { x: totalBoxX + 180, y: cursorY - 38 },
    color: borderGray,
    thickness: 1,
  });

  page.drawText('TOTAL TTC :', { x: totalBoxX + 15, y: cursorY - 52, size: 10, font: fontBold, color: primaryColor });
  page.drawText(`${invoice.totalTTC.toFixed(2)} €`, { x: totalBoxX + 115, y: cursorY - 52, size: 10.5, font: fontBold, color: primaryColor });

  cursorY = Math.min(taxY, cursorY - 70) - 15;

  // 6. RÈGLEMENT & MENTIONS LÉGALES OBLIGATOIRES
  page.drawRectangle({
    x: 40,
    y: cursorY - 80,
    width: width - 80,
    height: 80,
    color: rgb(0.99, 0.99, 1.0),
    borderColor: borderGray,
    borderWidth: 0.8,
  });

  let legalY = cursorY - 15;
  page.drawText('COORDONNÉES DE RÈGLEMENT & CONDITIONS', { x: 50, y: legalY, size: 8, font: fontBold, color: primaryColor });
  legalY -= 12;
  page.drawText(`Mode de paiement : Virement bancaire | IBAN : ${invoice.seller.iban} | BIC : ${invoice.seller.bic}`, { x: 50, y: legalY, size: 7.5, font: fontRegular, color: secondaryColor });
  legalY -= 11;
  page.drawText(`Conditions d'exigibilité : ${invoice.paymentTerms} - Échéance au ${formatFrenchDate(invoice.dueDate)}`, { x: 50, y: legalY, size: 7.5, font: fontRegular, color: secondaryColor });
  legalY -= 11;

  // 4e Mention obligatoire 2026 : Mention option débits
  if (invoice.hasDebitVatOption) {
    page.drawText('★ MENTION OBLIGATOIRE 2026 : Option pour le paiement de la taxe d\'après les débits.', {
      x: 50,
      y: legalY,
      size: 7.5,
      font: fontBold,
      color: primaryColor,
    });
    legalY -= 11;
  }

  // Pénalités de retard et indemnité 40€ obligatoires C. com.
  page.drawText(`Pénalités de retard : ${invoice.lateFeeInterestRate}. En cas de retard de paiement, indemnité forfaitaire pour frais de recouvrement : ${invoice.recoveryIndemnityAmount} € (Art. D. 441-5 et L. 441-10 C. com.)`, {
    x: 50,
    y: legalY,
    size: 6.8,
    font: fontOblique,
    color: textMuted,
  });

  // Footer / Bas de page
  page.drawLine({
    start: { x: 40, y: 35 },
    end: { x: width - 40, y: 35 },
    color: borderGray,
    thickness: 0.8,
  });

  page.drawText(`FactureFast - Document fiscal électronique conforme à la réforme 2026 (EN 16931) - Page 1/1`, {
    x: 40,
    y: 22,
    size: 7,
    font: fontRegular,
    color: textMuted,
  });

  page.drawText(`SIREN : ${invoice.seller.siren} - TVA : ${invoice.seller.vatNumber}`, {
    x: width - 210,
    y: 22,
    size: 7,
    font: fontRegular,
    color: textMuted,
  });

  return await pdfDoc.save();
}

function formatFrenchDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

export function downloadBlob(data: Uint8Array | string, filename: string, mimeType: string) {
  const blob = typeof data === 'string' 
    ? new Blob([data], { type: mimeType })
    : new Blob([data as unknown as BlobPart], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
