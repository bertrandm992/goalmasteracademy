import { describe, expect, it } from 'vitest';

import formations from './formations.json';
import players from './players.json';
import questions from './questions.json';
import rewards from './rewards.json';
import teams from './teams.json';

describe('Build 1 fixture data', () => {
  it('uses unique player ids and valid team line-ups', () => {
    const playerIds = players.map((player) => player.id);
    const knownPlayerIds = new Set(playerIds);

    expect(knownPlayerIds.size).toBe(playerIds.length);

    for (const team of teams) {
      expect(team.startingPlayerIds).toHaveLength(11);
      expect(team.startingPlayerIds.every((id) => knownPlayerIds.has(id))).toBe(
        true,
      );
      expect(
        team.substitutePlayerIds.every((id) => knownPlayerIds.has(id)),
      ).toBe(true);
      expect(team.startingPlayerIds).toContain(team.featuredPlayerId);
    }
  });

  it('provides the three Build 1 formations with eleven slots each', () => {
    expect(formations.map((formation) => formation.id)).toEqual([
      '4-3-3',
      '4-4-2',
      '3-5-2',
    ]);
    expect(formations.every((formation) => formation.slots.length === 11)).toBe(
      true,
    );
  });

  it('provides valid four-choice placeholder questions', () => {
    expect(questions.length).toBeGreaterThanOrEqual(10);
    expect(
      questions.filter(
        ({ subject, schoolLevel }) =>
          subject === 'mathématiques' && schoolLevel === 'CM2',
      ),
    ).toHaveLength(10);

    for (const question of questions) {
      expect(question.choices).toHaveLength(4);
      expect(question.correctChoice).toBeGreaterThanOrEqual(0);
      expect(question.correctChoice).toBeLessThan(question.choices.length);
    }
  });

  it('keeps the reward values required by the Build 1 specification', () => {
    expect(rewards.quizCoins).toEqual({ easy: 2, medium: 5, hard: 15 });
    expect(rewards.correctAnswerStreakForTicket).toBe(5);
  });
});
