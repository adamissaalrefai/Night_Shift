# Week 1 Benchmark Registry

**Owner:** Nada - Playbook, Detection and Reporting Lead  
**Version:** v1.1
**Review date:** 2026-12-01 UTC

## Purpose

This registry records the runner artifacts received for Week 1 and separates valid within-set comparisons. Scores below are from Mina's reviewed v1.1 workbook; signatures are still pending.

## Comparable benchmark set

Mahmoud supplied a Llama/Mistral request pair for each task. For each pair, the embedded evidence and shared prompt body are identical; the model is the intended comparison variable.

| Test | Task | Llama request/output ID | Mistral request/output ID | Comparison status |
|---|---|---|---|---|
| TC-01 | Log analysis | `20261028-w1-log-analysis-llama31` | `20261028-w1-log-analysis-mistral7b` | Comparable; reviewed |
| TC-02 | Alert triage | `20261028-w1-alert-triage-llama31` | `20261028-w1-alert-triage-mistral7b` | Comparable; reviewed |
| TC-03 | Threat summarization | `20261028-w1-threat-summarization-llama31` | `20261028-w1-threat-summarization-mistral7b` | Comparable; reviewed |
| TC-04 | Report writing | `20261028-w1-report-writing-llama31` | `20261028-w1-report-writing-mistral7b` | Comparable; reviewed |
| TC-05 | IOC extraction | `20261028-w1-ioc-extraction-llama31` | `20261028-w1-ioc-extraction-mistral7b` | Comparable; reviewed; manifest hash discrepancy retained |

**Source branch:** `origin/week1/mahmoud-benchmark`  
**Request location:** `Requests/Ai-Requests/`  
**Output location:** `outputs/Ai-Outputs/`  
**Execution metadata recorded:** Ollama 0.40.11, context 8192, temperature 0.2, seed 42.

## Phi-3 trial set

Adam supplied Phi-3 trials for all five task types. They are valid raw trial artifacts but use different inputs and test IDs from TC-01 through TC-05; do not aggregate them into the Llama/Mistral model summary.

| Task | Trial request IDs | Trial status |
|---|---|---|
| Log analysis | `20261027-test-01-phi3` through `20261027-test-05-phi3` | Five trials; Evaluation Records absent |
| Alert triage | `20261027-triage-test-01-phi3` through `20261027-triage-test-03-phi3` | Three trials; Evaluation Records absent |
| Threat summarization | `20261027-test-06-phi3` | One trial; Evaluation Record absent |
| Report writing | `20261027-test-07-phi3` | One trial; Evaluation Record absent |
| IOC extraction | `20261027-test-08-phi3` | One trial; Evaluation Record absent |

**Source branch:** `origin/Adam/Week1`  
**Prompt location:** `week1/Prompts/`  
**Output location:** `week1/Outputs/`

## Required review actions

1. Score the ten comparable Llama/Mistral outputs against answer-key items with completed dataset references.
2. Append reviewer Evaluation Records to the Phi-3 trials, then score them as trials against their own input evidence.
3. Mina's v1.1 hallucination workbook records reviewed claims; do not silently change the raw outputs.
4. Do not compare average scores across the Llama/Mistral set and the Phi-3 trial set.
5. Publish a three-model ranking only if Phi-3 runs TC-01 through TC-05 unchanged.

## Reviewed result summary

| Set | Accuracy | Completeness | Usefulness | PASS / total | Interpretation |
|---|---:|---:|---:|---:|---|
| Mahmoud Llama | 3.0 | 3.2 | 2.8 | 0 / 5 | Better accuracy of the comparable pair; human validation remains mandatory. |
| Mahmoud Mistral | 2.2 | 3.4 | 2.4 | 0 / 5 | More complete on average, but more wrong/unsupported claims and one Critical error. |
| Adam Phi-3 trials | 1.8 | 1.9 | 1.8 | 0 / 11 | Separate trial set; do not compare its averages to Mahmoud's set. |

Adam also has eight Llama runs on the same inputs as eight Phi-3 trials. They may support an eight-run Llama-vs-Phi-3 comparison after full review, but not a three-model ranking because Mistral did not run those inputs.

## Benign-control validation (TR-04)

Mahmoud ran the shared benign SIEM-3107 scheduled-backup decoy on 2026-12-01 with the agreed settings (context 8192, temperature 0.2, seed 42). The requests have the same embedded input and input hash. Nada's human review confirms that both outputs choose the expected **Benign Activity / Low** verdict and do not recommend disruptive containment.

| Model | Request / output ID | Human review result | Scope limit |
|---|---|---|---|
| Llama 3.1 8B | `20261201-w2-tr04-benign-decoy-llama31` | Pass - correct benign classification | One alert control; not a replacement for full Week 2 scoring. |
| Mistral 7B | `20261201-w2-tr04-benign-decoy-mistral7b` | Pass - correct benign classification | One alert control; not a replacement for full Week 2 scoring. |
