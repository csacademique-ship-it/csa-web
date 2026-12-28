/**
 * Icones au trait, dessinees pour CSA. Elles heritent de la couleur du texte
 * et ne portent jamais le sens a elles seules : toujours un mot a cote.
 */

const TRACES = {
  fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  coche: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  croix: '<path d="M7 7l10 10M17 7L7 17"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  horloge: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.2l3.4 2"/>',
  calendrier: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  ecran: '<rect x="3.5" y="4.5" width="17" height="11.5" rx="2"/><path d="M9 20h6M12 16v4"/>',
  volume: '<path d="M4 19V9M9.3 19V5M14.6 19v-7M20 19V8"/>',
  loupe: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  main: '<path d="M9 11V5.6a1.6 1.6 0 013.2 0V11M12.2 10.5V8.8a1.6 1.6 0 013.2 0v2.4M15.4 11a1.5 1.5 0 013 0v4.2c0 3-2.2 5.3-5.2 5.3h-1c-1.9 0-3.2-.8-4.2-2.4l-2.8-4.6a1.5 1.5 0 012.5-1.6L9 13.4"/>',
  livre: '<path d="M4.5 5.5c2.6-1 5-.8 7.5.8 2.500-1.600 4.900-1.800 7.500-.8v13c-2.600-1-5-.8-7.500.8-2.500-1.600-4.900-1.800-7.500-.8zM12 6.300v13"/>',
  courrier: '<rect x="3.5" y="5.500" width="17" height="13" rx="2.200"/><path d="M4.500 7.500l7.500 5.500 7.500-5.500"/>',
  formation: '<path d="M12 4.500L2.500 9 12 13.500 21.500 9zM6.500 11.300v4.200c1.700 1.600 3.500 2.400 5.500 2.400s3.800-.8 5.500-2.400v-4.200M21.500 9v5.500"/>',
  conseil: '<circle cx="12" cy="12" r="8.500"/><path d="M15.500 8.500l-2.200 4.800-4.800 2.200 2.200-4.800z"/>',
  recherche: '<path d="M9 3.500h6M10.500 3.500v5.800L5.200 18a1.700 1.700 0 001.500 2.500h10.600a1.700 1.700 0 001.500-2.500l-5.300-8.700V3.500M7.800 14.500h8.400"/>',
  innovation: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3.500V7M14 3.500V7M10 17v3.500M14 17v3.500M3.500 10H7M3.500 14H7M17 10h3.500M17 14h3.500"/>',
  lecture: '<path d="M8 5.500l10.500 6.500L8 18.500z"/>',
  pause: '<path d="M8.500 5.500v13M15.500 5.500v13"/>',
  terrain: '<path d="M3 18.500l5.500-9 3.500 5 2.500-3.500 6.500 7.500zM16.500 6.500h.01"/>',
  epingle: '<path d="M12 21s6.500-6.200 6.500-11a6.500 6.500 0 10-13 0c0 4.800 6.500 11 6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
};

const WHATSAPP = '<path d="M17.5 14.4c-.3-.2-1.800-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.7 1-.9 1.200-.2.2-.3.2-.6.1-.3-.2-1.300-.5-2.400-1.500-.9-.8-1.500-1.800-1.700-2.100-.2-.3 0-.5.1-.6l.5-.6c.1-.2.2-.3.3-.5 0-.2 0-.4 0-.5 0-.2-.7-1.600-.9-2.200-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.500s1.100 2.900 1.200 3.100c.1.2 2.100 3.200 5.100 4.500.7.3 1.300.5 1.700.6.7.2 1.400.2 1.900.1.6-.1 1.800-.7 2-1.500.3-.7.3-1.400.2-1.500-.1-.2-.3-.2-.6-.4zM12 2a10 10 0 00-8.600 15L2 22l5.200-1.400A10 10 0 1012 2z"/>';

/** Icone au trait. `nom` inconnu : rien, jamais une image cassee. */
export function icone(nom, classe = 'ico') {
  if (nom === 'whatsapp') {
    return `<svg class="${classe} ico-pleine" viewBox="0 0 24 24" aria-hidden="true">${WHATSAPP}</svg>`;
  }
  const trace = TRACES[nom];
  return trace
    ? `<svg class="${classe}" viewBox="0 0 24 24" aria-hidden="true">${trace}</svg>`
    : '';
}
