# Week 1 - Nada Cross-Review Resolution

- **Owner:** Nada
- **Reviewer source:** Mina `W1_mina_cross-review-nada-deliverables_v1.md`, branch `mina-week1`
- **Date:** 2026-12-01 UTC

## Incorporated

- Accuracy review and registry now carry the reviewed scores: Llama `3.0/3.2/2.8`, Mistral `2.2/3.4/2.4`, and separate Phi-3 trial scores `1.8/1.9/1.8` for accuracy/completeness/usefulness.
- The documents retain the rule that there is no three-model ranking because input sets differ.
- The registry now records the separate eight-run Adam Llama/Phi-3 comparable subset.
- The zero-tolerance gate outcome (all Mahmoud-set runs fail) and the reason it does not by itself rank the models are recorded.

## Still blocked by source artifacts or team decisions

| Item | Why it cannot be closed by Nada alone | Owner |
|---|---|---|
| Add the benign TR-04 run to Llama and Mistral | **Closed:** Mahmoud ran both models on unchanged TR-04 input/settings; Nada's output review confirms Benign/Low results. | Mahmoud / Nada |
| Correct TC-05 manifest hash | **Closed:** Mahmoud corrected both TC-05 request manifests to `70de7ad1...b23eb2ca`. | Mahmoud |
| Add Evaluation Records to Adam Phi-3 raw outputs | Requires a reviewer to validate each output; raw outputs must not be silently edited | Adam and Mina |
| Attach Adam raw evidence and answer-key files | **Closed for Week 2:** Adam's raw logs and four answer keys are now present on `origin/Adam/Week1`; request metadata paths still need cleanup. | Adam |
| Test Nader threat/report prompt modules on Llama | No matching Llama runs use those modules | Nader |
| Confirm one Ollama version and runner schedule | Team decision, not a documentation inference | Mahmoud, Adam, Nader, Nada |

Nada will mark the Week 1 documents `_final` only after the remaining reviewer signatures and applicable source corrections are committed.
