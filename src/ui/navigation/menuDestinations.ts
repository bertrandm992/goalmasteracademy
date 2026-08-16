export type MenuDestinationId =
  | 'match'
  | 'training'
  | 'squad'
  | 'competitions'
  | 'market'
  | 'packs'
  | 'club'
  | 'trophies';

export interface MenuDestination {
  id: MenuDestinationId;
  label: string;
  shortLabel: string;
  enabled: boolean;
  buildTicket?: string;
}

export const MENU_DESTINATIONS: readonly MenuDestination[] = Object.freeze([
  {
    id: 'match',
    label: 'MATCH',
    shortLabel: 'M',
    enabled: true,
    buildTicket: 'B1-04',
  },
  {
    id: 'training',
    label: 'ENTRAÎNEMENT',
    shortLabel: 'E',
    enabled: false,
  },
  {
    id: 'squad',
    label: 'ÉQUIPE',
    shortLabel: 'É',
    enabled: true,
    buildTicket: 'B1-03',
  },
  {
    id: 'competitions',
    label: 'COMPÉTITIONS\nCLASSEMENT',
    shortLabel: 'C',
    enabled: false,
  },
  {
    id: 'market',
    label: 'MARCHÉ DES\nJOUEURS',
    shortLabel: 'MJ',
    enabled: false,
  },
  { id: 'packs', label: 'PACKS', shortLabel: 'P', enabled: false },
  { id: 'club', label: 'CLUB / STADE', shortLabel: 'CS', enabled: false },
  { id: 'trophies', label: 'TROPHÉES', shortLabel: 'T', enabled: false },
]);
