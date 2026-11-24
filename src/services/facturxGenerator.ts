import type { Invoice } from '../types/invoice';

/**
 * Générateur de fichier XML Factur-X conforme à la norme européenne EN 16931 / UN/CEFACT CII
 * Utilisé pour la facturation électronique obligatoire en France (socle minimal).
 */
export function generateFacturXXml(invoice: Invoice): string {
  const formatDate102 = (dateStr: string) => {
    // Format YYYYMMDD attendu par le standard CII
    return escapeXml(dateStr.replace(/-/g, ''));
  };

  const sellerSirenClean = invoice.seller.siren.replace(/\s+/g, '');
  const buyerSirenClean = invoice.buyer.siren.replace(/\s+/g, '');

  // Lignes d'articles XML
  const lineItemsXml = invoice.items
    .map((item, index) => {
      const lineTotalHT = (item.quantity * item.unitPriceHT).toFixed(2);
      return `
    <ram:IncludedSupplyChainTradeLineItem>
      <ram:AssociatedDocumentLineDocument>
        <ram:LineID>${index + 1}</ram:LineID>
      </ram:AssociatedDocumentLineDocument>
      <ram:SpecifiedTradeProduct>
        <ram:Name>${escapeXml(item.description)}</ram:Name>
        <ram:Description>Catégorie : ${item.category === 'LB' ? 'Livraison de biens' : 'Prestation de services'}</ram:Description>
      </ram:SpecifiedTradeProduct>
      <ram:SpecifiedLineTradeAgreement>
        <ram:GrossPriceProductTradePrice>
          <ram:ChargeAmount>${item.unitPriceHT.toFixed(2)}</ram:ChargeAmount>
        </ram:GrossPriceProductTradePrice>
        <ram:NetPriceProductTradePrice>
          <ram:ChargeAmount>${item.unitPriceHT.toFixed(2)}</ram:ChargeAmount>
        </ram:NetPriceProductTradePrice>
      </ram:SpecifiedLineTradeAgreement>
      <ram:SpecifiedLineTradeDelivery>
        <ram:BilledQuantity unitCode="C62">${item.quantity}</ram:BilledQuantity>
      </ram:SpecifiedLineTradeDelivery>
      <ram:SpecifiedLineTradeSettlement>
        <ram:ApplicableTradeTax>
          <ram:TypeCode>VAT</ram:TypeCode>
          <ram:CategoryCode>S</ram:CategoryCode>
          <ram:RateApplicablePercent>${item.vatRate.toFixed(2)}</ram:RateApplicablePercent>
        </ram:ApplicableTradeTax>
        <ram:SpecifiedTradeSettlementLineMonetarySummation>
          <ram:LineTotalAmount>${lineTotalHT}</ram:LineTotalAmount>
        </ram:SpecifiedTradeSettlementLineMonetarySummation>
      </ram:SpecifiedLineTradeSettlement>
    </ram:IncludedSupplyChainTradeLineItem>`;
    })
    .join('');

  // Ventilation TVA XML
  const vatBreakdownXml = invoice.vatDetails
    .map((detail) => `
      <ram:ApplicableTradeTax>
        <ram:CalculatedAmount>${detail.vatAmount.toFixed(2)}</ram:CalculatedAmount>
        <ram:TypeCode>VAT</ram:TypeCode>
        <ram:BasisAmount>${detail.baseHT.toFixed(2)}</ram:BasisAmount>
        <ram:CategoryCode>S</ram:CategoryCode>
        <ram:RateApplicablePercent>${detail.rate.toFixed(2)}</ram:RateApplicablePercent>
      </ram:ApplicableTradeTax>`)
    .join('');

  // Adresse de livraison spécifique (2e mention obligatoire 2026 si différente)
  const deliveryAddressXml = invoice.buyer.hasDifferentDeliveryAddress && invoice.buyer.deliveryAddress ? `
      <ram:ShipToTradeParty>
        <ram:PostalTradeAddress>
          <ram:PostcodeCode>${escapeXml(invoice.buyer.deliveryPostalCode || '')}</ram:PostcodeCode>
          <ram:LineOne>${escapeXml(invoice.buyer.deliveryAddress || '')}</ram:LineOne>
          <ram:CityName>${escapeXml(invoice.buyer.deliveryCity || '')}</ram:CityName>
          <ram:CountryID>${escapeXml(invoice.buyer.deliveryCountry || 'FR')}</ram:CountryID>
        </ram:PostalTradeAddress>
      </ram:ShipToTradeParty>` : '';

  // Notes légales obligatoires
  const notesXml = `
    <ram:IncludedNote>
      <ram:Content>Catégorie d'opération : ${getCategoryLabel(invoice.operationCategory)}</ram:Content>
      <ram:SubjectCode>REG</ram:SubjectCode>
    </ram:IncludedNote>
    ${invoice.hasDebitVatOption ? `
    <ram:IncludedNote>
      <ram:Content>Option pour le paiement de la taxe d'après les débits</ram:Content>
      <ram:SubjectCode>PMD</ram:SubjectCode>
    </ram:IncludedNote>` : ''}
    <ram:IncludedNote>
      <ram:Content>Pénalités de retard : ${escapeXml(invoice.lateFeeInterestRate)} - Indemnité forfaitaire de compensation pour frais de recouvrement en cas de retard de paiement : ${invoice.recoveryIndemnityAmount} EUR (Art. L. 441-10 C. com.)</ram:Content>
      <ram:SubjectCode>SUR</ram:SubjectCode>
    </ram:IncludedNote>
    ${invoice.notes ? `
    <ram:IncludedNote>
      <ram:Content>${escapeXml(invoice.notes)}</ram:Content>
    </ram:IncludedNote>` : ''}
  `;

  const profileUrn = invoice.facturXProfile === 'EN16931'
    ? 'urn:cen.eu:en16931:2017#compliant#urn:factur-x.eu:1p0:en16931'
    : 'urn:cen.eu:en16931:2017#compliant#urn:factur-x.eu:1p0:basic';

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice 
  xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"
  xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100"
  xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100"
  xmlns:qdt="urn:un:unece:uncefact:data:standard:QualifiedDataType:100">
  
  <rsm:ExchangedDocumentContext>
    <ram:GuidelineSpecifiedDocumentContextParameter>
      <ram:ID>${profileUrn}</ram:ID>
    </ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>

  <rsm:ExchangedDocument>
    <ram:ID>${escapeXml(invoice.invoiceNumber)}</ram:ID>
    <ram:TypeCode>380</ram:TypeCode>
    <ram:IssueDateTime>
      <udt:DateTimeString format="102">${formatDate102(invoice.issueDate)}</udt:DateTimeString>
    </ram:IssueDateTime>
    ${notesXml}
  </rsm:ExchangedDocument>

  <rsm:SupplyChainTradeTransaction>
    ${lineItemsXml}

    <ram:ApplicableHeaderTradeAgreement>
      <!-- Vendeur (Émetteur) -->
      <ram:SellerTradeParty>
        <ram:Name>${escapeXml(invoice.seller.name)}</ram:Name>
        <ram:SpecifiedLegalOrganization>
          <ram:ID schemeID="0002">${escapeXml(sellerSirenClean)}</ram:ID>
        </ram:SpecifiedLegalOrganization>
        <ram:PostalTradeAddress>
          <ram:PostcodeCode>${escapeXml(invoice.seller.postalCode)}</ram:PostcodeCode>
          <ram:LineOne>${escapeXml(invoice.seller.address)}</ram:LineOne>
          <ram:CityName>${escapeXml(invoice.seller.city)}</ram:CityName>
          <ram:CountryID>${escapeXml(invoice.seller.country || 'FR')}</ram:CountryID>
        </ram:PostalTradeAddress>
        <ram:SpecifiedTaxRegistration>
          <ram:ID schemeID="VA">${escapeXml(invoice.seller.vatNumber)}</ram:ID>
        </ram:SpecifiedTaxRegistration>
      </ram:SellerTradeParty>

      <!-- Acheteur (1re mention obligatoire 2026 : SIREN obligatoire) -->
      <ram:BuyerTradeParty>
        <ram:Name>${escapeXml(invoice.buyer.name)}</ram:Name>
        <ram:SpecifiedLegalOrganization>
          <ram:ID schemeID="0002">${escapeXml(buyerSirenClean)}</ram:ID>
        </ram:SpecifiedLegalOrganization>
        <ram:PostalTradeAddress>
          <ram:PostcodeCode>${escapeXml(invoice.buyer.postalCode)}</ram:PostcodeCode>
          <ram:LineOne>${escapeXml(invoice.buyer.address)}</ram:LineOne>
          <ram:CityName>${escapeXml(invoice.buyer.city)}</ram:CityName>
          <ram:CountryID>${escapeXml(invoice.buyer.country || 'FR')}</ram:CountryID>
        </ram:PostalTradeAddress>
        ${invoice.buyer.vatNumber ? `
        <ram:SpecifiedTaxRegistration>
          <ram:ID schemeID="VA">${escapeXml(invoice.buyer.vatNumber)}</ram:ID>
        </ram:SpecifiedTaxRegistration>` : ''}
      </ram:BuyerTradeParty>
    </ram:ApplicableHeaderTradeAgreement>

    <ram:ApplicableHeaderTradeDelivery>
      ${deliveryAddressXml}
      <ram:ActualDeliverySupplyChainEvent>
        <ram:OccurrenceDateTime>
          <udt:DateTimeString format="102">${formatDate102(invoice.deliveryOrServiceDate || invoice.issueDate)}</udt:DateTimeString>
        </ram:OccurrenceDateTime>
      </ram:ActualDeliverySupplyChainEvent>
    </ram:ApplicableHeaderTradeDelivery>

    <ram:ApplicableHeaderTradeSettlement>
      <ram:PaymentReference>${escapeXml(invoice.invoiceNumber)}</ram:PaymentReference>
      <ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode>
      <ram:SpecifiedTradeSettlementPaymentMeans>
        <ram:TypeCode>30</ram:TypeCode>
        <ram:PayeePartyCreditorFinancialAccount>
          <ram:IBANID>${escapeXml(invoice.seller.iban.replace(/\s+/g, ''))}</ram:IBANID>
        </ram:PayeePartyCreditorFinancialAccount>
        <ram:PayeeSpecifiedCreditorFinancialInstitution>
          <ram:BICID>${escapeXml(invoice.seller.bic.replace(/\s+/g, ''))}</ram:BICID>
        </ram:PayeeSpecifiedCreditorFinancialInstitution>
      </ram:SpecifiedTradeSettlementPaymentMeans>
      
      ${vatBreakdownXml}

      <ram:SpecifiedTradePaymentTerms>
        <ram:DueDateDateTime>
          <udt:DateTimeString format="102">${formatDate102(invoice.dueDate)}</udt:DateTimeString>
        </ram:DueDateDateTime>
        <ram:Description>${escapeXml(invoice.paymentTerms)}</ram:Description>
      </ram:SpecifiedTradePaymentTerms>

      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
        <ram:LineTotalAmount>${invoice.totalHT.toFixed(2)}</ram:LineTotalAmount>
        <ram:TaxBasisTotalAmount>${invoice.totalHT.toFixed(2)}</ram:TaxBasisTotalAmount>
        <ram:TaxTotalAmount currencyID="EUR">${invoice.totalVAT.toFixed(2)}</ram:TaxTotalAmount>
        <ram:GrandTotalAmount>${invoice.totalTTC.toFixed(2)}</ram:GrandTotalAmount>
        <ram:DuePayableAmount>${invoice.totalTTC.toFixed(2)}</ram:DuePayableAmount>
      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>`.trim();

  return xml;
}

function escapeXml(unsafe: string): string {
  if (!unsafe) return '';
  // eslint-disable-next-line no-control-regex -- XML 1.0 forbids these code points.
  const forbiddenXmlCharacters = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;
  return unsafe.replace(forbiddenXmlCharacters, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getCategoryLabel(category: string): string {
  switch (category) {
    case 'LB':
      return 'Livraison de biens (LB)';
    case 'PS':
      return 'Prestation de services (PS)';
    case 'LBPS':
      return 'Mixte - Livraison de biens et Prestation de services (LBPS)';
    default:
      return 'Prestation de services (PS)';
  }
}
