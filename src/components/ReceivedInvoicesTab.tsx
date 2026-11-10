import React, { useState } from 'react';
import type { 
  ReceivedInvoice, 
  InvoiceStatus 
} from '../types/invoice';
import { 
  UploadCloud, 
  Inbox, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Check, 
  X
} from 'lucide-react';
import { parseFacturXXml } from '../services/facturxParser';
import { StatusBadge } from './DashboardTab';

interface ReceivedInvoicesTabProps {
  receivedInvoices: ReceivedInvoice[];
  onAddReceivedInvoice: (invoice: ReceivedInvoice) => void;
  onUpdateReceivedStatus: (id: string, status: InvoiceStatus) => void;
}

export const ReceivedInvoicesTab: React.FC<ReceivedInvoicesTabProps> = ({
  receivedInvoices,
  onAddReceivedInvoice,
  onUpdateReceivedStatus,
}) => {
  const [selectedInvoice, setSelectedInvoice] = useState<ReceivedInvoice | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Traitement d'un fichier téléversé
  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        const parsed = parseFacturXXml(content, file.name);
        onAddReceivedInvoice(parsed);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  // Exemple Démo : Fichier Factur-X Reçu Conforme
  const handleLoadDemoValid = () => {
    const demoXml = `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100" xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100">
  <rsm:ExchangedDocumentContext>
    <ram:GuidelineSpecifiedDocumentContextParameter>
      <ram:ID>urn:cen.eu:en16931:2017#compliant#urn:factur-x.eu:1p0:basic</ram:ID>
    </ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>
  <rsm:ExchangedDocument>
    <ram:ID>FACT-FOURN-2026-9921</ram:ID>
    <ram:TypeCode>380</ram:TypeCode>
    <ram:IssueDateTime>
      <udt:DateTimeString format="102">20260905</udt:DateTimeString>
    </ram:IssueDateTime>
    <ram:IncludedNote>
      <ram:Content>Catégorie d'opération : Prestation de services (PS)</ram:Content>
    </ram:IncludedNote>
    <ram:IncludedNote>
      <ram:Content>Option pour le paiement de la taxe d'après les débits</ram:Content>
    </ram:IncludedNote>
  </rsm:ExchangedDocument>
  <rsm:SupplyChainTradeTransaction>
    <ram:ApplicableHeaderTradeAgreement>
      <ram:SellerTradeParty>
        <ram:Name>INFRA-STRUCTURES CLOUD EUROPE SAS</ram:Name>
        <ram:SpecifiedLegalOrganization>
          <ram:ID schemeID="0002">424761419</ram:ID>
        </ram:SpecifiedLegalOrganization>
      </ram:SellerTradeParty>
      <ram:BuyerTradeParty>
        <ram:Name>ATELIER NUMÉRIQUE &amp; DESIGN SAS</ram:Name>
        <ram:SpecifiedLegalOrganization>
          <ram:ID schemeID="0002">834567890</ram:ID>
        </ram:SpecifiedLegalOrganization>
      </ram:BuyerTradeParty>
    </ram:ApplicableHeaderTradeAgreement>
    <ram:ApplicableHeaderTradeSettlement>
      <ram:SpecifiedTradePaymentTerms>
        <ram:DueDateDateTime>
          <udt:DateTimeString format="102">20261005</udt:DateTimeString>
        </ram:DueDateDateTime>
      </ram:SpecifiedTradePaymentTerms>
      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
        <ram:LineTotalAmount>1850.00</ram:LineTotalAmount>
        <ram:TaxTotalAmount>370.00</ram:TaxTotalAmount>
        <ram:GrandTotalAmount>2220.00</ram:GrandTotalAmount>
      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>`;
    const parsed = parseFacturXXml(demoXml, 'facture-cloud-europe-conforme.xml');
    onAddReceivedInvoice(parsed);
  };

  // Exemple Démo : Fichier Non Conforme (manque le SIREN acheteur et la nature)
  const handleLoadDemoInvalid = () => {
    const demoXml = `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100">
  <rsm:ExchangedDocument>
    <ram:ID>OLD-FAC-1002</ram:ID>
  </rsm:ExchangedDocument>
  <rsm:SupplyChainTradeTransaction>
    <ram:ApplicableHeaderTradeAgreement>
      <ram:SellerTradeParty>
        <ram:Name>ANCIEN FOURNISSEUR NON ADAPTÉ</ram:Name>
      </ram:SellerTradeParty>
      <ram:BuyerTradeParty>
        <ram:Name>CLIENT SANS SIREN DÉCLARÉ</ram:Name>
      </ram:BuyerTradeParty>
    </ram:ApplicableHeaderTradeAgreement>
    <ram:ApplicableHeaderTradeSettlement>
      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
        <ram:LineTotalAmount>500.00</ram:LineTotalAmount>
        <ram:TaxTotalAmount>100.00</ram:TaxTotalAmount>
        <ram:GrandTotalAmount>600.00</ram:GrandTotalAmount>
      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>`;
    const parsed = parseFacturXXml(demoXml, 'facture-legacy-non-conforme.xml');
    onAddReceivedInvoice(parsed);
  };

  return (
    <div className="space-y-6">
      {/* 1. Alerte Légale Réception 1er Septembre 2026 */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-indigo-200 rounded-2xl p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-100/80 px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              Obligation légale immédiate (1er Septembre 2026)
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Module de Réception & Audit de Factures Fournisseurs (Factur-X / UBL / CII)
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              Depuis le 1er septembre 2026, toutes les entreprises ont l'obligation d'accepter les factures dématérialisées de leurs fournisseurs. FactureFast analyse automatiquement les fichiers entrants, contrôle la validité du SIREN et audite les 4 nouvelles mentions obligatoires.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={handleLoadDemoValid}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
            >
              + Simuler Réception Conforme
            </button>
            <button
              onClick={handleLoadDemoInvalid}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 cursor-pointer"
            >
              + Tester Fichier Non Conforme
            </button>
          </div>
        </div>
      </div>

      {/* 2. Zone de Glisser-Déposer d'Importation */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all bg-white ${
          isDragging ? 'border-indigo-600 bg-indigo-50/50 scale-[0.99]' : 'border-slate-300 hover:border-slate-400'
        }`}
      >
        <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
          <UploadCloud className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">
          Glissez-déposez une facture reçue (Factur-X XML ou document structuré)
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Support des formats Factur-X (EN 16931), UN/CEFACT CII et Universal Business Language (UBL).
        </p>
        
        <label className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm cursor-pointer">
          <span>Sélectionner un fichier sur votre ordinateur</span>
          <input
            type="file"
            accept=".xml,.pdf"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
            className="hidden"
          />
        </label>
      </div>

      {/* 3. Tableau des Factures Reçues */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Inbox className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Journal des Factures Reçues ({receivedInvoices.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            TVA Déductible totale : <strong className="text-slate-800">{receivedInvoices.reduce((s, i) => s + i.totalVAT, 0).toFixed(2)} €</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">N° Facture</th>
                <th className="py-3 px-4">Fournisseur & SIREN</th>
                <th className="py-3 px-4">Date Réception</th>
                <th className="py-3 px-4">Échéance</th>
                <th className="py-3 px-4 text-right">Montant HT</th>
                <th className="py-3 px-4 text-right">TVA Déductible</th>
                <th className="py-3 px-4 text-right">Total TTC</th>
                <th className="py-3 px-4 text-center">Score Conformité</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Validation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {receivedInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold text-indigo-600 font-mono">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{inv.supplierName}</div>
                    <div className="text-[11px] font-mono text-slate-500">SIREN : {inv.supplierSiren}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {inv.issueDate}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {inv.dueDate}
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-slate-700">
                    {inv.totalHT.toFixed(2)} €
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-emerald-700">
                    {inv.totalVAT.toFixed(2)} €
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900">
                    {inv.totalTTC.toFixed(2)} €
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold cursor-pointer ${
                        inv.complianceScore >= 90
                          ? 'bg-emerald-100 text-emerald-800'
                          : inv.complianceScore >= 60
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {inv.complianceScore === 100 ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                      )}
                      <span>{inv.complianceScore}%</span>
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="py-3 px-4 text-right space-x-1">
                    {inv.status !== 'APPROUVEE' && inv.status !== 'ENCAISSEE' && (
                      <button
                        onClick={() => onUpdateReceivedStatus(inv.id, 'APPROUVEE')}
                        title="Valider et approuver la facture"
                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    {inv.status !== 'REFUSEE' && (
                      <button
                        onClick={() => onUpdateReceivedStatus(inv.id, 'REFUSEE')}
                        title="Rejeter / Déclarer un litige sur cette facture"
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Détail Conformité Facture Reçue */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Rapport de Conformité Réforme 2026
                </h3>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <div className="text-xs text-slate-500">Facture N°</div>
              <div className="text-sm font-bold text-slate-900 font-mono">{selectedInvoice.invoiceNumber}</div>
              <div className="text-xs text-slate-600 mt-1">Fournisseur : {selectedInvoice.supplierName}</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700">Score de conformité légale :</span>
                <span className={`text-sm font-black ${selectedInvoice.complianceScore >= 90 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {selectedInvoice.complianceScore} / 100
                </span>
              </div>

              {selectedInvoice.complianceIssues.length === 0 ? (
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Document parfaitement conforme aux exigences du socle Factur-X et de la réforme 2026.</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-rose-700">Anomalies ou mentions manquantes :</span>
                  {selectedInvoice.complianceIssues.map((issue, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700 bg-rose-50/70 p-2 rounded border border-rose-200">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <span>{issue}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedInvoice(null)}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
