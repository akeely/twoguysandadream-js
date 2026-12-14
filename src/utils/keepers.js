export function formatMoney(value) {
  const amount = Number(value);
  return `$${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`;
}

export function yearOptions(contractType) {
  if (!contractType) return [];
  const min = Number(contractType.minYears);
  const max = Number(contractType.maxYears);
  const years = [];
  for (let year = min; year <= max; year += 1) years.push(year);
  return years;
}

export function initialContractDrafts(players = []) {
  return Object.fromEntries(
    players.map((entry) => {
      const contract = entry.contract;
      return [
        entry.player.id,
        {
          type: contract ? contract.type : '',
          years: contract ? String(contract.yearsLeft > 0 ? contract.yearsLeft : contract.totalYears) : '',
        },
      ];
    })
  );
}

export function initialTagDraft(players = []) {
  const tagged = players.find((entry) => entry.tag);
  return tagged
    ? { playerId: String(tagged.player.id), type: tagged.tag.type }
    : { playerId: '', type: '' };
}

/**
 * The contracts to submit, omitting locked contracts and the player who is being tagged.
 */
export function buildContractSelections(players = [], drafts = {}, taggedPlayerId = null) {
  const tagged = taggedPlayerId == null ? '' : String(taggedPlayerId);
  return players
    .filter((entry) => !entry.contract?.locked)
    .filter((entry) => String(entry.player.id) !== tagged)
    .map((entry) => {
      const draft = drafts[entry.player.id] || {};
      if (!draft.type || !draft.years) return null;
      return { playerId: entry.player.id, type: draft.type, years: Number(draft.years) };
    })
    .filter(Boolean);
}

export function tagCost(player, type) {
  if (!player || !type) return null;
  const value = player.tagCosts?.[type];
  return value == null ? null : Number(value);
}

export function tagLabel(type) {
  if (type === 'F') return 'Franchise';
  if (type === 'T') return 'Transition';
  return 'None';
}

export function isTeamLocked(teamView) {
  if (!teamView) return false;
  if (teamView.locked) return true;
  return (teamView.players || []).some((entry) => entry.contract?.locked || entry.tag?.locked);
}
