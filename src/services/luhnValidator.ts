/**
 * Algorithme de Luhn pour valider les numéros SIREN (9 chiffres) et SIRET (14 chiffres)
 * Obligation légale : le SIREN de l'acheteur est obligatoire sur toutes les factures depuis la réforme.
 */

export function isValidSiren(siren: string): { valid: boolean; message: string } {
  const cleaned = siren.replace(/\s+/g, '');

  if (!cleaned) {
    return { valid: false, message: 'Le numéro SIREN est requis' };
  }

  if (!/^\d{9}$/.test(cleaned)) {
    return { valid: false, message: `Le SIREN doit comporter exactement 9 chiffres (actuel : ${cleaned.length})` };
  }

  let sum = 0;
  for (let i = 0; i < cleaned.length; i++) {
    let digit = parseInt(cleaned.charAt(cleaned.length - 1 - i), 10);
    // Dans Luhn, multiplier par 2 un chiffre sur deux en partant de la droite
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
  }

  if (sum % 10 === 0) {
    return { valid: true, message: 'Numéro SIREN valide (clé de contrôle vérifiée)' };
  } else {
    return { valid: false, message: 'Numéro SIREN invalide (erreur de clé Luhn)' };
  }
}

export function isValidSiret(siret: string): { valid: boolean; message: string } {
  const cleaned = siret.replace(/\s+/g, '');

  if (!cleaned) {
    return { valid: false, message: 'Le numéro SIRET est requis' };
  }

  if (!/^\d{14}$/.test(cleaned)) {
    return { valid: false, message: `Le SIRET doit comporter exactement 14 chiffres (actuel : ${cleaned.length})` };
  }

  let sum = 0;
  for (let i = 0; i < cleaned.length; i++) {
    let digit = parseInt(cleaned.charAt(cleaned.length - 1 - i), 10);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
  }

  if (sum % 10 === 0) {
    return { valid: true, message: 'Numéro SIRET valide' };
  } else {
    return { valid: false, message: 'Numéro SIRET invalide (clé Luhn non conforme)' };
  }
}

/**
 * Formate un SIREN sous la forme "XXX XXX XXX"
 */
export function formatSiren(siren: string): string {
  const cleaned = siren.replace(/\D/g, '').slice(0, 9);
  if (cleaned.length <= 3) return cleaned;
  if (cleaned.length <= 6) return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
  return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
}

/**
 * Calcule le numéro de TVA intracommunautaire français à partir du SIREN
 * Clé TVA = (12 + 3 * (SIREN % 97)) % 97
 */
export function computeFrenchVatNumber(siren: string): string {
  const cleaned = siren.replace(/\D/g, '').slice(0, 9);
  if (cleaned.length !== 9) return '';
  const num = parseInt(cleaned, 10);
  const key = (12 + 3 * (num % 97)) % 97;
  const keyStr = key < 10 ? `0${key}` : `${key}`;
  return `FR${keyStr}${cleaned}`;
}
