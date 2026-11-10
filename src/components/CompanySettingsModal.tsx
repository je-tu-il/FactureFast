import React, { useState } from 'react';
import { 
  X, 
  Building2, 
  ShieldCheck, 
  Save, 
  CreditCard 
} from 'lucide-react';
import type { CompanyProfile } from '../types/invoice';
import { isValidSiren, computeFrenchVatNumber } from '../services/luhnValidator';

interface CompanySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  company: CompanyProfile;
  onSaveCompany: (updated: CompanyProfile) => void;
}

export const CompanySettingsModal: React.FC<CompanySettingsModalProps> = ({
  isOpen,
  onClose,
  company,
  onSaveCompany,
}) => {
  const [profile, setProfile] = useState<CompanyProfile>(company);

  if (!isOpen) return null;

  const sirenCheck = isValidSiren(profile.siren);

  const handleSirenChange = (val: string) => {
    const updated = { ...profile, siren: val };
    const check = isValidSiren(val);
    if (check.valid && !profile.vatNumber) {
      updated.vatNumber = computeFrenchVatNumber(val);
    }
    setProfile(updated);
  };

  const handleSave = () => {
    onSaveCompany(profile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold">Profil Entreprise & Paramètres PDP</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          {/* Identité Entreprise */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-1">
              Identité Fiscale & Juridique
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Raison Sociale</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Numéro SIREN (9 chiffres)</label>
                <input
                  type="text"
                  value={profile.siren}
                  onChange={(e) => handleSirenChange(e.target.value)}
                  className={`w-full p-2 bg-slate-50 border rounded-lg outline-none font-mono ${
                    sirenCheck.valid ? 'border-emerald-500' : 'border-rose-400'
                  }`}
                />
                <span className={`text-[10px] mt-0.5 block ${sirenCheck.valid ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {sirenCheck.message}
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">N° TVA Intracommunautaire</label>
                <input
                  type="text"
                  value={profile.vatNumber}
                  onChange={(e) => setProfile({ ...profile, vatNumber: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Forme Juridique & Capital</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={profile.legalForm}
                    onChange={(e) => setProfile({ ...profile, legalForm: e.target.value })}
                    placeholder="SAS, SARL, EI"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  />
                  <input
                    type="text"
                    value={profile.capital}
                    onChange={(e) => setProfile({ ...profile, capital: e.target.value })}
                    placeholder="10 000 €"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Adresse du Siège</label>
                <input
                  type="text"
                  value={profile.address}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Code Postal & Ville</label>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={profile.postalCode}
                    onChange={(e) => setProfile({ ...profile, postalCode: e.target.value })}
                    className="col-span-1 p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  />
                  <input
                    type="text"
                    value={profile.city}
                    onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                    className="col-span-2 p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Numéro RCS / Greffe</label>
                <input
                  type="text"
                  value={profile.rcsNumber}
                  onChange={(e) => setProfile({ ...profile, rcsNumber: e.target.value })}
                  placeholder="Paris B 834 567 890"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                />
              </div>
            </div>
          </div>

          {/* Coordonnées Bancaires */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-1 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-indigo-600" />
              Coordonnées Bancaires (Incluses dans le XML Factur-X)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">IBAN</label>
                <input
                  type="text"
                  value={profile.iban}
                  onChange={(e) => setProfile({ ...profile, iban: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">BIC / SWIFT</label>
                <input
                  type="text"
                  value={profile.bic}
                  onChange={(e) => setProfile({ ...profile, bic: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Option Fiscale & PDP Réforme 2026 */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-1 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              Raccordement Plateforme Agréée (PDP) & Option Débits
            </h3>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <label className="flex items-start gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={profile.hasDebitVatOption}
                  onChange={(e) => setProfile({ ...profile, hasDebitVatOption: e.target.checked })}
                  className="w-4 h-4 mt-0.5 text-indigo-600 rounded border-slate-300"
                />
                <div>
                  <div className="font-bold text-slate-800">
                    Option par défaut pour le paiement de la taxe d'après les débits (4e Mention 2026)
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Insère automatiquement sur chaque facture émise la mention requise par la DGFiP.
                  </p>
                </div>
              </label>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Plateforme Agréée Partenaire (PA / PDP)
                </label>
                <input
                  type="text"
                  value={profile.pdpIdentifier || ''}
                  onChange={(e) => setProfile({ ...profile, pdpIdentifier: e.target.value })}
                  placeholder="Ex: Docaposte B2B Connect (Plateforme Agréée)"
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg outline-none font-medium"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-3 bg-slate-50 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Enregistrer le Profil</span>
          </button>
        </div>
      </div>
    </div>
  );
};
