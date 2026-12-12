
import { getUpgradeDataset } from "../data/upgradeCosts";

export function calculateUpgradeCost({
  type,
  rarity,
  startRank,
  startLevel,
  targetRank,
  targetLevel,
}) {
  const dataset = getUpgradeDataset(type, rarity);

  if (!dataset) {
    return {
      success: false,
      message: "Upgrade cost data coming soon.",
    };
  }

  const { minRank, maxRank, maxLevel } = dataset;

  const validRank = (rank) =>
    Number.isInteger(rank) &&
    rank >= minRank &&
    rank <= maxRank;

  const validLevel = (level) =>
    Number.isInteger(level) &&
    level >= 1 &&
    level <= maxLevel;

  if (
    !validRank(startRank) ||
    !validRank(targetRank) ||
    !validLevel(startLevel) ||
    !validLevel(targetLevel)
  ) {
    return {
      success: false,
      message: `This rarity starts at ${minRank}★ and supports ranks up to ${maxRank}★.`,
    };
  }

  const startIndex =
    (startRank - 1) * maxLevel + startLevel - 1;

  const targetIndex =
    (targetRank - 1) * maxLevel + targetLevel - 1;

  if (targetIndex < startIndex) {
    return {
      success: false,
      message: "Target must be higher than current upgrade status.",
    };
  }

  const totals = {
    credits: 0,
    aCoins: 0,
    blueprints: 0,
  };

  const breakdown = [];

  let rank = startRank;
  let level = startLevel;

  while (
    rank !== targetRank ||
    level !== targetLevel
  ) {
    const from = { rank, level };

    let credits = 0;
    let aCoins = 0;
    let blueprints = 0;

    if (level < maxLevel) {
      const creditRow = dataset.credits[rank];
      const blueprintRow = dataset.blueprints[rank];

      credits = creditRow[level - 1];
      blueprints = blueprintRow[level - 1];

      level += 1;
    } else {
      aCoins = dataset.rankUpACoins[rank];

      rank += 1;
      level = 1;
    }

    totals.credits += credits;
    totals.aCoins += aCoins;
    totals.blueprints += blueprints;

    breakdown.push({
      from,
      to: { rank, level },

      credits,
      aCoins,
      blueprints,

      totalCredits: totals.credits,
      totalACoins: totals.aCoins,
      totalBlueprints: totals.blueprints,
    });
  }

  return {
    success: true,
    sourceStatus: "COMMUNITY_PROVIDED",
    minRank,
    totals,
    breakdown,
    totalSteps: breakdown.length,
  };
}
