import test from "node:test";
import assert from "node:assert/strict";

import { validateLoadout } from "../src/lib/loadoutValidation.js";
import { gameModes, gameSystems, mechs, pilots, weapons } from "../src/data/gameCatalog.js";

test("validates combined weapon energy within a Mech capacity", () => {
  const result = validateLoadout({
    capacity: 24,
    weaponRank: 3,
    slots: [
      { weaponId: "weapon-carbine", energy: 12 },
      { weaponId: "weapon-railgun", energy: 10 },
    ],
  });

  assert.equal(result.valid, true);
  assert.equal(result.totalEnergy, 22);
  assert.equal(result.remainingEnergy, 2);
});

test("rejects a loadout that exceeds the Mech capacity", () => {
  const result = validateLoadout({
    capacity: 16,
    weaponRank: 3,
    slots: [
      { weaponId: "weapon-carbine", energy: 10 },
      { weaponId: "weapon-railgun", energy: 10 },
    ],
  });

  assert.equal(result.valid, false);
  assert.equal(result.reason, "over-capacity");
  assert.equal(result.remainingEnergy, -4);
});

test("requires rank 6 for a second copy of the same 10+ energy weapon", () => {
  const slots = [
    { weaponId: "weapon-railgun", energy: 10 },
    { weaponId: "weapon-railgun", energy: 10 },
  ];

  assert.equal(validateLoadout({ capacity: 24, slots, weaponRank: 5 }).reason, "duplicate-locked");
  assert.equal(validateLoadout({ capacity: 24, slots, weaponRank: 6 }).valid, true);
});

test("allows two distinct high-energy weapons when capacity is sufficient", () => {
  const result = validateLoadout({
    capacity: 24,
    weaponRank: 1,
    slots: [
      { weaponId: "weapon-railgun", energy: 12 },
      { weaponId: "weapon-continuum-12", energy: 12 },
    ],
  });

  assert.equal(result.valid, true);
});

test("does not validate until the unknown in-game energy inputs are supplied", () => {
  const result = validateLoadout({
    capacity: 24,
    weaponRank: 3,
    slots: [{ weaponId: "weapon-carbine", energy: "" }],
  });

  assert.equal(result.complete, false);
  assert.equal(result.reason, "incomplete");
});

test("rejects non-numeric energy rather than treating it as zero", () => {
  const result = validateLoadout({
    capacity: 24,
    weaponRank: 3,
    slots: [{ weaponId: "weapon-carbine", energy: "not-a-number" }],
  });

  assert.equal(result.complete, false);
  assert.equal(result.reason, "incomplete");
});

test("rejects more than the officially documented two weapon slots", () => {
  const result = validateLoadout({
    capacity: 24,
    weaponRank: 6,
    slots: [
      { weaponId: "a", energy: 4 },
      { weaponId: "b", energy: 4 },
      { weaponId: "c", energy: 4 },
    ],
  });

  assert.equal(result.valid, false);
  assert.equal(result.reason, "too-many-weapons");
});

test("catalog records have unique IDs and explicit provenance", () => {
  for (const records of [mechs, weapons, pilots, gameModes, gameSystems]) {
    const ids = records.map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(records.every((item) => item.sourceUrl && item.sourceType && item.lastVerified));
  }
});

test("includes the requested current weapon examples without filling unknown stats", () => {
  const names = new Set(weapons.map((item) => item.name.toLowerCase()));
  for (const name of ["Storm Rack", "Compound Beam", "Burrow Beam", "Arc Torrent", "Bouncecritter"]) {
    assert.ok(names.has(name.toLowerCase()), `missing ${name}`);
  }
});

test("unavailable weapon statistics remain absent rather than fabricated", () => {
  const carbine = weapons.find((item) => item.name === "Carbine");
  assert.equal(Object.hasOwn(carbine, "damagePerShot"), false);
  assert.equal(Object.hasOwn(carbine, "reloadSeconds"), false);
});
