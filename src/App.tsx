import { useState, useEffect } from 'react';
import type { 
  Invoice, 
  ReceivedInvoice, 
  EReportingTransaction, 
  CompanyProfile, 
  ClientProfile, 
  InvoiceStatus 
} from './types/invoice';
import { 
  getCompanyProfile, 
  saveCompanyProfile,
  getClients, 
  saveClients,
  getInvoices, 
  saveInvoices,
  getReceivedInvoices, 
  saveReceivedInvoices,
  getEReportingTransactions, 
  saveEReportingTransactions 
} from './services/storageService';
import { Navbar } from './components/Navbar';
import { DashboardTab } from './components/DashboardTab';
import { InvoiceListTab } from './components/InvoiceListTab';
import { ReceivedInvoicesTab } from './components/ReceivedInvoicesTab';
import { EReportingTab } from './components/EReportingTab';
import { RegulationGuideTab } from './components/RegulationGuideTab';
import { InvoiceCreateModal } from './components/InvoiceCreateModal';
import { InvoiceDetailModal } from './components/InvoiceDetailModal';
import { CompanySettingsModal } from './components/CompanySettingsModal';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [company, setCompany] = useState<CompanyProfile>(getCompanyProfile());
  const [clients, setClients] = useState<ClientProfile[]>(getClients());
  const [invoices, setInvoices] = useState<Invoice[]>(getInvoices());
  const [receivedInvoices, setReceivedInvoices] = useState<ReceivedInvoice[]>(getReceivedInvoices());
  const [ereportingTransactions, setEReportingTransactions] = useState<EReportingTransaction[]>(getEReportingTransactions());

  // Modales
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Sauvegarde synchrone lors des modifications
  useEffect(() => {
    saveInvoices(invoices);
  }, [invoices]);

  useEffect(() => {
    saveReceivedInvoices(receivedInvoices);
  }, [receivedInvoices]);

  useEffect(() => {
    saveEReportingTransactions(ereportingTransactions);
  }, [ereportingTransactions]);

  useEffect(() => {
    saveCompanyProfile(company);
  }, [company]);

  useEffect(() => {
    saveClients(clients);
  }, [clients]);

  // Prochain numéro de facture séquentiel
  const [currentYear] = useState(() => new Date().getFullYear());
  const getNextInvoiceNumber = () => {
    const count = invoices.length + 1;
    const padded = count < 10 ? `00${count}` : count < 100 ? `0${count}` : `${count}`;
    return `FAC-${currentYear}-${padded}`;
  };

  // Actions Factures
  const handleSaveInvoice = (newInv: Invoice) => {
    const updated = [newInv, ...invoices];
    setInvoices(updated);
  };

  const handleUpdateStatus = (invoiceId: string, newStatus: InvoiceStatus, paymentDate?: string) => {
    const updated = invoices.map((inv) => {
      if (inv.id === invoiceId) {
        const modified: Invoice = {
          ...inv,
          status: newStatus,
          paidAt: paymentDate ? paymentDate : inv.paidAt,
        };

        // Si la facture passe à "ENCAISSÉE" et concerne des prestations de services, générer un flux e-reporting
        if (newStatus === 'ENCAISSEE' && (inv.operationCategory === 'PS' || inv.operationCategory === 'LBPS')) {
          const autoERep: EReportingTransaction = {
            id: `erep-enc-${Date.now()}`,
            date: paymentDate || new Date().toISOString().split('T')[0],
            type: 'PAYMENT_RECEIPT',
            description: `Encaissement prestation ${inv.invoiceNumber} (${inv.buyer.name})`,
            totalHT: inv.totalHT,
            vatRate: inv.vatDetails[0]?.rate || 20,
            vatAmount: inv.totalVAT,
            totalTTC: inv.totalTTC,
            currency: 'EUR',
            paymentDate: paymentDate || new Date().toISOString().split('T')[0],
            status: 'VALIDE',
          };
          setEReportingTransactions((prev) => [autoERep, ...prev]);
        }

        return modified;
      }
      return inv;
    });

    setInvoices(updated);
    if (selectedInvoice && selectedInvoice.id === invoiceId) {
      setSelectedInvoice(updated.find((i) => i.id === invoiceId) || null);
    }
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    setInvoices(invoices.filter((i) => i.id !== invoiceId));
    if (selectedInvoice && selectedInvoice.id === invoiceId) {
      setSelectedInvoice(null);
    }
  };

  // Actions Factures Reçues
  const handleAddReceivedInvoice = (rec: ReceivedInvoice) => {
    setReceivedInvoices([rec, ...receivedInvoices]);
  };

  const handleUpdateReceivedStatus = (id: string, status: InvoiceStatus) => {
    setReceivedInvoices(
      receivedInvoices.map((inv) => (inv.id === id ? { ...inv, status } : inv))
    );
  };

  // Actions e-Reporting
  const handleAddEReportingTransaction = (tx: EReportingTransaction) => {
    setEReportingTransactions([tx, ...ereportingTransactions]);
  };

  const handleTransmitAllEReporting = () => {
    const updated = ereportingTransactions.map((tx) => ({
      ...tx,
      status: 'VALIDE' as const,
    }));
    setEReportingTransactions(updated);
    alert('Tous les flux e-Reporting ont été transmis avec succès à votre Plateforme Agréée (PDP).');
  };

  const handleAddClient = (client: ClientProfile) => {
    setClients([...clients, client]);
  };

  return (
    <div className="facture-workspace min-h-screen flex flex-col font-sans">
      {/* Barre de Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
        onOpenSettingsModal={() => setIsSettingsModalOpen(true)}
        companyName={company.name}
      />

      {/* Contenu Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <DashboardTab
            invoices={invoices}
            receivedInvoices={receivedInvoices}
            company={company}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onOpenReceivedTab={() => setActiveTab('received')}
            onViewInvoice={(inv) => setSelectedInvoice(inv)}
            onOpenGuide={() => setActiveTab('regulation')}
          />
        )}

        {activeTab === 'invoices' && (
          <InvoiceListTab
            invoices={invoices}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onViewInvoice={(inv) => setSelectedInvoice(inv)}
            onDeleteInvoice={handleDeleteInvoice}
          />
        )}

        {activeTab === 'received' && (
          <ReceivedInvoicesTab
            receivedInvoices={receivedInvoices}
            onAddReceivedInvoice={handleAddReceivedInvoice}
            onUpdateReceivedStatus={handleUpdateReceivedStatus}
          />
        )}

        {activeTab === 'ereporting' && (
          <EReportingTab
            transactions={ereportingTransactions}
            onAddTransaction={handleAddEReportingTransaction}
            onTransmitAll={handleTransmitAllEReporting}
          />
        )}

        {activeTab === 'regulation' && <RegulationGuideTab />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            <strong>FactureFast</strong> — Plateforme conforme à la réforme de la facturation électronique (EN 16931 / Factur-X / CII).
          </p>
          <p className="text-slate-400">
            Conçu pour les entrepreneurs, indépendants, TPE et PME françaises.
          </p>
        </div>
      </footer>

      {/* Modale de Création de Facture */}
      <InvoiceCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSaveInvoice={handleSaveInvoice}
        company={company}
        clients={clients}
        onAddClient={handleAddClient}
        nextInvoiceNumber={getNextInvoiceNumber()}
      />

      {/* Modale de Détail & Visualisation XML */}
      <InvoiceDetailModal
        isOpen={!!selectedInvoice}
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        onUpdateStatus={handleUpdateStatus}
      />

      {/* Modale de Configuration Entreprise & PDP */}
      <CompanySettingsModal
        isOpen={isSettingsModalOpen}
        company={company}
        onClose={() => setIsSettingsModalOpen(false)}
        onSaveCompany={(updated) => setCompany(updated)}
      />
    </div>
  );
}

export default App;
