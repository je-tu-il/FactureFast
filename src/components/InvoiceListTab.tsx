import React, { useState } from 'react';
import type { 
  Invoice 
} from '../types/invoice';
import { 
  Search, 
  Plus, 
  Download, 
  Eye, 
  FileCode, 
  Trash2
} from 'lucide-react';
import { StatusBadge } from './DashboardTab';
import { generateFacturXPdf, downloadBlob } from '../services/pdfGenerator';

interface InvoiceListTabProps {
  invoices: Invoice[];
  onOpenCreateModal: () => void;
  onViewInvoice: (invoice: Invoice) => void;
  onDeleteInvoice: (invoiceId: string) => void;
}

export const InvoiceListTab: React.FC<InvoiceListTabProps> = ({
  invoices,
  onOpenCreateModal,
  onViewInvoice,
  onDeleteInvoice,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Filtrage
  const filteredInvoices = invoices.filter((inv) => {
    const matchSearch =
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.buyer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.buyer.siren.includes(searchTerm);

    const matchStatus = statusFilter === 'ALL' || inv.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleDownloadPdf = async (e: React.MouseEvent, inv: Invoice) => {
    e.stopPropagation();
    try {
      const pdfBytes = await generateFacturXPdf(inv, inv.xmlContent || '');
      downloadBlob(pdfBytes, `${inv.invoiceNumber}.pdf`, 'application/pdf');
    } catch (err) {
      console.error(err);
      alert('Erreur lors du téléchargement du PDF.');
    }
  };

  const handleDownloadXml = (e: React.MouseEvent, inv: Invoice) => {
    e.stopPropagation();
    if (!inv.xmlContent) return;
    downloadBlob(inv.xmlContent, `factur-x_${inv.invoiceNumber}.xml`, 'application/xml');
  };

  return (
    <div className="space-y-6">
      {/* En-tête & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Factures Émises (Ventes)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Générez et suivez vos factures électroniques au format Factur-X avec les 4 mentions obligatoires de la réforme 2026.
          </p>
        </div>

        <button
          onClick={onOpenCreateModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-300 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Créer une Facture Conforme</span>
        </button>
      </div>

      {/* Barre de Recherche et Filtres */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher par N°, client, SIREN..."
            className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-indigo-600"
          />
        </div>

        {/* Boutons de Filtre par Statut */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {[
            { id: 'ALL', label: 'Toutes' },
            { id: 'DEPOSEE', label: 'Déposées' },
            { id: 'APPROUVEE', label: 'Approuvées' },
            { id: 'ENCAISSEE', label: 'Encaissées' },
            { id: 'BROUILLON', label: 'Brouillons' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tableau des factures */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">N° Facture</th>
                <th className="py-3 px-4">Client & SIREN</th>
                <th className="py-3 px-4">Date Émission</th>
                <th className="py-3 px-4">Échéance</th>
                <th className="py-3 px-4">Catégorie</th>
                <th className="py-3 px-4 text-right">Total HT</th>
                <th className="py-3 px-4 text-right">Total TTC</th>
                <th className="py-3 px-4">Statut DGFiP</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    Aucune facture trouvée pour ces critères.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => onViewInvoice(inv)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 font-bold text-indigo-600 font-mono">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{inv.buyer.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        SIREN : {inv.buyer.siren}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {inv.issueDate}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {inv.dueDate}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                        {inv.operationCategory}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-700">
                      {inv.totalHT.toFixed(2)} €
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      {inv.totalTTC.toFixed(2)} €
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="py-3 px-4 text-right space-x-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => handleDownloadPdf(e, inv)}
                        title="Télécharger PDF Factur-X"
                        className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDownloadXml(e, inv)}
                        title="Télécharger fichier XML Factur-X"
                        className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        <FileCode className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onViewInvoice(inv)}
                        title="Voir les détails"
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Supprimer la facture ${inv.invoiceNumber} ?`)) {
                            onDeleteInvoice(inv.id);
                          }
                        }}
                        title="Supprimer"
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
