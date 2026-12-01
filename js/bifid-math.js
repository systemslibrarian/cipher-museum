/* ==========================================================================
   bifid-math.js — pure logic for the bifid exhibit's 2004 Wichita case file,
   no DOM. Delastelle's bifid with a configurable 5×5 square, coordinate order
   (row/col or col/row) and an optional line period.
   Exposed on window.BifidMath (browser) and module.exports (Node/CI).

   Source for the Wichita square, conventions and test vectors:
   Jeanne Anderson, "Breaking the BTK Killer's Cipher," Cryptologia 37(3):
   204–209 (2013). https://doi.org/10.1080/01611194.2013.797047
   ========================================================================== */
(function (root) {
  "use strict";

  // A square is 25 cell labels read row by row. A label is a single letter
  // or several letters sharing one cell, written "J/K".
  function parseSquare(cells) {
    if (!Array.isArray(cells) || cells.length !== 25) throw new Error("A bifid square needs exactly 25 cells");
    return cells.map(function (c) { return String(c).toUpperCase(); });
  }

  // Textbook Polybius square: no keyword, I and J share a cell.
  var STANDARD_SQUARE = parseSquare([
    "A", "B", "C", "D", "E",
    "F", "G", "H", "I/J", "K",
    "L", "M", "N", "O", "P",
    "Q", "R", "S", "T", "U",
    "V", "W", "X", "Y", "Z"
  ]);

  // The square in the working notes (Anderson 2013): keyword PIANO, J and K
  // share a cell, X and Y share a cell, and Y also has a cell of its own.
  var RADER_SQUARE = parseSquare([
    "P", "I", "A", "N", "O",
    "B", "C", "D", "E", "F",
    "G", "H", "J/K", "L", "M",
    "Q", "R", "S", "T", "U",
    "V", "W", "X/Y", "Y", "Z"
  ]);

  var ROW_COL = "row/col";
  var COL_ROW = "col/row";

  function checkOrder(order) {
    if (order !== ROW_COL && order !== COL_ROW) throw new Error("Coordinate order must be 'row/col' or 'col/row'");
  }

  // Every cell index whose label contains the letter.
  function cellsFor(square, letter) {
    var out = [];
    for (var i = 0; i < 25; i++) if (square[i].split("/").indexOf(letter) !== -1) out.push(i);
    return out;
  }

  // The coordinate pair (1-based) written for a cell, in the chosen order.
  function coordsOf(index, order) {
    var row = Math.floor(index / 5) + 1, col = (index % 5) + 1;
    return order === COL_ROW ? [col, row] : [row, col];
  }

  function cellAt(first, second, order) {
    var row = order === COL_ROW ? second : first;
    var col = order === COL_ROW ? first : second;
    return (row - 1) * 5 + (col - 1);
  }

  // How a decrypted cell is written in a plaintext string: one letter as
  // itself, a shared cell in parentheses, e.g. "(J/K)".
  function cellText(label) {
    return label.indexOf("/") === -1 ? label : "(" + label + ")";
  }

  function lettersOnly(text) {
    return String(text).toUpperCase().replace(/[^A-Z]/g, "");
  }

  function lookup(square, letter) {
    var hits = cellsFor(square, letter);
    if (hits.length === 0) throw new Error("Letter " + letter + " is not in the square");
    if (hits.length > 1) throw new Error("Letter " + letter + " appears in more than one cell; its coordinates are ambiguous");
    return hits[0];
  }

  // Split into lines of `period` letters; a falsy period means one block.
  function blocks(letters, period) {
    if (!period) return [letters];
    if (!(period > 0) || Math.floor(period) !== period) throw new Error("Period must be a positive whole number");
    var out = [];
    for (var i = 0; i < letters.length; i += period) out.push(letters.slice(i, i + period));
    return out;
  }

  // Coordinates of each letter, the two coordinate lines, and the re-paired
  // sequence: the working an analyst would write out for one block.
  function encryptBlock(square, letters, order) {
    var pairs = letters.split("").map(function (ch) { return coordsOf(lookup(square, ch), order); });
    var top = pairs.map(function (p) { return p[0]; });
    var bottom = pairs.map(function (p) { return p[1]; });
    var stream = top.concat(bottom);
    var out = "", repaired = [];
    for (var i = 0; i < stream.length; i += 2) {
      repaired.push([stream[i], stream[i + 1]]);
      // A ciphertext letter must be one letter: a shared cell is written as
      // its first letter (either decrypts to the same cell).
      out += square[cellAt(stream[i], stream[i + 1], order)].split("/")[0];
    }
    return { text: out, pairs: pairs, top: top, bottom: bottom, repaired: repaired };
  }

  function decryptBlock(square, letters, order) {
    var stream = [];
    letters.split("").forEach(function (ch) {
      var p = coordsOf(lookup(square, ch), order);
      stream.push(p[0], p[1]);
    });
    var n = letters.length, out = "";
    for (var i = 0; i < n; i++) out += cellText(square[cellAt(stream[i], stream[n + i], order)]);
    return { text: out, stream: stream };
  }

  function options(opts) {
    opts = opts || {};
    var square = opts.square ? parseSquare(opts.square) : STANDARD_SQUARE;
    var order = opts.order || ROW_COL;
    checkOrder(order);
    return { square: square, order: order, period: opts.period || 0 };
  }

  // encrypt(text, {square, order, period}) -> ciphertext string.
  function encrypt(text, opts) {
    var o = options(opts);
    return blocks(lettersOnly(text), o.period)
      .map(function (b) { return encryptBlock(o.square, b, o.order).text; }).join("");
  }

  // decrypt(text, {square, order, period}) -> plaintext string; letters that
  // share a cell are written "(J/K)".
  function decrypt(text, opts) {
    var o = options(opts);
    return blocks(lettersOnly(text), o.period)
      .map(function (b) { return decryptBlock(o.square, b, o.order).text; }).join("");
  }

  // Full working for one block, for the exhibit's step-by-step display.
  function encryptSteps(text, opts) {
    var o = options(opts);
    return encryptBlock(o.square, lettersOnly(text), o.order);
  }

  // The 2004 ciphertext as received, and the analyst's four assumptions.
  // Each true value is what the working notes show Rader actually did.
  var WICHITA = {
    received: "GBSOAP7-TNLTRDEITBSFAV14",
    first: "GBSOAP",
    firstCorrected: "GBSOAPP",
    second: "TNLTRDEITBSFAV",
    lineLength: 10,
    plaintexts: ["PJ PIANO", "LET BEATTIE KNOW"]
  };

  // assumptions: { raderSquare, colRow, restoreP, lineBreak } (booleans).
  function analyse(assumptions) {
    var a = assumptions || {};
    var opts = { square: a.raderSquare ? RADER_SQUARE : STANDARD_SQUARE, order: a.colRow ? COL_ROW : ROW_COL };
    var first = decrypt(a.restoreP ? WICHITA.firstCorrected : WICHITA.first, opts);
    var second = decrypt(WICHITA.second, {
      square: opts.square, order: opts.order, period: a.lineBreak ? WICHITA.lineLength : 0
    });
    var firstReads = first === "P(J/K)PIANO";
    var secondReads = second === "LETBEATTIE(J/K)NOW";
    return { first: first, second: second, firstReads: firstReads, secondReads: secondReads, solved: firstReads && secondReads };
  }

  var api = {
    STANDARD_SQUARE: STANDARD_SQUARE,
    RADER_SQUARE: RADER_SQUARE,
    ROW_COL: ROW_COL,
    COL_ROW: COL_ROW,
    WICHITA: WICHITA,
    parseSquare: parseSquare,
    cellsFor: cellsFor,
    encrypt: encrypt,
    decrypt: decrypt,
    encryptSteps: encryptSteps,
    analyse: analyse
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BifidMath = api;
})(typeof window !== "undefined" ? window : this);
