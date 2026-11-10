import React, { useState } from 'react';
import type { 
  EReportingTransaction 
} from '../types/invoice';
import { 
  TrendingUp, 
  Send, 
  Download, 
  Plus, 
  CheckCircle2, 
  Clock, 
  FileSpreadsheet
} from 'lucide-react';
import { downloadBlob } from '../services/pdfGenerator';

interface EReportingTabProps {
  transactions: EReportingTransaction[];
  onAddTransaction: (trans: EReportingTransaction) => void;
  onTransmitAll: () => void;
}

export const EReportingTab: React.FC<EReportingTabProps> = ({
  transactions,
  onAddTransaction,
  onTransmitAll,
}) => {
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [desc, setDesc] = useState<string>('');
  const [type, setType] = useState<EReportingTransaction['type']>('B2C_DAILY_SALES');
  const [totalHT, setTotalHT] = useState<number>(500);
  const [vatRate, setVatRate] = useState<number>(20);

  const totalHTSum = transactions.reduce((s, t) => s + t.totalHT, 0);
  const totalVATSum = transactions.reduce((s, t) => s + t.vatAmount, 0);
  const totalTTCSum = transactions.reduce((s, t) => s + t.totalTTC, 0);

  const handleCreate = () => {
    if (!desc.trim()) return;
    const vatAmount = totalHT * (vatRate / 100);
    const newTx: EReportingTransaction = {
      id: `erep-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      type,
      description: desc,
      totalHT,
      vatRate,
      vatAmount,
      totalTTC: totalHT + vatAmount,
      currency: 'EUR',
      status: 'A_TRANSMETTRE',
    };
    onAddTransaction(newTx);
    setShowAddModal(false);
    setDesc('');
  };

  const handleExportJson = () => {
    const data = JSON.stringify(transactions, null, 2);
    downloadBlob(data, `e-reporting_dgfip_${new Date().toISOString().split('T')[0]}.json`, 'application/json');
  };

  const handleExportCsv = () => {
    const headers = 'ID,Date,Type,Description,TotalHT,TauxTVA,MontantTVA,TotalTTC,Statut\n';
    const rows = transactions
      .map((t) => `${t.id},${t.date},${t.type},"${t.description.replace(/"/g, '""')}",${t.totalHT},${t.vatRate},${t.vatAmount},${t.totalTTC},${t.status}`)
      .join('\n');
    downloadBlob(headers + rows, `e-reporting_dgfip_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
  };

  return (
    <div className="space-y-6">
      {/* 1. Bannière explicative e-Reporting Réforme 2026 */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-300" />
              Complémentaire au e-Invoicing
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white mt-1">
              Module e-Reporting : Déclaration des Flux & Encaissements
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl mt-1 leading-relaxed">
              L'e-reporting concerne les flux hors B2B domestique : ventes à des particuliers (B2C), transactions internationales (UE / Hors-UE), et les données de paiement pour les prestations de services non soumises aux débits.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Nouveau Flux</span>
            </button>

            <button
              onClick={onTransmitAll}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Transmettre à la PDP</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Cartes Synthèse */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Volume Déclaré HT</span>
          <div className="text-xl font-bold text-slate-900 mt-1">
            {totalHTSum.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">TVA Déclarée</span>
          <div className="text-xl font-bold text-slate-900 mt-1">
            {totalVATSum.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500 uppercase">Total TTC e-Reporting</span>
          <div className="text-xl font-bold text-indigo-700 mt-1">
            {totalTTCSum.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
          </div>
        </div>
      </div>

      {/* 3. Tableau des flux */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Lignes e-Reporting Enregistrées ({transactions.length})
          </h3>
          <div className="flex gap-2">
            <button
              onClick={handleExportJson}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Format JSON DGFiP</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Format CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Type de Flux</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-right">Montant HT</th>
                <th className="py-3 px-4 text-right">TVA</th>
                <th className="py-3 px-4 text-right">Total TTC</th>
                <th className="py-3 px-4 text-center">Statut DGFiP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 text-slate-600 font-mono">{tx.date}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      {tx.type === 'B2C_DAILY_SALES' ? 'Vente B2C (Particuliers)' :
                       tx.type === 'B2B_INTRACOMM' ? 'Intracommunautaire UE' :
                       tx.type === 'B2B_EXPORT' ? 'Exportation Hors-UE' : 'Donnée Paiement'}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800">{tx.description}</td>
                  <td className="py-3 px-4 text-right font-medium text-slate-700">{tx.totalHT.toFixed(2)} €</td>
                  <td className="py-3 px-4 text-right font-medium text-slate-700">{tx.vatAmount.toFixed(2)} € ({tx.vatRate}%)</td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900">{tx.totalTTC.toFixed(2)} €</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      tx.status === 'VALIDE' ? 'bg-emerald-100 text-emerald-800' :
                      tx.status === 'TRANSMIS' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {tx.status === 'VALIDE' ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Clock className="w-3 h-3 text-amber-600" />}
                      <span>{tx.status}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Ajout Flux */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Ajouter un flux e-Reporting</h3>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Type de flux</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                >
                  <option value="B2C_DAILY_SALES">Ventes B2C (Particuliers / Caisse)</option>
                  <option value="B2B_INTRACOMM">Vente B2B Intracommunautaire UE</option>
                  <option value="B2B_EXPORT">Vente B2B Exportation Hors-UE</option>
                  <option value="PAYMENT_RECEIPT">Donnée de paiement (Prestation encaissée)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Ex: Récapitulatif journalier caisse"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Montant HT (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={totalHT}
                    onChange={(e) => setTotalHT(parseFloat(e.target.value) || 0)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Taux TVA (%)</label>
                  <select
                    value={vatRate}
                    onChange={(e) => setVatRate(parseFloat(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  >
                    <option value={20}>20%</option>
                    <option value={10}>10%</option>
                    <option value={5.5}>5.5%</option>
                    <option value={2.1}>2.1%</option>
                    <option value={0}>0% (Export/Exonéré)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={handleCreate}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
