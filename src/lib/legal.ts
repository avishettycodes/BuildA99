import { businessName, businessEmail } from './siteIdentity';

export const LEGAL_LINKS = [
  ['how-to-play', 'How to Play'],
  ['build-strategy', 'Build Strategy'],
  ['strategy-study', 'Strategy Study'],
  ['ratings-and-scoring', 'Ratings & Scoring'],
  ['about', 'About'],
  ['updates', 'Site Updates'],
  ['privacy-policy', 'Privacy Policy'],
  ['cookie-policy', 'Cookie Policy'],
  ['terms-of-use', 'Terms of Use'],
  ['contact', 'Contact Us'],
] as const;
export const legalOwner = businessName;
export const contactEmail = businessEmail;
export const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail);
export const legalReady = Boolean(legalOwner && validEmail);

