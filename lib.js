// Amer Karim Stoichiometry Lab - formula masses, moles, limiting reagent, yield and solution concentration (no DOM)
(function (root) {
  'use strict';

  // Relative atomic masses the Egyptian course sheet uses, to the precision it gives them
  var ELEMENTS = {
    H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20,
    Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40,
    Cr: 52, Mn: 55, Fe: 56, Ni: 59, Cu: 63.5, Zn: 65, Br: 80, Ag: 108, I: 127, Ba: 137, Pb: 207
  };

  var MOLAR_VOLUME_STP = 22.414; // litres per mole at 273.15 K and 101325 Pa

  function pos(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }

  // Read a formula such as H2SO4, Ca(OH)2 or Al2(SO4)3 and return how many of each element it holds
  function parseFormula(formula) {
    var text = String(formula || '').replace(/\s+/g, '');
    if (!text) throw new Error('اكتب صيغة كيميائية');
    var i = 0;

    function readGroup() {
      var counts = {};
      function add(sym, n) { counts[sym] = (counts[sym] || 0) + n; }
      while (i < text.length) {
        var ch = text[i];
        if (ch === '(') {
          i++;
          var inner = readGroup();
          if (text[i] !== ')') throw new Error('قوس مش مقفول في ' + text);
          i++;
          var mult = readNumber();
          Object.keys(inner).forEach(function (k) { add(k, inner[k] * mult); });
        } else if (ch === ')') {
          return counts;
        } else if (/[A-Z]/.test(ch)) {
          var sym = ch;
          i++;
          while (i < text.length && /[a-z]/.test(text[i])) { sym += text[i]; i++; }
          if (!ELEMENTS[sym]) throw new Error('العنصر ' + sym + ' مش في الجدول');
          add(sym, readNumber());
        } else {
          throw new Error('حرف مش متوقع في الصيغة: ' + ch);
        }
      }
      return counts;
    }

    function readNumber() {
      var start = i;
      while (i < text.length && /[0-9]/.test(text[i])) i++;
      if (start === i) return 1;
      var n = Number(text.slice(start, i));
      if (n <= 0) throw new Error('العدد في الصيغة لازم يكون أكبر من صفر');
      return n;
    }

    var counts = readGroup();
    if (i !== text.length) throw new Error('الصيغة ' + text + ' مش مظبوطة');
    return counts;
  }

  // Relative formula mass from the counts, and straight from the formula text
  function massFromCounts(counts) {
    var total = 0;
    Object.keys(counts).forEach(function (sym) {
      if (!ELEMENTS[sym]) throw new Error('العنصر ' + sym + ' مش في الجدول');
      total += ELEMENTS[sym] * counts[sym];
    });
    return total;
  }
  function molarMass(formula) {
    var m = massFromCounts(parseFormula(formula));
    if (!(m > 0)) throw new Error('الصيغة ' + formula + ' مفيهاش ذرات معروفة');
    return m;
  }

  function molesFromMass(massG, formulaOrM) {
    var M = typeof formulaOrM === 'number' ? pos(formulaOrM, 'M') : molarMass(formulaOrM);
    return pos(massG, 'الكتلة') / M;
  }
  function massFromMoles(moles, formulaOrM) {
    var M = typeof formulaOrM === 'number' ? pos(formulaOrM, 'M') : molarMass(formulaOrM);
    return pos(moles, 'عدد المولات') * M;
  }

  // Which reactant runs out first, and how much product the balanced equation can give
  function limitingReagent(molesA, coefA, molesB, coefB, coefProduct) {
    var a = pos(molesA, 'مولات A'), ca = pos(coefA, 'معامل A');
    var b = pos(molesB, 'مولات B'), cb = pos(coefB, 'معامل B');
    var cp = pos(coefProduct, 'معامل الناتج');
    var extentA = a / ca;
    var extentB = b / cb;
    var extent = Math.min(extentA, extentB);
    var limiting = extentA < extentB ? 'A' : (extentB < extentA ? 'B' : 'both');
    return { limiting: limiting, extent: extent, productMoles: extent * cp, extentA: extentA, extentB: extentB };
  }

  function percentYield(actual, theoretical) {
    return pos(actual, 'الناتج الفعلي') / pos(theoretical, 'الناتج النظري') * 100;
  }

  function concentration(moles, volumeL) {
    return pos(moles, 'عدد المولات') / pos(volumeL, 'الحجم');
  }
  function molesInSolution(conc, volumeL) {
    return pos(conc, 'التركيز') * pos(volumeL, 'الحجم');
  }
  // c1 V1 = c2 V2 for dilution: what volume of the stock solution you need
  function dilutionVolume(c1, c2, v2) {
    return pos(c2, 'c2') * pos(v2, 'V2') / pos(c1, 'c1');
  }

  function gasVolumeAtSTP(moles) {
    return pos(moles, 'عدد المولات') * MOLAR_VOLUME_STP;
  }
  function molesFromGasVolumeAtSTP(litres) {
    return pos(litres, 'الحجم') / MOLAR_VOLUME_STP;
  }

  // Mass of one element inside a formula, as a fraction of the formula mass
  function elementPercent(formula, symbol) {
    var counts = parseFormula(formula);
    if (!counts[symbol]) throw new Error('العنصر ' + symbol + ' مش موجود في ' + formula);
    var total = massFromCounts(counts);
    return ELEMENTS[symbol] * counts[symbol] / total * 100;
  }

  var api = {
    ELEMENTS: ELEMENTS,
    MOLAR_VOLUME_STP: MOLAR_VOLUME_STP,
    parseFormula: parseFormula,
    massFromCounts: massFromCounts,
    molarMass: molarMass,
    molesFromMass: molesFromMass,
    massFromMoles: massFromMoles,
    limitingReagent: limitingReagent,
    percentYield: percentYield,
    concentration: concentration,
    molesInSolution: molesInSolution,
    dilutionVolume: dilutionVolume,
    gasVolumeAtSTP: gasVolumeAtSTP,
    molesFromGasVolumeAtSTP: molesFromGasVolumeAtSTP,
    elementPercent: elementPercent
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Stoich = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);