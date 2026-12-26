# Solver Interface (v0.2)

All solvers must export a `solve(record)` function that takes a cipher record (as parsed from JSON) and returns an object:

```
{
  plaintext: "...",   // Decoded plaintext
  score: 0.0,          // Numeric score (higher is better)
  details: "..."       // Optional explanation
}
```

Solvers must not use blind set records for training or tuning.

## Example

```
module.exports.solve = function(record) {
  // ...solver logic...
  return {
    plaintext: "...",
    score: 0.0,
    details: "..."
  };
};
```

Place solvers in this directory. `workbench.js` is a working solver for
twelve of the ciphers added in corpus v0.9; see its
[measured baseline](../docs/WORKBENCH_SOLVER_BASELINE.md). `hillclimb.js` and
`anneal.js` are interface placeholders that return the ciphertext unchanged, so
their scores show the floor and not the strength of those methods.

Solvers should read only `cipher_type` and `ciphertext`. The runner passes the
whole record, including the answer, so a solver that reads other fields is not
measuring cryptanalysis.
