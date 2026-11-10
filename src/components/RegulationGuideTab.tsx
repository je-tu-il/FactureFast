import React, { useState } from 'react';
import { 
  HelpCircle, 
  Calendar, 
  FileCheck2, 
  ShieldCheck, 
  Building2, 
  CheckCircle2, 
  Layers, 
  ChevronDown
} from 'lucide-react';

export const RegulationGuideTab: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: "Un simple fichier PDF envoyé par email reste-t-il valable ?",
      a: "Non. À compter de l'entrée en vigueur de la réforme pour votre entreprise, un PDF simple envoyé par courriel n'est plus considéré comme une facture électronique légale. La loi impose désormais un format structuré ou mixte (comme Factur-X) transmis via une Plateforme Agréée (PA / PDP)."
    },
    {
      q: "Pourquoi le Portail Public de Facturation (PPF) a-t-il été réorienté le 15 octobre 2024 ?",
      a: "Face à la complexité technique et aux volumes colossaux de données à traiter, l'État a décidé d'abandonner le développement du portail public gratuit d'émission et de réception. Le PPF est recentré sur ses missions régaliennes : l'annuaire central (pour savoir sur quelle PDP router chaque SIREN) et le concentrateur des données fiscales pour la DGFiP. Les entreprises doivent donc recourir à une Plateforme Agréée (PA / PDP) privée."
    },
    {
      q: "Je suis auto-entrepreneur ou TPE, suis-je concerné dès le 1er septembre 2026 ?",
      a: "Oui, absolument ! Depuis le 1er septembre 2026, TOUTES les entreprises françaises assujetties à la TVA, y compris les micro-entrepreneurs et TPE, ont l'obligation légale d'être en mesure de RECEVOIR les factures électroniques conformes de leurs fournisseurs (EDF, télécoms, sous-traitants, grossistes). L'obligation d'émission s'appliquera quant à elle au 1er septembre 2027 pour les TPE/PME."
    },
    {
      q: "Quelles sont les sanctions en cas de non-respect de ces obligations ?",
      a: "L'absence d'émission au format électronique obligatoire est passible d'une amende de 15 € par facture (plafonnée à 15 000 € par an). Pour l'e-reporting, l'amende s'élève à 250 € par transmission omise (plafonnée à 15 000 € par an). De plus, l'omission des mentions obligatoires entraîne une amende de 15 € par mention manquante."
    },
    {
      q: "Pourquoi FactureFast utilise-t-il la norme Factur-X ?",
      a: "Factur-X est le format hybride franco-allemand conforme à la norme européenne EN 16931. Il présente l'avantage unique d'intégrer dans un même document un PDF élégant lisible par l'humain et un fichier XML structuré exploitable directement par les ordinateurs, les PDP et les logiciels de comptabilité."
    }
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* 1. Header Guide */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-2xl p-7 shadow-lg space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Synthèse Légale DGFiP - France
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Tout Comprendre sur la Réforme de la Facturation Électronique
        </h1>
        <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
          Décryptage complet des obligations entrées en vigueur au 1er septembre, du socle minimal Factur-X, de la réorientation du PPF vers les Plateformes Agréées (PDP), et des 4 nouvelles mentions obligatoires.
        </p>
      </div>

      {/* 2. Le Calendrier Officiel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Calendar className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Le Calendrier Législatif d'Application
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Étape 1 */}
          <div className="p-5 rounded-xl bg-blue-50/60 border border-blue-200 space-y-3 relative overflow-hidden">
            <div className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white">
              Étape 1 : Depuis le 1er Septembre 2026
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Obligation de Réception Générale & Émission GE/ETI
            </h3>
            <ul className="text-xs text-slate-700 space-y-2">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900">Obligation de Réception :</strong> 100% des entreprises françaises assujetties à la TVA (grandes entreprises, ETI, PME, TPE, micro-entreprises et freelances) doivent pouvoir recevoir les factures électroniques.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900">Obligation d'Émission :</strong> Grandes Entreprises et ETI (Entreprises de Taille Intermédiaire).</span>
              </li>
            </ul>
          </div>

          {/* Étape 2 */}
          <div className="p-5 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-3 relative overflow-hidden">
            <div className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-600 text-white">
              Étape 2 : À partir du 1er Septembre 2027
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Généralisation de l'Obligation d'Émission aux TPE / PME
            </h3>
            <ul className="text-xs text-slate-700 space-y-2">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900">Émission obligatoire :</strong> Toutes les Petites et Moyennes Entreprises (PME), très petites entreprises (TPE) et micro-entrepreneurs doivent émettre obligatoirement au format Factur-X / structuré.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span><strong className="text-slate-900">Généralisation de l'e-reporting :</strong> Transmission systématique des flux B2C et des encaissements.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* 3. Les 4 Nouvelles Mentions Obligatoires */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <FileCheck2 className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Les 4 Nouvelles Mentions Obligatoires Légales
          </h2>
        </div>

        <p className="text-xs text-slate-600">
          En plus des mentions classiques (prix, date, N° RCS, TVA...), l'article 242 nonies A de l'annexe II au CGI impose 4 informations indispensables pour l'automatisation :
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <div className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">1</span>
              Le numéro SIREN du client (acheteur)
            </div>
            <p className="text-xs text-slate-600">
              Obligatoire pour les opérations B2B en France. Ce numéro de 9 chiffres permet l'adressage automatique dans l'annuaire central et le routage inter-plateformes sans erreur.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <div className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">2</span>
              L'adresse de livraison des biens
            </div>
            <p className="text-xs text-slate-600">
              À faire figurer si elle est distincte de l'adresse de facturation. Elle permet de tracer la réalité de la livraison physique des biens et d'assurer les contrôles de conformité territoriale.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <div className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">3</span>
              La catégorie de l'opération
            </div>
            <p className="text-xs text-slate-600">
              Indication explicite de la nature : Livraison de biens (LB), Prestation de services (PS), ou Mixte (LBPS). Cela conditionne la règle d'exigibilité de la TVA pour l'administration fiscale.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <div className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">4</span>
              L'option pour le paiement de la taxe d'après les débits
            </div>
            <p className="text-xs text-slate-600">
              Doit impérativement être mentionnée si le prestataire de services a exercé cette option fiscale. Elle informe le client de son droit immédiat à déduction de TVA dès facturation.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Pourquoi le format Factur-X (EN 16931) ? */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Layers className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Factur-X : Le Standard Franco-Allemand du Socle Minimal
          </h2>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="space-y-2 text-xs text-slate-600 leading-relaxed flex-1">
            <p>
              Le gouvernement français a défini un <strong>socle minimal</strong> de formats pour assurer l'interopérabilité européenne : <strong>Factur-X</strong>, <strong>UBL</strong>, et <strong>UN/CEFACT CII</strong>.
            </p>
            <p>
              <strong>Factur-X</strong> est le choix plébiscité car il s'agit d'un <strong>format hybride</strong> :
            </p>
            <ul className="list-disc list-inside space-y-1 font-medium text-slate-800">
              <li>Une couche PDF/A-3 lisible et imprimable directement par n'importe quel être humain.</li>
              <li>Un fichier XML normé EN 16931 intégré dans le PDF, qui s'intègre automatiquement dans votre comptabilité sans saisie manuelle.</li>
            </ul>
          </div>

          <div className="w-full md:w-64 p-4 rounded-xl bg-slate-900 text-white text-center space-y-2 shrink-0">
            <span className="text-xs font-bold text-indigo-400">STRUCTURE FACTUR-X</span>
            <div className="p-3 bg-slate-800 rounded-lg text-xs font-mono text-emerald-400">
              📄 Document PDF/A-3<br />
              └── 📎 factur-x.xml (CII)
            </div>
            <p className="text-[10px] text-slate-400">
              Généré nativement par FactureFast
            </p>
          </div>
        </div>
      </div>

      {/* 5. Le Rôle Clé des Plateformes Agréées (PA / PDP) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Building2 className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Plateformes Agréées (PDP / PA) & Annuaire Central
          </h2>
        </div>

        <div className="text-xs text-slate-600 space-y-3 leading-relaxed">
          <p>
            Suite à la décision du 15 octobre 2024, le <strong>PPF (Portail Public de Facturation)</strong> ne propose plus de service gratuit de saisie de factures pour les entreprises.
          </p>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
            <strong className="block text-xs font-bold">Conséquence concrète pour votre entreprise :</strong>
            <span>
              Vous devez utiliser un logiciel comme <strong>FactureFast</strong> connecté à une <strong>Plateforme Agréée (PA / PDP)</strong> partenaire immatriculée par l'État pour émettre et recevoir vos factures en toute sérénité.
            </span>
          </div>
        </div>
      </div>

      {/* 6. FAQ Interactive */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <HelpCircle className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Questions Fréquentes sur la Réforme
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="border border-slate-200 rounded-xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full flex items-center justify-between p-4 text-left text-xs font-bold text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="p-4 pt-0 text-xs text-slate-600 bg-slate-50/50 border-t border-slate-100 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
