import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const S = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("a formula is read into its atoms", () => {
  assert.deepEqual(S.parseFormula("H2SO4"), { H: 2, S: 1, O: 4 });
  assert.deepEqual(S.parseFormula("Ca(OH)2"), { Ca: 1, O: 2, H: 2 });
  assert.deepEqual(S.parseFormula("Al2(SO4)3"), { Al: 2, S: 3, O: 12 });
  assert.deepEqual(S.parseFormula("NaCl"), { Na: 1, Cl: 1 });
  assert.deepEqual(S.parseFormula("O2"), { O: 2 });
});

test("the formula masses are the ones on the course sheet", () => {
  close(S.molarMass("H2SO4"), 98, 1e-9, "sulphuric acid");
  close(S.molarMass("Ca(OH)2"), 74, 1e-9, "calcium hydroxide");
  close(S.molarMass("Al2(SO4)3"), 342, 1e-9, "aluminium sulphate");
  close(S.molarMass("Na2CO3"), 106, 1e-9, "sodium carbonate");
  close(S.molarMass("NaOH"), 40, 1e-9, "sodium hydroxide");
  close(S.molarMass("CuSO4"), 159.5, 1e-9, "copper sulphate, with copper at 63.5");
});

test("a formula that cannot be read is refused, not guessed", () => {
  assert.throws(() => S.parseFormula("H2(SO4"), /قوس مش مقفول/);
  assert.throws(() => S.parseFormula("Xx2"), /مش في الجدول/);
  assert.throws(() => S.parseFormula("2H2O"), /حرف مش متوقع/);
  assert.throws(() => S.parseFormula(""), /اكتب صيغة/);
});

test("moles and mass convert both ways", () => {
  close(S.molesFromMass(98, "H2SO4"), 1, 1e-12, "98 g of sulphuric acid is one mole");
  close(S.massFromMoles(0.5, "NaOH"), 20, 1e-12, "half a mole of sodium hydroxide");
  close(S.molesFromMass(20, 40), 0.5, 1e-12, "with the molar mass given as a number");
  assert.throws(() => S.molesFromMass(0, "H2O"), /أكبر من صفر/);
});

test("the limiting reagent decides how much product you get", () => {
  const r = S.limitingReagent(2, 1, 1, 1, 2);
  assert.equal(r.limiting, "B", "the second reactant runs out first");
  close(r.productMoles, 2, 1e-12, "one mole of B with coefficient one gives two of the product");
  const equal = S.limitingReagent(2, 2, 3, 3, 1);
  assert.equal(equal.limiting, "both", "both run out together");
  close(equal.productMoles, 1, 1e-12, "the extent is one, so one of the product");
  const first = S.limitingReagent(1, 1, 4, 1, 1);
  assert.equal(first.limiting, "A", "the first runs out first");
});

test("the percentage yield compares what you got with what was possible", () => {
  close(S.percentYield(4.5, 5), 90, 1e-12, "4.5 out of 5");
  close(S.percentYield(5, 5), 100, 1e-12, "all of it");
  assert.throws(() => S.percentYield(4.5, 0), /أكبر من صفر/);
});

test("concentration, the moles in a solution, and dilution", () => {
  close(S.concentration(0.5, 0.25), 2, 1e-12, "half a mole in a quarter of a litre is 2 mol/L");
  close(S.molesInSolution(2, 0.25), 0.5, 1e-12, "and back");
  close(S.dilutionVolume(2, 0.5, 0.5), 0.125, 1e-12, "a quarter of the stock gives a quarter of the strength");
});

test("gas volume at STP is 22.414 litres a mole", () => {
  close(S.gasVolumeAtSTP(1), 22.414, 1e-9, "one mole");
  close(S.gasVolumeAtSTP(0.5), 11.207, 1e-9, "half a mole");
  close(S.molesFromGasVolumeAtSTP(22.414), 1, 1e-12, "and back");
});

test("the percentage of an element inside a formula", () => {
  close(S.elementPercent("H2O", "H"), 2 / 18 * 100, 1e-9, "hydrogen in water");
  close(S.elementPercent("H2O", "O"), 16 / 18 * 100, 1e-9, "oxygen in water");
  close(S.elementPercent("H2SO4", "S"), 32 / 98 * 100, 1e-9, "sulphur in sulphuric acid");
  assert.throws(() => S.elementPercent("H2O", "Na"), /مش موجود/);
});

test("nonsense input is refused, not guessed", () => {
  assert.throws(() => S.molesFromMass("abc", "H2O"), /مش رقم/);
  assert.throws(() => S.concentration(1, 0), /أكبر من صفر/);
  assert.throws(() => S.limitingReagent(1, 0, 1, 1, 1), /أكبر من صفر/);
});