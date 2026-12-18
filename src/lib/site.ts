/**
 * Réglages du site, regroupés ici pour être changés à un seul endroit.
 */

export const CONTACT_EMAIL = "allavenaclementcg@gmail.com";
export const PHONE_NUMBER = "06 01 46 54 13";

/**
 * Compte Instagram de l'activité d'accompagnateur, sans le @ (pas le compte photo).
 * Vide : les liens Instagram et le bloc photos de l'accueil sont masqués partout.
 */
export const INSTAGRAM_COMPTE: string = "compte.essai";
export const INSTAGRAM_HREF = INSTAGRAM_COMPTE
  ? `https://www.instagram.com/${INSTAGRAM_COMPTE}/`
  : null;

/** Nom du site et lien vers son explication (section « D'où vient le nom » de Qui je suis). */
export const NOM_SITE = "Orosens";
export const NOM_SITE_HREF = "/qui-je-suis#nom";

/** Lien `tel:` du numéro, sans espaces ni ponctuation (format attendu par les téléphones). */
export const TEL_HREF = `tel:${PHONE_NUMBER.replace(/[\s\-\(\)]/g, "")}`;
