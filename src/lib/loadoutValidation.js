import { officialRules } from "../data/gameCatalog.js";

export function validateLoadout({ capacity, slots, weaponRank }) {
  const numericCapacity = Number(capacity) || 0;
  const equipped = slots.filter((slot) => slot.weaponId);
  const incomplete = numericCapacity <= 0 || equipped.length === 0 || equipped.some((slot) => {
    const energy = Number(slot.energy);
    return !Number.isFinite(energy) || energy <= 0;
  });
  const totalEnergy = equipped.reduce((sum, slot) => sum + (Number(slot.energy) || 0), 0);
  const sameHighEnergyWeapon = equipped.length === officialRules.maxWeaponSlots
    && equipped[0].weaponId === equipped[1].weaponId
    && equipped.every((slot) => Number(slot.energy) >= officialRules.highEnergyDuplicateRule.threshold)
    && Number(weaponRank) < officialRules.highEnergyDuplicateRule.secondCopyAtRank;

  if (incomplete) {
    return { complete: false, valid: false, totalEnergy, remainingEnergy: null, reason: "incomplete" };
  }
  if (equipped.length > officialRules.maxWeaponSlots) {
    return { complete: true, valid: false, totalEnergy, remainingEnergy: numericCapacity - totalEnergy, reason: "too-many-weapons" };
  }
  if (sameHighEnergyWeapon) {
    return { complete: true, valid: false, totalEnergy, remainingEnergy: numericCapacity - totalEnergy, reason: "duplicate-locked" };
  }
  if (totalEnergy > numericCapacity) {
    return { complete: true, valid: false, totalEnergy, remainingEnergy: numericCapacity - totalEnergy, reason: "over-capacity" };
  }
  return { complete: true, valid: true, totalEnergy, remainingEnergy: numericCapacity - totalEnergy, reason: "valid" };
}
