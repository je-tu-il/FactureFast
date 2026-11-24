import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateFacturXXml } from '../src/services/facturxGenerator.ts';
import { formatSiren, computeFrenchVatNumber, isValidSiren, isValidSiret } from '../src/services/luhnValidator.ts';

const organisation = { name: 'Test & Co', siren: '732 829 320', address: 'Adresse', postalCode: '75000', city: 'Paris', country: 'FR', vatNumber: 'FR44732829320' };
const invoice = {
  invoiceNumber: 'FA-001', issueDate: '2026-11-24', dueDate: '2026-12-24', deliveryOrServiceDate: '',
  seller: { ...organisation, iban: '', bic: '' }, buyer: { ...organisation },
  items: [{ description: 'Service', category: 'PS', quantity: 2, unitPriceHT: 15, vatRate: 20 }],
  vatDetails: [{ rate: 20, baseHT: 30, vatAmount: 6 }], totalHT: 30, totalVAT: 6, totalTTC: 36,
  operationCategory: 'PS', recoveryIndemnityAmount: 40, lateFeeInterestRate: '', notes: '', facturXProfile: 'BASIC',
};

test('the export retains all references and monetary amounts', () => {
  const xml = generateFacturXXml(invoice);
  assert.match(xml, /<ram:ID>FA-001<\/ram:ID>/);
  assert.match(xml, /<udt:DateTimeString format="102">20261124<\/udt:DateTimeString>/);
  assert.match(xml, /<ram:LineTotalAmount>30\.00<\/ram:LineTotalAmount>/);
  assert.match(xml, /<ram:TaxTotalAmount currencyID="EUR">6\.00<\/ram:TaxTotalAmount>/);
  assert.match(xml, /<ram:DuePayableAmount>36\.00<\/ram:DuePayableAmount>/);
});

test('external fields stay XML values and illegal control characters are removed', () => {
  const xml = generateFacturXXml({
    ...invoice, issueDate: '<invalid>', notes: 'A' + String.fromCharCode(1) + 'B & C',
    seller: { ...invoice.seller, siren: '73 <&>' },
    buyer: { ...invoice.buyer, siren: '5 > <' },
  });
  assert.match(xml, /73&lt;&amp;&gt;/);
  assert.match(xml, /5&gt;&lt;/);
  assert.match(xml, /&lt;invalid&gt;/);
  assert.match(xml, /AB &amp; C/);
  assert.ok(!xml.includes(String.fromCharCode(1)));
});

test('SIREN and SIRET use the existing checksums, formatting and VAT key', () => {
  assert.equal(formatSiren('732829320'), '732 829 320');
  assert.equal(isValidSiren('732 829 320').valid, true);
  assert.equal(isValidSiren('732829321').valid, false);
  assert.equal(isValidSiret('73282932000074').valid, true);
  assert.equal(isValidSiret('73282932000075').valid, false);
  assert.equal(computeFrenchVatNumber('732 829 320'), 'FR44732829320');
});
