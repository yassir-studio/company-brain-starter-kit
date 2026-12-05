# Evaluation suite

Twelve scenarios are included: E01–E10 for human/AI evaluation, E11 cross-client and E12 deferred Cervo integration. JSON specifications are paired with expected-result Markdown. `fixtures/fictional-record-ids.json` maps semantic labels to stable UUIDs. `rubrics/README.md` explains grading. The mechanical suite is in `cli/tests/`.

From a fictional workspace, run `node .starter-kit/brain.mjs report` and use `brain_digest` in your result. Copy `result-template.json` to `evaluations/results/`, fill each criterion ID and evidence, and run `node .starter-kit/brain.mjs score-evaluation --scenario evaluations/scenarios/E03.json --result evaluations/results/E03.json`. Replace template values and adapt the criterion array to the scenario. The CLI checks schema, snapshot and criterion inventory. Observed external client results remain pending.
