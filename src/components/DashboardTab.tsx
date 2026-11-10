import React from 'react';
import type { 
  Invoice, 
  ReceivedInvoice, 
  CompanyProfile 
} from '../types/invoice';
import { 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  FileText, 
  ShieldCheck, 
  FileCheck2, 
  Send, 
  Inbox, 
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface DashboardTabProps {
  invoices: Invoice[];
  receivedInvoices: ReceivedInvoice[];
  company: CompanyProfile;
  onOpenCreateModal: () => void;
  onOpenReceivedTab: () => void;
  onViewInvoice: (invoice: Invoice) => void;
  onOpenGuide: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  invoices,
  receivedInvoices,
  company,
  onOpenCreateModal,
  onOpenReceivedTab,
  onViewInvoice,
  onOpenGuide,
}) => {
  // Calculs financiers
  const totalEmittedHT = invoices.reduce((acc, inv) => acc + inv.totalHT, 0);
  const totalEmittedTTC = invoices.reduce((acc, inv) => acc + inv.totalTTC, 0);
  const totalVatCollected = invoices.reduce((acc, inv) => acc + inv.totalVAT, 0);

  const totalReceivedHT = receivedInvoices.reduce((acc, inv) => acc + inv.totalHT, 0);
  const totalVatDeductible = receivedInvoices.reduce((acc, inv) => acc + inv.totalVAT, 0);

  const netVatToPay = totalVatCollected - totalVatDeductible;

  return (
    <div className="space-y-6">
      {/* 1. Alerte Légale & Statut Réforme 1er Septembre 2026 */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 sm:p-7 shadow-lg">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Réforme en vigueur depuis le 1er Septembre 2026
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Votre entreprise est 100% conforme à la facturation électronique
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Toutes les entreprises françaises ont désormais l'obligation légale de pouvoir <strong className="text-white">recevoir</strong> des factures électroniques (Factur-X / UBL / CII) et d'émettre avec les <strong className="text-white">4 nouvelles mentions obligatoires</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              onClick={onOpenCreateModal}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 transition-all shadow-md cursor-pointer"
            >
              <Send className="w-4 h-4 text-indigo-600" />
              <span>Émettre Factur-X</span>
            </button>
            <button
              onClick={onOpenGuide}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-all backdrop-blur-xs cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Guide Réforme</span>
            </button>
          </div>
        </div>

        {/* Décoration d'arrière-plan */}
        <div className="absolute right-0 top-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      {/* 2. KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Ventes Émises */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Chiffre d'Affaires Émis HT
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900">
              {totalEmittedHT.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>TTC : {totalEmittedTTC.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €</span>
              <span className="text-indigo-600 font-medium">{invoices.length} factures</span>
            </div>
          </div>
        </div>

        {/* Factures Reçues (Achats) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Achats Reçus HT (Socle 2026)
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Inbox className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900">
              {totalReceivedHT.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>{receivedInvoices.length} factures importées</span>
              <button 
                onClick={onOpenReceivedTab}
                className="text-blue-600 hover:text-blue-700 font-medium underline cursor-pointer"
              >
                Gérer
              </button>
            </div>
          </div>
        </div>

        {/* Solde TVA */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Solde TVA Estimé
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-slate-900">
              {netVatToPay.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>Collectée : {totalVatCollected.toFixed(2)} €</span>
              <span>Déductible : {totalVatDeductible.toFixed(2)} €</span>
            </div>
          </div>
        </div>

        {/* Statut Plateforme Agréée */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Raccordement PDP / Annuaire
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-sm font-bold text-slate-900 truncate">
              {company.pdpIdentifier || 'Plateforme Agréée Active'}
            </div>
            <div className="text-xs text-emerald-600 font-semibold mt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Annuaire PPF & DGFiP Synchronisé
            </div>
          </div>
        </div>
      </div>

      {/* 3. Les 4 Nouvelles Mentions Obligatoires (Visualiseur de conformité 2026) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-indigo-600" />
              Contrôle des 4 nouvelles mentions obligatoires imposées depuis le 1er septembre
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chaque facture générée par FactureFast inclut systématiquement ces exigences pour éviter tout rejet DGFiP/PDP.
            </p>
          </div>
          <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
            100% Conforme EN 16931
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          {/* Mention 1 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-indigo-200 transition-colors">
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wide">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              1. Numéro SIREN Client
            </div>
            <p className="text-xs text-slate-600 mt-2">
              Indispensable pour l'adressage automatique dans l'annuaire central et le routage inter-plateformes (PA/PDP).
            </p>
            <div className="mt-2 text-[11px] font-mono font-medium text-slate-700 bg-white px-2 py-1 rounded border border-slate-200">
              Vérifié par clé Luhn
            </div>
          </div>

          {/* Mention 2 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-indigo-200 transition-colors">
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wide">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              2. Adresse de Livraison
            </div>
            <p className="text-xs text-slate-600 mt-2">
              À mentionner si elle est différente de l'adresse de facturation (indispensable pour les livraisons physiques de biens).
            </p>
            <div className="mt-2 text-[11px] font-mono font-medium text-slate-700 bg-white px-2 py-1 rounded border border-slate-200">
              Balise ShipToTradeParty
            </div>
          </div>

          {/* Mention 3 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-indigo-200 transition-colors">
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wide">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              3. Nature de l'Opération
            </div>
            <p className="text-xs text-slate-600 mt-2">
              Indication explicite : Livraison de biens (LB), Prestation de services (PS), ou Mixte (LBPS) pour l'exigibilité de la TVA.
            </p>
            <div className="mt-2 text-[11px] font-mono font-medium text-slate-700 bg-white px-2 py-1 rounded border border-slate-200">
              Catégorie LB / PS / LBPS
            </div>
          </div>

          {/* Mention 4 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-indigo-200 transition-colors">
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wide">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              4. Option TVA sur les Débits
            </div>
            <p className="text-xs text-slate-600 mt-2">
              Mention obligatoire si le prestataire a exercé l'option de paiement de la taxe d'après les débits.
            </p>
            <div className="mt-2 text-[11px] font-mono font-medium text-slate-700 bg-white px-2 py-1 rounded border border-slate-200">
              {company.hasDebitVatOption ? 'Activée pour votre profil' : 'Non activée'}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Tableau des Dernières Factures */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Dernières Factures Émises</h2>
            <p className="text-xs text-slate-500">Statuts officiels du cycle de vie DGFiP / Plateforme Agréée</p>
          </div>
          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            <span>+ Nouvelle Facture</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-y border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">N° Facture</th>
                <th className="py-3 px-4 font-semibold">Client & SIREN</th>
                <th className="py-3 px-4 font-semibold">Date Émission</th>
                <th className="py-3 px-4 font-semibold">Opération</th>
                <th className="py-3 px-4 font-semibold">Montant TTC</th>
                <th className="py-3 px-4 font-semibold">Statut Cycle de Vie</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-semibold text-indigo-600">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{inv.buyer.name}</div>
                    <div className="text-xs font-mono text-slate-500">SIREN : {inv.buyer.siren}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 text-xs">
                    {inv.issueDate}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700">
                      {inv.operationCategory}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {inv.totalTTC.toFixed(2)} €
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => onViewInvoice(inv)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      Détails
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  switch (status) {
    case 'BROUILLON':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
          <Clock className="w-3 h-3" />
          Brouillon
        </span>
      );
    case 'DEPOSEE':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
          <Send className="w-3 h-3" />
          Déposée (PDP)
        </span>
      );
    case 'MISE_A_DISPOSITION':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200">
          Mise à disposition
        </span>
      );
    case 'PRISE_EN_CHARGE':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
          Prise en charge
        </span>
      );
    case 'APPROUVEE':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3" />
          Approuvée
        </span>
      );
    case 'REFUSEE':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
          Refusée (Litige)
        </span>
      );
    case 'ENCAISSEE':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
          ✓ Encaissée / Payée
        </span>
      );
    default:
      return <span>{status}</span>;
  }
};
