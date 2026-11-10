import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Code, 
  Eye, 
  Send, 
  FileText, 
  ShieldCheck, 
  Copy, 
  Check,
  CreditCard
} from 'lucide-react';
import type { Invoice, InvoiceStatus } from '../types/invoice';
import { generateFacturXPdf, downloadBlob } from '../services/pdfGenerator';
import { simulatePdpTransmission } from '../services/pdpSimulator';
import type { TransmissionLog } from '../services/pdpSimulator';
import { StatusBadge } from './DashboardTab';

interface InvoiceDetailModalProps {
  invoice: Invoice | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (invoiceId: string, newStatus: InvoiceStatus, paymentDate?: string) => void;
}

export const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  invoice,
  isOpen,
  onClose,
  onUpdateStatus,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'preview' | 'xml' | 'pdp'>('preview');
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);

  if (!isOpen || !invoice) return null;

  const logs: TransmissionLog[] = simulatePdpTransmission(invoice);

  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const pdfBytes = await generateFacturXPdf(invoice, invoice.xmlContent || '');
      downloadBlob(pdfBytes, `${invoice.invoiceNumber}.pdf`, 'application/pdf');
    } catch (err) {
      console.error('Erreur génération PDF:', err);
      alert('Erreur lors de la création du PDF.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDownloadXml = () => {
    if (!invoice.xmlContent) return;
    downloadBlob(invoice.xmlContent, `factur-x_${invoice.invoiceNumber}.xml`, 'application/xml');
  };

  const handleCopyXml = () => {
    if (!invoice.xmlContent) return;
    navigator.clipboard.writeText(invoice.xmlContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">{invoice.invoiceNumber}</h2>
                <StatusBadge status={invoice.status} />
              </div>
              <p className="text-xs text-slate-300">
                Client : {invoice.buyer.name} (SIREN : {invoice.buyer.siren})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isGeneratingPdf ? 'Génération...' : 'Télécharger PDF (Factur-X)'}</span>
            </button>

            <button
              onClick={handleDownloadXml}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
            >
              <Code className="w-3.5 h-3.5" />
              <span>XML</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sub-tabs Navigation */}
        <div className="flex items-center gap-2 px-6 py-2.5 bg-slate-100 border-b border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setActiveSubTab('preview')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'preview'
                ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>Aperçu Document & Mentions 2026</span>
          </button>

          <button
            onClick={() => setActiveSubTab('xml')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'xml'
                ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>Données Structurées Factur-X (XML EN 16931)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('pdp')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'pdp'
                ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>Routage PDP & Annuaire PPF</span>
          </button>
        </div>

        {/* Corps des sous-onglets */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          
          {/* 1. Aperçu Document Visuel */}
          {activeSubTab === 'preview' && (
            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-xs border border-slate-200 p-8 space-y-6">
              
              {/* En-tête Facture */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-200 pb-6">
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-slate-900">
                    FACTURE ÉLECTRONIQUE
                  </h1>
                  <p className="text-xs font-semibold text-indigo-600 mt-0.5">
                    Format mixte Factur-X (Norme EN 16931)
                  </p>
                  <div className="mt-3 text-xs text-slate-600 space-y-0.5">
                    <p className="font-bold text-slate-800">{invoice.seller.name}</p>
                    <p>{invoice.seller.address}</p>
                    <p>{invoice.seller.postalCode} {invoice.seller.city}, {invoice.seller.country}</p>
                    <p className="font-mono text-[11px]">SIREN : {invoice.seller.siren} | N° TVA : {invoice.seller.vatNumber}</p>
                  </div>
                </div>

                <div className="text-right sm:max-w-xs space-y-1">
                  <div className="inline-block px-3 py-1 rounded bg-slate-100 font-mono text-sm font-bold text-slate-800">
                    {invoice.invoiceNumber}
                  </div>
                  <p className="text-xs text-slate-500">
                    Émise le : <strong className="text-slate-800">{invoice.issueDate}</strong>
                  </p>
                  <p className="text-xs text-slate-500">
                    Échéance : <strong className="text-slate-800">{invoice.dueDate}</strong>
                  </p>
                  <p className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded inline-block">
                    Catégorie : {invoice.operationCategory === 'LB' ? 'Livraison de biens' : invoice.operationCategory === 'PS' ? 'Prestation de services' : 'Mixte'}
                  </p>
                </div>
              </div>

              {/* Blocs Acheteur & Adresse de livraison (2e mention) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">
                    Facturé à (Client)
                  </span>
                  <div className="text-sm font-bold text-slate-900">{invoice.buyer.name}</div>
                  <div className="text-xs text-slate-600">{invoice.buyer.address}</div>
                  <div className="text-xs text-slate-600">{invoice.buyer.postalCode} {invoice.buyer.city}</div>
                  <div className="text-xs font-mono font-bold text-indigo-700 pt-1">
                    SIREN CLIENT (1re Mention 2026) : {invoice.buyer.siren}
                  </div>
                  {invoice.buyer.vatNumber && (
                    <div className="text-xs font-mono text-slate-500">
                      TVA Client : {invoice.buyer.vatNumber}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">
                    Lieu de Livraison (2e Mention 2026)
                  </span>
                  {invoice.buyer.hasDifferentDeliveryAddress && invoice.buyer.deliveryAddress ? (
                    <>
                      <div className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded inline-block mb-1">
                        Adresse de livraison distincte
                      </div>
                      <div className="text-xs text-slate-700">{invoice.buyer.deliveryAddress}</div>
                      <div className="text-xs text-slate-700">{invoice.buyer.deliveryPostalCode} {invoice.buyer.deliveryCity}</div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-500 italic pt-2">
                      Adresse de livraison identique à l'adresse de facturation.
                    </div>
                  )}
                </div>
              </div>

              {/* Tableau des prestations */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-white uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="py-2.5 px-3">Description</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3 text-center">Qté</th>
                      <th className="py-2.5 px-3 text-right">P.U. HT</th>
                      <th className="py-2.5 px-3 text-center">TVA</th>
                      <th className="py-2.5 px-3 text-right">Total HT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoice.items.map((it) => (
                      <tr key={it.id}>
                        <td className="py-2.5 px-3 font-medium text-slate-800">{it.description}</td>
                        <td className="py-2.5 px-3 text-slate-500">{it.category}</td>
                        <td className="py-2.5 px-3 text-center">{it.quantity}</td>
                        <td className="py-2.5 px-3 text-right">{it.unitPriceHT.toFixed(2)} €</td>
                        <td className="py-2.5 px-3 text-center">{it.vatRate}%</td>
                        <td className="py-2.5 px-3 text-right font-bold">{(it.quantity * it.unitPriceHT).toFixed(2)} €</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totaux & Ventilation */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-t border-slate-200 pt-4">
                <div className="space-y-1 text-xs text-slate-600">
                  <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                    Ventilation TVA :
                  </span>
                  {invoice.vatDetails.map((v) => (
                    <div key={v.rate}>
                      Base {v.rate}% : {v.baseHT.toFixed(2)} € ➔ TVA : {v.vatAmount.toFixed(2)} €
                    </div>
                  ))}
                </div>

                <div className="w-full sm:w-64 space-y-1.5 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex justify-between text-slate-600">
                    <span>Total HT :</span>
                    <span className="font-bold text-slate-900">{invoice.totalHT.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Total TVA :</span>
                    <span className="font-bold text-slate-900">{invoice.totalVAT.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-between text-base font-black text-indigo-700 pt-2 border-t border-slate-200">
                    <span>Total TTC :</span>
                    <span>{invoice.totalTTC.toFixed(2)} €</span>
                  </div>
                </div>
              </div>

              {/* Mentions Légales & 4e Mention Débits */}
              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 text-xs text-slate-600 space-y-2">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                  Règlement : {invoice.paymentTerms} | IBAN : {invoice.seller.iban}
                </div>

                {invoice.hasDebitVatOption && (
                  <div className="p-2 rounded bg-indigo-50 border border-indigo-200 text-indigo-900 font-semibold text-[11px]">
                    ★ 4e Mention 2026 : Option pour le paiement de la taxe d'après les débits.
                  </div>
                )}

                <p className="text-[11px] text-slate-500 italic">
                  Pénalités de retard : {invoice.lateFeeInterestRate}. Indemnité forfaitaire de compensation pour frais de recouvrement en cas de retard de paiement : {invoice.recoveryIndemnityAmount} € (Art. D. 441-5 et L. 441-10 C. com.).
                </p>
              </div>
            </div>
          )}

          {/* 2. Données XML Factur-X */}
          {activeSubTab === 'xml' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Fichier XML Factur-X standardisé (EN 16931)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Ce fichier est embarqué nativement au format PDF/A-3 pour un traitement automatisé par les PDP et logiciels comptables.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleCopyXml}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? 'Copié !' : 'Copier XML'}</span>
                  </button>

                  <button
                    onClick={handleDownloadXml}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Télécharger XML</span>
                  </button>
                </div>
              </div>

              <div className="bg-slate-900 text-slate-200 rounded-xl p-4 font-mono text-xs overflow-x-auto max-h-[500px]">
                <pre>{invoice.xmlContent}</pre>
              </div>
            </div>
          )}

          {/* 3. Cycle de Vie & Simulation PDP */}
          {activeSubTab === 'pdp' && (
            <div className="space-y-6 max-w-3xl mx-auto">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-indigo-600" />
                    <span className="text-sm font-bold text-slate-900">
                      Routage de la Facture dans l'Écosystème PDP / Annuaire PPF
                    </span>
                  </div>
                  <span className="text-xs font-mono font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Statut Actuel : {invoice.status}
                  </span>
                </div>

                <div className="space-y-4">
                  {logs.map((log, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1 bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-bold text-slate-800">{log.status}</span>
                          <span className="text-slate-400 font-mono">{log.timestamp}</span>
                        </div>
                        <p className="text-xs text-slate-600">{log.message}</p>
                        <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-500">
                          <span>Émetteur : {log.pdpSender}</span>
                          <span>➔</span>
                          <span>Destinataire : {log.pdpReceiver}</span>
                          <span className="ml-auto font-semibold text-emerald-600">DGFiP : {log.dgfipStatus}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action de mise à jour manuelle de statut */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Simuler un changement d'état du cycle de vie
                </h4>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => onUpdateStatus(invoice.id, 'APPROUVEE')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 cursor-pointer"
                  >
                    ✓ Approuver la facture (Client)
                  </button>

                  <button
                    onClick={() => {
                      const today = new Date().toISOString().split('T')[0];
                      onUpdateStatus(invoice.id, 'ENCAISSEE', today);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 cursor-pointer"
                  >
                    💰 Marquer comme Encaissée (Alimente l'e-reporting)
                  </button>

                  <button
                    onClick={() => onUpdateStatus(invoice.id, 'REFUSEE')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 cursor-pointer"
                  >
                    ✕ Refuser pour litige
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
