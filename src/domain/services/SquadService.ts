import squadConfig from '../../data/squadConfig.json';
import type { Formation } from '../models/Formation';
import type { Player } from '../models/Player';
import type { TeamState } from '../models/GameState';

export interface SquadRatings {
  attack: number;
  midfield: number;
  defense: number;
  goalkeeper: number;
  overall: number;
}

const ATTACK_ROLES = new Set(['AG', 'AD', 'BU']);
const MIDFIELD_ROLES = new Set(['MG', 'MD', 'MC', 'MOC']);
const DEFENSE_ROLES = new Set(['DG', 'DD', 'DC']);

export function swapSubstituteWithStarter(
  team: TeamState,
  substitutePlayerId: string,
  startingPlayerId: string,
): TeamState {
  const substituteIndex = team.substitutePlayerIds.indexOf(substitutePlayerId);
  const startingIndex = team.startingPlayerIds.indexOf(startingPlayerId);

  if (substituteIndex < 0 || startingIndex < 0) {
    throw new Error('Both players must belong to the selected squad lists.');
  }

  const startingPlayerIds = [...team.startingPlayerIds];
  const substitutePlayerIds = [...team.substitutePlayerIds];
  startingPlayerIds[startingIndex] = substitutePlayerId;
  substitutePlayerIds[substituteIndex] = startingPlayerId;

  return { ...team, startingPlayerIds, substitutePlayerIds };
}

export function changeFormation(
  team: TeamState,
  formationId: string,
  formations: readonly Formation[],
): TeamState {
  if (!formations.some((formation) => formation.id === formationId)) {
    throw new Error(`Unknown formation: ${formationId}`);
  }

  return { ...team, formationId };
}

export function calculateSquadRatings(
  team: TeamState,
  players: readonly Player[],
  formation: Formation,
): SquadRatings {
  if (team.startingPlayerIds.length !== formation.slots.length) {
    throw new Error('The starting lineup must fill every formation slot.');
  }

  const playerById = new Map(players.map((player) => [player.id, player]));
  const sectorValues = {
    attack: [] as number[],
    midfield: [] as number[],
    defense: [] as number[],
    goalkeeper: [] as number[],
  };

  team.startingPlayerIds.forEach((playerId, index) => {
    const player = playerById.get(playerId);
    const slot = formation.slots[index];

    if (!player || !slot) {
      throw new Error('The lineup references an unknown player or slot.');
    }

    const value = Math.max(
      0,
      player.overall -
        (isPositionCompatible(player.position, slot.role)
          ? 0
          : squadConfig.outOfPositionPenalty),
    );

    if (slot.role === 'G') {
      sectorValues.goalkeeper.push(value);
    } else if (ATTACK_ROLES.has(slot.role)) {
      sectorValues.attack.push(value);
    } else if (MIDFIELD_ROLES.has(slot.role)) {
      sectorValues.midfield.push(value);
    } else if (DEFENSE_ROLES.has(slot.role)) {
      sectorValues.defense.push(value);
    }
  });

  const attack = average(sectorValues.attack);
  const midfield = average(sectorValues.midfield);
  const defense = average(sectorValues.defense);
  const goalkeeper = average(sectorValues.goalkeeper);

  return {
    attack,
    midfield,
    defense,
    goalkeeper,
    overall: Math.round((attack + midfield + defense + goalkeeper) / 4),
  };
}

function isPositionCompatible(
  playerPosition: string,
  slotRole: string,
): boolean {
  if (playerPosition === slotRole) {
    return true;
  }

  return (
    (ATTACK_ROLES.has(playerPosition) && ATTACK_ROLES.has(slotRole)) ||
    (MIDFIELD_ROLES.has(playerPosition) && MIDFIELD_ROLES.has(slotRole)) ||
    (DEFENSE_ROLES.has(playerPosition) && DEFENSE_ROLES.has(slotRole))
  );
}

function average(values: readonly number[]): number {
  if (values.length === 0) {
    return 0;
  }

  return Math.round(
    values.reduce((total, value) => total + value, 0) / values.length,
  );
}
