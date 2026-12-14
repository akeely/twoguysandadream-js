import { describe, expect, it } from 'vitest';

import {
  buildContractSelections,
  formatMoney,
  initialContractDrafts,
  initialTagDraft,
  isTeamLocked,
  tagCost,
  tagLabel,
  yearOptions,
} from './keepers';

const player = (overrides = {}) => ({
  player: { id: 1, name: 'Player', positions: [{ name: 'OF' }] },
  price: 6,
  cost: 6,
  yearCosts: [6, 7, 8],
  tagCosts: { F: 8, T: 9 },
  tagEligible: true,
  contract: null,
  tag: null,
  ...overrides,
});

describe('keeper helpers', () => {
  it('formats money to two decimals', () => {
    expect(formatMoney(7)).toBe('$7.00');
    expect(formatMoney('2.5')).toBe('$2.50');
    expect(formatMoney(undefined)).toBe('$0.00');
  });

  it('lists the years allowed by a contract type', () => {
    expect(yearOptions({ minYears: 1, maxYears: 3 })).toEqual([1, 2, 3]);
    expect(yearOptions({ minYears: 2, maxYears: 2 })).toEqual([2]);
    expect(yearOptions(null)).toEqual([]);
  });

  it('loads existing contract and tag drafts', () => {
    const players = [
      player({ contract: { type: 'B', totalYears: 2, yearsLeft: 1, locked: false } }),
      player({ player: { id: 2, name: 'Tagged' }, tag: { type: 'F', cost: 8, locked: false } }),
    ];

    expect(initialContractDrafts(players)).toEqual({
      1: { type: 'B', years: '1' },
      2: { type: '', years: '' },
    });
    expect(initialTagDraft(players)).toEqual({ playerId: '2', type: 'F' });
    expect(initialTagDraft([player()])).toEqual({ playerId: '', type: '' });
  });

  it('submits only unlocked players with a complete contract', () => {
    const players = [
      player({ player: { id: 1, name: 'Keep' } }),
      player({ player: { id: 2, name: 'Tagged' } }),
      player({ player: { id: 3, name: 'Locked' }, contract: { type: 'A', totalYears: 3, yearsLeft: 3, locked: true } }),
      player({ player: { id: 4, name: 'Empty' } }),
    ];
    const drafts = {
      1: { type: 'A', years: '3' },
      2: { type: 'B', years: '2' },
      3: { type: 'A', years: '3' },
      4: { type: '', years: '' },
    };

    expect(buildContractSelections(players, drafts, 2)).toEqual([
      { playerId: 1, type: 'A', years: 3 },
    ]);
  });

  it('reports the tag cost and label', () => {
    expect(tagCost(player(), 'F')).toBe(8);
    expect(tagCost(player(), 'T')).toBe(9);
    expect(tagCost(player(), '')).toBeNull();
    expect(tagLabel('F')).toBe('Franchise');
    expect(tagLabel('T')).toBe('Transition');
    expect(tagLabel('')).toBe('None');
  });

  it('locks when the league or any keeper is locked', () => {
    expect(isTeamLocked(null)).toBe(false);
    expect(isTeamLocked({ locked: false, players: [player()] })).toBe(false);
    expect(isTeamLocked({ locked: true, players: [] })).toBe(true);
    expect(isTeamLocked({
      locked: false,
      players: [player({ contract: { type: 'A', totalYears: 1, yearsLeft: 1, locked: true } })],
    })).toBe(true);
    expect(isTeamLocked({
      locked: false,
      players: [player({ tag: { type: 'F', cost: 8, locked: true } })],
    })).toBe(true);
  });
});
