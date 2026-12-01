# Week 1 - AI Accuracy Review

**Owner:** Nada - Playbook, Detection and Reporting Lead  
**Version:** v1.2
**Status:** Scoring incorporated from Mina's v1.1 cross-review; final author/reviewer signatures remain pending.
**Review scope:** Llama 3.1 8B Instruct (primary), Mistral 7B, and Phi-3 Mini on the five agreed Week 1 tasks.

## Purpose

Document whether the local models produce accurate, complete, useful, and evidence-traceable SOC assistance under the agreed benchmark settings. This review does not treat AI output as incident evidence.

## Fixed comparison conditions

- Context size: 8192 tokens
- Temperature: 0.2
- Seed: 42
- Ollama version: 0.40.11 for the Mahmoud benchmark set; Nader's privacy test records 0.40.13. A single team version is not yet recorded.
- Shared SOC prompt: template v1.0 pasted into every request
- Modelfile: no `SYSTEM` line
- Same test input and settings for the Llama/Mistral comparison only. Phi-3 inputs differ and are reviewed separately.

## Evidence sources for this review

| Source | Required state |
|---|---|
| Llama/Mistral requests and outputs | Ten received from `origin/week1/mahmoud-benchmark`; five matched task pairs |
| Phi-3 requests and outputs | Eleven trial runs received from `origin/Adam/Week1`; five task types covered |
| Mina's answer key | v1.1 received; dataset references are filled; Nader cross-review is still requested |
| Mina's scoring rubric | v1.1 received; reviewed Week 1 scores available |
| Hallucination log | v1.1 received; 116 reviewed rows recorded (43 Mahmoud-set; 73 Adam-set) |

## Results summary

| Model | Tests completed / 5 | Mean accuracy | Mean completeness | Mean usefulness | Automatic failures | Overall finding |
|---|---:|---:|---:|---:|---:|---|
| Llama 3.1 8B Q4_K_M | 5 of 5 | 3.0 | 3.2 | 2.8 | 6 wrong / 7 unsupported; 0 critical | Directly comparable with Mistral; ahead on accuracy but all five runs fail the zero-tolerance gate |
| Mistral 7B | 5 of 5 | 2.2 | 3.4 | 2.4 | 16 wrong / 5 unsupported; 1 critical | Directly comparable with Llama; slightly higher completeness but lower accuracy |
| Phi-3 Mini | 5 task types, 11 trials | 1.8 | 1.9 | 1.8 | 0 of 11 pass | Separate trial set; never include in a three-model ranking |

## Required analysis after scoring

1. Identify the best-performing model per task, based on Mina's score records.
2. Record recurring omissions, unsupported claims, incorrect evidence references, and scenario-versus-evidence confusion.
3. Record whether any output failed automatically: invented evidence, unapproved sensitive-data handling, or missing task format.
4. Compare the models only where the same test input and fixed settings were used.
5. Add every observed hallucination to the shared hallucination log with: AI claim, source log line, correct/wrong, error type, and severity.
6. Recommend prompt/template changes only when supported by the benchmark results; version any approved template change.

## Findings and actions

### Strengths

Execution coverage exists for all five tasks. Mahmoud's Llama/Mistral task pairs use identical embedded evidence and prompt bodies, which supports a fair two-model comparison once scored.

### Accuracy and evidence-traceability failures

All ten Mahmoud benchmark outputs fail the zero-tolerance PASS/FAIL gate, so PASS/FAIL alone does not rank the models. Llama is preferable on this small, one-run-per-task set because it has fewer wrong/unsupported claims and no critical error; this is not approval for unsupervised use. Adam's raw Phi-3 outputs still lack the mandatory Evaluation Record. Confirmed Phi-3 errors include externalizing an internal login, an invalid ATT&CK mapping, degenerate invented timeline events, a nonexistent user/IP, and false accusations against benign IPs.

### Prompt or process improvements

Keep seed 42, the no-SYSTEM Modelfile rule, and the pasted shared prompt. Standardize new work to lowercase `/ai-requests` and `/ai-outputs`. Do not publish a three-model ranking until Phi-3 is rerun on the five Llama/Mistral requests.

### Week 2 recommendation

Use Llama 3.1 8B only as the agreed operational drafting model and only with human validation. Retain the request queue, evidence manifest, Evaluation Record, Mina's answer key, and hallucination log for every Week 2 AI-assisted finding. A benign control must be run on Llama and Mistral before any claim about false-positive resistance.

## Final approval

| Item | Reviewer | Status | Date UTC |
|---|---|---|---|
| Benchmark execution inventory complete | Nada | Complete | 2026-10-31 |
| Scores and answer-key comparison complete | Mina / Nader | Evidence complete; signatures pending | `[pending]` |
| Accuracy review cross-reviewed | Mina | Accept with corrections incorporated; signature pending | `[pending]` |
| Week 1 review accepted | Team | Pending | `[pending]` |

## Completion criteria

- Mina fills dataset references in the answer key and scores the comparable Llama/Mistral set.
- Nada or Mina appends reviewer Evaluation Records to Phi-3 trials before scoring them.
- The hallucination log records all discovered errors.
- Mina cross-reviews this review.
- A three-model ranking remains intentionally absent unless identical-input Phi-3 runs are supplied.
