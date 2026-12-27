# Solver models

`word-model.json` holds word, word-pair and sentence-start counts from the
English prose paragraphs of the exhibit pages in `ciphers/`, with a text hash
per page. `solvers/workbench.js` uses it to put recovered Swagman rows in
order. It is a snapshot: rebuild it deliberately with
`npm run build:solver-word-model`, then rerun `npm run eval:workbench-solver`,
because the evaluation report records its hash.

No corpus record, evaluation fixture or key is read by the builder.
`tests/test-workbench-solver.js` fails if the model links six or more words of
any blind sentence frame.
