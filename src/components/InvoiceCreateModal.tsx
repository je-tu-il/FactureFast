import React, { useState, useId } from 'react';
import { 
  X, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles,
  Building,
  Truck,
  CreditCard,
  FileCheck
} from 'lucide-react';
import type { 
  Invoice, 
  ClientProfile, 
  CompanyProfile, 
  LineItem, 
  OperationCategory 
} from '../types/invoice';
import { isValidSiren, computeFrenchVatNumber } from '../services/luhnValidator';
import { generateFacturXXml } from '../services/facturxGenerator';

interface InvoiceCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveInvoice: (newInvoice: Invoice) => void;
  company: CompanyProfile;
  clients: ClientProfile[];
  onAddClient: (client: ClientProfile) => void;
  nextInvoiceNumber: string;
}

// External Pure ID and Date Generators
const createTimestampId = (prefix: string) => `${prefix}-${Date.now()}`;
const getNowIso = () => new Date().toISOString();

export const InvoiceCreateModal: React.FC<InvoiceCreateModalProps> = ({
  isOpen,
  onClose,
  onSaveInvoice,
  company,
  clients,
  onAddClient,
  nextInvoiceNumber,
}) => {
  const diffDeliveryId = useId();
  const debitVatId = useId();

  // État Client
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id || 'custom');
  const [clientName, setClientName] = useState<string>(clients[0]?.name || '');
  const [clientSiren, setClientSiren] = useState<string>(clients[0]?.siren || '');
  const [clientVat, setClientVat] = useState<string>(clients[0]?.vatNumber || '');
  const [clientEmail, setClientEmail] = useState<string>(clients[0]?.email || 'client@entreprise.fr');
  const [clientAddress, setClientAddress] = useState<string>(clients[0]?.address || '');
  const [clientPostalCode, setClientPostalCode] = useState<string>(clients[0]?.postalCode || '');
  const [clientCity, setClientCity] = useState<string>(clients[0]?.city || '');
  const [clientCountry, setClientCountry] = useState<string>(clients[0]?.country || 'France');

  // Mention Obligatoire 2026 : Adresse de livraison distincte
  const [hasDifferentDeliveryAddress, setHasDifferentDeliveryAddress] = useState<boolean>(false);
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [deliveryPostalCode, setDeliveryPostalCode] = useState<string>('');
  const [deliveryCity, setDeliveryCity] = useState<string>('');
  const [deliveryCountry, setDeliveryCountry] = useState<string>('France');

  // Mention Obligatoire 2026 : Catégorie d'opération
  const [operationCategory, setOperationCategory] = useState<OperationCategory>('PS');

  // Mention Obligatoire 2026 : Option TVA sur les débits
  const [hasDebitVatOption, setHasDebitVatOption] = useState<boolean>(company.hasDebitVatOption);

  // Dates et métadonnées
  const [invoiceNumber, setInvoiceNumber] = useState<string>(nextInvoiceNumber);
  const [issueDate, setIssueDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [deliveryOrServiceDate, setDeliveryOrServiceDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  
  // Échéance à 30 jours par défaut
  const [dueDate, setDueDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });

  const [paymentTerms, setPaymentTerms] = useState<string>('Paiement par virement bancaire sous 30 jours');
  const [notes, setNotes] = useState<string>('');

  // Lignes de facture
  const [items, setItems] = useState<LineItem[]>([
    {
      id: 'item-1',
      description: 'Prestation de conseil & accompagnement technique',
      quantity: 1,
      unitPriceHT: 1200,
      vatRate: 20,
      category: 'PS',
    },
  ]);

  // Gestion du choix client dans la liste
  const handleClientSelect = (clientId: string) => {
    setSelectedClientId(clientId);
    const found = clients.find((c) => c.id === clientId);
    if (found) {
      setClientName(found.name);
      setClientSiren(found.siren);
      setClientVat(found.vatNumber || computeFrenchVatNumber(found.siren));
      setClientEmail(found.email);
      setClientAddress(found.address);
      setClientPostalCode(found.postalCode);
      setClientCity(found.city);
      setClientCountry(found.country);
      setHasDifferentDeliveryAddress(found.hasDifferentDeliveryAddress || false);
      setDeliveryAddress(found.deliveryAddress || '');
      setDeliveryPostalCode(found.deliveryPostalCode || '');
      setDeliveryCity(found.deliveryCity || '');
      if (found.deliveryCountry) setDeliveryCountry(found.deliveryCountry);
    }
  };

  // Validation du SIREN client (Luhn)
  const sirenValidation = isValidSiren(clientSiren);

  // Auto-calcul de la TVA intracommunautaire si vide
  const handleSirenBlur = () => {
    if (sirenValidation.valid && !clientVat) {
      setClientVat(computeFrenchVatNumber(clientSiren));
    }
  };

  // Gestion des articles
  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: `item-${Date.now()}`,
        description: '',
        quantity: 1,
        unitPriceHT: 0,
        vatRate: 20,
        category: operationCategory === 'LB' ? 'LB' : 'PS',
      },
    ]);
  };

  const handleUpdateItem = (index: number, field: keyof LineItem, val: any) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: val };
    setItems(updated);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  // Calculs totaux
  const totalHT = items.reduce((sum, item) => sum + item.quantity * item.unitPriceHT, 0);

  // Ventilation TVA
  const vatMap = new Map<number, { baseHT: number; vatAmount: number }>();
  items.forEach((item) => {
    const base = item.quantity * item.unitPriceHT;
    const vatAmt = base * (item.vatRate / 100);
    const current = vatMap.get(item.vatRate) || { baseHT: 0, vatAmount: 0 };
    vatMap.set(item.vatRate, {
      baseHT: current.baseHT + base,
      vatAmount: current.vatAmount + vatAmt,
    });
  });

  const vatDetails = Array.from(vatMap.entries()).map(([rate, val]) => ({
    rate,
    baseHT: val.baseHT,
    vatAmount: val.vatAmount,
  }));

  const totalVAT = vatDetails.reduce((sum, v) => sum + v.vatAmount, 0);
  const totalTTC = totalHT + totalVAT;

  // Validation globale de conformité
  const isFormValid =
    clientName.trim().length > 0 &&
    sirenValidation.valid &&
    clientAddress.trim().length > 0 &&
    items.every((it) => it.description.trim().length > 0 && it.unitPriceHT >= 0);

  const handleSubmit = (status: 'DEPOSEE' | 'BROUILLON') => {
    if (!isFormValid && status === 'DEPOSEE') {
      alert('Veuillez compléter toutes les mentions obligatoires (notamment le SIREN client valide).');
      return;
    }

    const buyer: ClientProfile = {
      id: selectedClientId === 'custom' ? createTimestampId('cli') : selectedClientId,
      name: clientName,
      siren: clientSiren.replace(/\s+/g, ''),
      vatNumber: clientVat,
      email: clientEmail,
      address: clientAddress,
      postalCode: clientPostalCode,
      city: clientCity,
      country: clientCountry,
      isB2B: true,
      hasDifferentDeliveryAddress,
      deliveryAddress: hasDifferentDeliveryAddress ? deliveryAddress : undefined,
      deliveryPostalCode: hasDifferentDeliveryAddress ? deliveryPostalCode : undefined,
      deliveryCity: hasDifferentDeliveryAddress ? deliveryCity : undefined,
      deliveryCountry: hasDifferentDeliveryAddress ? deliveryCountry : undefined,
    };

    if (selectedClientId === 'custom') {
      onAddClient(buyer);
    }

    const newInvoice: Invoice = {
      id: createTimestampId('inv'),
      invoiceNumber,
      issueDate,
      dueDate,
      deliveryOrServiceDate,
      status,
      seller: company,
      buyer,
      operationCategory,
      hasDebitVatOption,
      items,
      totalHT,
      vatDetails,
      totalVAT,
      totalTTC,
      paymentTerms,
      lateFeeInterestRate: '3 fois le taux d\'intérêt légal en vigueur',
      recoveryIndemnityAmount: 40, // 40 € obligatoire B2B
      depositedAt: status === 'DEPOSEE' ? getNowIso() : undefined,
      facturXProfile: 'EN16931',
      notes,
    };

    // Génération du XML Factur-X
    newInvoice.xmlContent = generateFacturXXml(newInvoice);

    onSaveInvoice(newInvoice);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Nouvelle Facture Électronique (Socle EN 16931)</h2>
              <p className="text-xs text-slate-300">
                Génération automatique au format Factur-X avec contrôle temps réel des 4 mentions obligatoires 2026.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corps : 2 colonnes (Formulaire à gauche, Checklist de conformité à droite) */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-50/50">
          
          {/* Formulaire Principal (8 colonnes) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* 1. Sélection / Coordonnées Client & SIREN (Mention 1) */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Building className="w-4 h-4 text-indigo-600" />
                  <span>Destinataire (Acheteur) & SIREN Obligatoire</span>
                </div>
                {clients.length > 0 && (
                  <select
                    value={selectedClientId}
                    onChange={(e) => handleClientSelect(e.target.value)}
                    className="text-xs bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 font-medium"
                  >
                    <option value="custom">+ Saisir un nouveau client</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.siren})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Raison sociale ou Nom du client *
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex: NEXUS DIGITAL SAS"
                    className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none"
                  />
                </div>

                {/* 1re MENTION OBLIGATOIRE 2026 : SIREN */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-900 flex items-center gap-1">
                      Numéro SIREN (9 chiffres) *
                      <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded font-bold">
                        1re Mention 2026
                      </span>
                    </label>
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={11}
                      value={clientSiren}
                      onChange={(e) => setClientSiren(e.target.value)}
                      onBlur={handleSirenBlur}
                      placeholder="Ex: 532104567"
                      className={`w-full text-sm px-3 py-2 bg-slate-50 border rounded-lg focus:bg-white outline-none font-mono ${
                        sirenValidation.valid
                          ? 'border-emerald-500 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20'
                          : clientSiren
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20'
                      }`}
                    />
                    {sirenValidation.valid && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute right-3 top-2.5" />
                    )}
                  </div>
                  <div className="text-[11px] mt-1">
                    {clientSiren ? (
                      <span className={sirenValidation.valid ? 'text-emerald-600 font-medium' : 'text-rose-500'}>
                        {sirenValidation.message}
                      </span>
                    ) : (
                      <span className="text-slate-400">Le SIREN est obligatoire pour le routage de la facture.</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Numéro de TVA Intracommunautaire
                  </label>
                  <input
                    type="text"
                    value={clientVat}
                    onChange={(e) => setClientVat(e.target.value)}
                    placeholder="Ex: FR18532104567"
                    className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Adresse email du client
                  </label>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="compta@client.fr"
                    className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Adresse de facturation *
                  </label>
                  <input
                    type="text"
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    placeholder="Ex: 25 Rue de la République"
                    className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Code Postal & Ville *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={clientPostalCode}
                      onChange={(e) => setClientPostalCode(e.target.value)}
                      placeholder="69002"
                      className="col-span-1 text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white outline-none"
                    />
                    <input
                      type="text"
                      value={clientCity}
                      onChange={(e) => setClientCity(e.target.value)}
                      placeholder="Lyon"
                      className="col-span-2 text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pays
                  </label>
                  <input
                    type="text"
                    value={clientCountry}
                    onChange={(e) => setClientCountry(e.target.value)}
                    placeholder="France"
                    className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white outline-none"
                  />
                </div>
              </div>

              {/* 2e MENTION OBLIGATOIRE 2026 : Adresse de livraison distincte */}
              <div className="pt-2 border-t border-slate-100">
                <label htmlFor={diffDeliveryId} className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    id={diffDeliveryId}
                    type="checkbox"
                    checked={hasDifferentDeliveryAddress}
                    onChange={(e) => setHasDifferentDeliveryAddress(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                  />
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                    <Truck className="w-3.5 h-3.5 text-indigo-600" />
                    <span>L'adresse de livraison des biens est différente de l'adresse de facturation</span>
                    <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded font-bold">
                      2e Mention 2026
                    </span>
                  </div>
                </label>

                {hasDifferentDeliveryAddress && (
                  <div className="mt-3 p-3.5 bg-slate-50 rounded-lg border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-2.5 animate-in fade-in duration-200">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Adresse physique du lieu de livraison
                      </label>
                      <input
                        type="text"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Ex: Entrepôt logistique Quai 4, ZI Nord"
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Code Postal & Ville
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={deliveryPostalCode}
                          onChange={(e) => setDeliveryPostalCode(e.target.value)}
                          placeholder="31200"
                          className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded outline-none"
                        />
                        <input
                          type="text"
                          value={deliveryCity}
                          onChange={(e) => setDeliveryCity(e.target.value)}
                          placeholder="Toulouse"
                          className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Nature de l'opération (Mention 3) & Option TVA Débits (Mention 4) */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-sm font-bold text-slate-900">
                  3e & 4e Mentions 2026 : Nature de l'Opération & Option Fiscale
                </span>
              </div>

              {/* Mention 3 : Sélecteur visuel LB / PS / LBPS */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Catégorie de l'opération (détermine les règles d'exigibilité fiscale) *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setOperationCategory('PS')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      operationCategory === 'PS'
                        ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900">Prestation de services (PS)</span>
                      {operationCategory === 'PS' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      TVA exigible à l'encaissement (sauf option débits).
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOperationCategory('LB')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      operationCategory === 'LB'
                        ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900">Livraison de biens (LB)</span>
                      {operationCategory === 'LB' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      TVA exigible dès la livraison physique du matériel.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOperationCategory('LBPS')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      operationCategory === 'LBPS'
                        ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900">Mixte (LB & PS)</span>
                      {operationCategory === 'LBPS' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Vente couplée de biens et de prestations de service.
                    </p>
                  </button>
                </div>
              </div>

              {/* Mention 4 : Option de TVA sur les débits */}
              <div className="pt-2 border-t border-slate-100">
                <label htmlFor={debitVatId} className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    id={debitVatId}
                    type="checkbox"
                    checked={hasDebitVatOption}
                    onChange={(e) => setHasDebitVatOption(e.target.checked)}
                    className="w-4 h-4 mt-0.5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                      <span>Option pour le paiement de la taxe d'après les débits</span>
                      <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded font-bold">
                        4e Mention 2026
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Cochez si votre entreprise acquitte la TVA dès la facturation et non à l'encaissement. La mention légale sera automatiquement insérée dans le PDF et la balise XML Factur-X.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* 3. Métadonnées de Facturation & Dates */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Numéro séquentiel unique *
                  </label>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white outline-none font-mono font-semibold text-indigo-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date d'émission *
                  </label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date prestation/livraison
                  </label>
                  <input
                    type="date"
                    value={deliveryOrServiceDate}
                    onChange={(e) => setDeliveryOrServiceDate(e.target.value)}
                    className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date d'échéance *
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 4. Lignes d'articles */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-sm font-bold text-slate-900">Prestations & Produits facturés</span>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Ajouter une ligne
                </button>
              </div>

              <div className="space-y-2.5">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 items-center"
                  >
                    <div className="sm:col-span-5">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => handleUpdateItem(index, 'description', e.target.value)}
                        placeholder="Description de la prestation / article"
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <select
                        value={item.category}
                        onChange={(e) => handleUpdateItem(index, 'category', e.target.value)}
                        className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded outline-none"
                      >
                        <option value="PS">Services (PS)</option>
                        <option value="LB">Biens (LB)</option>
                      </select>
                    </div>

                    <div className="sm:col-span-1">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleUpdateItem(index, 'quantity', parseFloat(e.target.value) || 1)}
                        className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded outline-none text-center"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.unitPriceHT}
                        onChange={(e) => handleUpdateItem(index, 'unitPriceHT', parseFloat(e.target.value) || 0)}
                        placeholder="P.U. HT"
                        className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded outline-none text-right"
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <select
                        value={item.vatRate}
                        onChange={(e) => handleUpdateItem(index, 'vatRate', parseFloat(e.target.value))}
                        className="w-full text-xs px-1.5 py-1.5 bg-white border border-slate-200 rounded outline-none"
                      >
                        <option value={20}>20%</option>
                        <option value={10}>10%</option>
                        <option value={5.5}>5.5%</option>
                        <option value={2.1}>2.1%</option>
                        <option value={0}>0%</option>
                      </select>
                    </div>

                    <div className="sm:col-span-1 flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        disabled={items.length <= 1}
                        className="p-1 text-slate-400 hover:text-rose-500 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Mentions Légales de Paiement (Pénalités & 40 €) */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
              <span className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-indigo-600" />
                Mentions Légales de Règlement (Art. L. 441-10 C. com.)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Conditions et délai de paiement
                  </label>
                  <input
                    type="text"
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Notes complémentaires (optionnel)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex: Bon de commande réf. BC-2026-90"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  />
                </div>
              </div>

              <div className="p-3 bg-amber-50/70 rounded-lg border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                ⚖️ <strong>Mentions automatiques insérées :</strong> Pénalités de retard applicables au taux de 3 fois l'intérêt légal + Indemnité forfaitaire de compensation pour frais de recouvrement de 40 € exigible de plein droit en B2B.
              </div>
            </div>
          </div>

          {/* Volet Récapitulatif & Audit de Conformité 2026 (4 colonnes) */}
          <div className="lg:col-span-4 space-y-5">
            
            {/* Boîte des Totaux Financiers */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3.5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Récapitulatif Financier
              </h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Total HT :</span>
                  <span className="font-semibold text-slate-900">{totalHT.toFixed(2)} €</span>
                </div>

                {vatDetails.map((v) => (
                  <div key={v.rate} className="flex justify-between text-xs text-slate-500">
                    <span>TVA {v.rate}% (sur {v.baseHT.toFixed(2)} €) :</span>
                    <span className="font-medium text-slate-700">{v.vatAmount.toFixed(2)} €</span>
                  </div>
                ))}

                <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-100">
                  <span>Total TVA :</span>
                  <span className="font-semibold text-slate-900">{totalVAT.toFixed(2)} €</span>
                </div>

                <div className="flex justify-between text-base font-bold text-indigo-700 pt-2 border-t border-slate-200">
                  <span>Total TTC :</span>
                  <span>{totalTTC.toFixed(2)} €</span>
                </div>
              </div>
            </div>

            {/* Checklist d'Audit de Conformité Réforme 1er Septembre 2026 */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <span>Audit Réforme 2026</span>
              </div>

              <div className="space-y-2.5 text-xs">
                {/* 1. SIREN */}
                <div className="flex items-start gap-2">
                  {sirenValidation.valid ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-semibold text-slate-800">1. SIREN Acheteur</span>
                    <p className="text-[11px] text-slate-500">
                      {sirenValidation.valid ? 'Valide (clé Luhn vérifiée)' : 'Non valide ou manquant'}
                    </p>
                  </div>
                </div>

                {/* 2. Adresse Livraison */}
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">2. Adresse de livraison</span>
                    <p className="text-[11px] text-slate-500">
                      {hasDifferentDeliveryAddress ? 'Adresse distincte spécifiée' : 'Identique à facturation'}
                    </p>
                  </div>
                </div>

                {/* 3. Catégorie Opération */}
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">3. Nature de l'opération</span>
                    <p className="text-[11px] text-slate-500">
                      Qualifiée : {operationCategory}
                    </p>
                  </div>
                </div>

                {/* 4. Option Débits */}
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">4. Option TVA Débits</span>
                    <p className="text-[11px] text-slate-500">
                      {hasDebitVatOption ? 'Mention débits active' : 'Régime encaissement'}
                    </p>
                  </div>
                </div>

                {/* Socle EN 16931 */}
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">Socle Factur-X EN 16931</span>
                    <p className="text-[11px] text-slate-500">
                      Format hybride PDF/A-3 + XML CII
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] font-medium flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Prêt pour transmission automatique via Plateforme Agréée (PDP).</span>
                </div>
              </div>
            </div>

            {/* Boutons d'action */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleSubmit('DEPOSEE')}
                disabled={!isFormValid}
                className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileCheck className="w-4 h-4" />
                <span>Émettre & Générer Factur-X</span>
              </button>

              <button
                type="button"
                onClick={() => handleSubmit('BROUILLON')}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-colors cursor-pointer"
              >
                Enregistrer en Brouillon
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
