# Amer Karim - Stoichiometry Lab

The calculations a Thanawiya chemistry answer needs, as a working page: the relative formula mass read
straight from a formula you type, moles from grams and back, the limiting reagent, the percentage yield,
solution concentration and dilution, and gas volumes at STP.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the
tests cannot drift apart.

## What it does

- **Formula mass**: type `H2SO4`, `Ca(OH)2` or `Al2(SO4)3`; the page reads the atoms (brackets and all)
  and adds up the masses from the course-sheet table of 31 elements.
- **Moles and mass** both ways, from a formula or from a molar mass you already have.
- **Limiting reagent**: give the moles of each reactant and the coefficients, and it says which one runs
  out first and how many moles of product the equation can give.
- **Percentage yield** of the actual against the theoretical product.
- **Concentration** in mol/L, the moles in a given volume, and the volume of stock solution a dilution
  needs (`c1 V1 = c2 V2`).
- **Gas volume** at STP, 22.414 L a mole, both ways.
- Refusals: an unbalanced bracket, an element that is not in the table, a zero mass or volume, and text
  that is not a number all raise a clear message instead of a made-up answer.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - the element table, the formula reader and every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/stoich.test.mjs` - the suite.

## License

MIT, Amer Karim.