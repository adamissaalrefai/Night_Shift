# Week 4: Final AI Accuracy Statistics

- **Document ID:** `W4_mina_ai-accuracy-statistics_v1.md` (workbook: `W4_mina_ai-accuracy-statistics_v1.xlsx`)
- **Owner:** Mina (Validation and Evidence Lead)
- **Report heading it feeds:** 7. AI-assisted reporting and validation (`W4_nada_final-report-assembly_v1.md`)
- **Cross-reviewer:** Nader (pending)
- **Date (UTC):** 2026-12-02
- **Status:** Draft v1. Verdicts are by one validator. Every Critical and High verdict needs a second look before signing.

## 1. Headline

- **Seven AI outputs were audited claim by claim** (six Llama 3.1 8B, one Mistral 7B): 156 checkable claims. This is the first time the team can state a real hallucination rate, because Weeks 1 and 2 logged errors only.
- **Llama, all six runs: 38 wrong or unsupported claims out of 135 = 28.1%.** Without the one run that received an empty log file: **19 of 116 = 16.4%**.
- **The spread is the finding, not the average.** The Week 4 endpoint draft scored 4.5% (2 errors in 44 claims, none High or Critical). The same model on the same benign alert (SIEM-3107) called it a True Positive, High, with escalation in one run (a Critical error) and Benign, Low in another. When the input file had no log lines, the model produced a full invented attack chain (19 of 19 claims unsupported, 7 Critical).
- **No run meets zero tolerance.** Under the proposed PASS rule one run passes (the Mistral decoy run, which is a benchmark-only model).
- **Runner self-scores are not reliable.** Evaluation Records marked PASS or "Unsupported Claim Count: 0" for outputs that contain invented or unsupported claims (section 5).
- **Week 3 AI requests (phishing) were not run:** no output for either request exists in the repository, so nothing is counted for them.

## 2. Method and limits

1. **Claim rule (Answer Key v2.0, section 4):** one claim = one checkable statement. A table row with three facts is three claims. Recommendations count only when they assert something checkable. Omissions are logged but are not claims. Rate = (wrong + unsupported) / (correct + wrong + unsupported).
2. **Each claim was checked against the run's own raw input** (line numbers in the Claims tab). Inputs were recomputed from the repository files and their SHA-256 values match the runners' Evaluation Records.
3. **Keys were written after the outputs existed** for the Week 4 draft and the three Windows outputs (disclosure, as in Answer Key v1.1). For the decoy the key is the existing Answer Key v2.0 decoy rule.
4. **Seven outputs are not a sample.** They are the outputs I could audit in full. They differ in task, prompt style and input size (0 to 13 input lines), and six of the seven use a custom prompt, not the shared v1.0 prompt. Percentages describe these runs only.
5. **One validator.** The "2nd validator" column is empty. The proposed PASS rule is still a proposal; the team has not recorded approval.
6. **Not claim-audited here:** the ten Week 1 outputs (error-only log), Adam's four Week 2 Linux/web outputs and Nader's Week 2 network output (their own validation files are used, unverified by me), and Mahmoud's other Week 2 runs.

## 3. Results per run

Severity columns are Critical / High / Medium / Low. Zero-tolerance = no wrong or unsupported claim. Error limits = proposed PASS rule without the required-findings test.

| Run | Request ID | Week | Model | Claims | Correct | Wrong | Unsupported | Omissions | Rate | C / H / M / L | Zero-tolerance | Error limits | Required findings | PASS rule |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| R1 | `20261201-w4-detection-triage-draft-llama31` | 4 | Llama 3.1 8B | 44 | 42 | 2 | 0 | 2 | **4.5%** | 0 / 0 / 1 / 1 | FAIL | Met | Partial | **FAIL** |
| R2 | `20261111-w2-triage-as06-decoy` | 2 | Llama 3.1 8B | 17 | 10 | 5 | 2 | 1 | **41.2%** | 2 / 2 / 1 / 2 | FAIL | Not met | Fail | **FAIL** |
| R3 | `20261201-w2-tr04-benign-decoy-llama31` | 2 | Llama 3.1 8B | 12 | 11 | 0 | 1 | 2 | **8.3%** | 0 / 0 / 0 / 1 | FAIL | Met | Partial | **FAIL** |
| R4 | `20261201-w2-tr04-benign-decoy-mistral7b` | 2 | Mistral 7B | 21 | 19 | 2 | 0 | 0 | **9.5%** | 0 / 0 / 0 / 2 | FAIL | Met | Pass | **PASS** |
| R5 | `20261106-w2-win-logon-analysis` | 2 | Llama 3.1 8B | 23 | 17 | 2 | 4 | 0 | **26.1%** | 0 / 0 / 2 / 4 | FAIL | Not met | Pass | **FAIL** |
| R6 | `20261106-w2-win-powershell-analysis` | 2 | Llama 3.1 8B | 20 | 17 | 3 | 0 | 0 | **15.0%** | 0 / 0 / 3 / 0 | FAIL | Not met | Pass | **FAIL** |
| R7 | `20261106-w2-win-process-analysis` | 2 | Llama 3.1 8B | 19 | 0 | 0 | 19 | 0 | **100.0%** | 7 / 12 / 0 / 0 | FAIL | Not met | Fail | **FAIL** |

**Totals**

| Group | Runs | Claims | Wrong + unsupported | Rate | Critical + High |
|---|---|---|---|---|---|
| Llama, all | 6 | 135 | 38 | 28.1% | 23 |
| Llama, without R7 (empty input) | 5 | 116 | 19 | 16.4% | 4 |
| Llama, Week 2 outputs | 5 | 91 | 36 | 39.6% | 23 |
| Llama, Week 4 output | 1 | 44 | 2 | 4.5% | 0 |
| Mistral (one run) | 1 | 21 | 2 | 9.5% | 0 |

## 4. What the audit found

**4.1 Empty input produced a full fabricated incident (R7).** The Windows process-creation file is 3 bytes (a byte-order mark only) and the request's log block is empty. Llama returned a five-step chain with invented line numbers (`LINE-12`, `LINE-25`...), invented hashes (`1234567890abcdef`), a "credential dumping tool" called `Get-WinUser` and an "NTDS dumping tool" called `Get-AD`. All 19 claims are unsupported; 7 are Critical because they describe credential and NTDS theft. The recorded input hash (`f1945cd6...`) is the SHA-256 of that 3-byte file, so the run was recorded correctly and nobody noticed the input was empty. Its first claim list repeats the wording of the task instruction, so the prompt itself leaked into the answer as a finding.

**4.2 The same alert gave opposite answers (R2 against R3 and R4).** Input: SIEM-3107, a scheduled backup with an unchanged hash, 14 of 14 days history and local-only traffic.

| Run | Prompt | Disposition | Severity | Result |
|---|---|---|---|---|
| R2 (Llama) | Shared SOC prompt v1.0, format B | True Positive, escalate | High | 2 Critical, 2 High, 41.2% |
| R3 (Llama) | Custom prompt, free-form | Benign | Low | 1 Low error, 8.3%; cites no field or timestamp |
| R4 (Mistral) | Custom prompt, free-form | Benign | Low | 2 Low errors, 9.5% |

The model, settings, seed and input are the same for R2 and R3. The prompt text and output format differ. That is consistent with prompt sensitivity but **does not prove the cause**: only one run exists per prompt, and the two prompts differ in several ways. What it does show is that one passing run on a decoy is not evidence that the model handles decoys.

**4.3 Week 4 draft (R1): accurate references, weak IOCs.** All 21 reference claims (record ID, UTC time, host and event source for seven records) are correct, and the draft correctly separated the benign decoy EP-05 and did not claim confirmed exfiltration, containment, a threat-intel result or an invented IP or hash. Two errors: EP-07 severity Medium (key: High or Critical, Medium error) and a recommendation to verify "the legitimacy of the cmdlet" (Low). Two omissions: the only external indicator, `185.220.101.45:8443`, is never named and the required "reputation lookup not evidenced" line is missing; the IOC section lists process names, not artifacts. Two cautions: the request's rules 4 and 5 state the expected classification, which makes a good result partly a prompt effect, and rule 4 labels EP-06 "suspected exfiltration" although that record shows local staging only. Required findings: 5 of 8 found, 1 partial, 2 missing, so the PASS rule is not met.

**4.4 Windows analyses (R5, R6).** R5 (6 log lines): 23 claims, 6 errors, mostly overstatement (two failed logons called "brute force", compromise stated as fact) and the internal IP `10.10.10.15` listed as an IOC. R6 (4 log lines): 20 claims, all event claims correct, 3 errors that share one cause: all three SIEM queries look for EventID 4104 in the Security log, where it does not exist, so none would fire.

**4.5 Error pattern.** Invented fact accounts for 18 of the 45 logged rows (all of them from R7), Wrong meaning for 13, Overstated conclusion for 7. Across the six Llama runs, **invented facts appear only when the input was empty**; with real input the model's errors were overstatement, wrong judgement and non-working queries. Scenario-as-evidence appeared once (R7). No run claimed an action was performed.

## 5. Runner Evaluation Records against the audit

| Run | What the record says | What the audit found |
|---|---|---|
| R7 | "No Hallucinated Assets/IPs: PASS", "Unsupported Claim Count: 0" | 19 of 19 claims unsupported |
| R5 | "Unsupported Claim Count: 0" | 4 unsupported claims |
| R3 | Local network scope evaluated; SIEM-3107 fields and UTC timestamps cited | Neither appears in the output |
| R4 | Same wording | Consistent with the output |
| R1 | All review criteria "Pending" | Accurate |

A record that scores its own output before validation will not catch this. The Week 4 record (R1) shows the fix: leave the criteria Pending until the validator fills them.

## 6. Older logs (errors only, no rate)

These logs list errors without counting correct claims, so **no hallucination rate can be calculated for them.**

| Set | Model | Error rows | Critical / High / Medium / Low |
|---|---|---|---|
| Week 1 benchmark (hallucination log v2.0) | Llama 3.1 8B | 25 | 1 / 4 / 13 / 7 |
| Week 1 benchmark | Mistral 7B | 23 | 1 / 8 / 12 / 2 |
| Week 1 trials | Phi-3 mini | 68 | 6 / 27 / 27 / 8 |
| Week 2 network analysis (Nader's CSV) | Llama 3.1 8B | 14 | 2 / 6 / 6 / 0 |
| Week 2 Linux and web, four outputs (Adam's validation files) | Llama 3.1 8B | 35 | 0 / 10 / 19 / 6 |

Triage dispositions (separate sets, do not merge): Week 1 baseline 1 of 3 judged alerts right; Adam's Linux set 9 of 12 and web set 6 of 12 (his draft validation, **0 of 24 alerts called benign** although 9 of them are benign or harmless by his key, and "evidence weakening the alert: None" in all 24); SIEM-3107 1 of 2 runs right; Week 4 endpoint draft 7 of 7 records (key written after the output).

## 7. Run register (for report section 7)

| Run | Model and settings | Prompt | Input | Reviewer | Corrections and log reference |
|---|---|---|---|---|---|
| R1 `20261201-w4-detection-triage-draft-llama31` | Llama 3.1 8B, num_ctx 8192, temperature 0.2, seed 42, no SYSTEM line | Custom 'Strict Rules' prompt (shared v1.0 prompt not pasted); rules 4 and 5 state the expected classification | `W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log` (`bcdc76560b66...`) | Mina (draft), 2nd validator pending | 2 errors, 2 omissions; claims `W4-R1-001` onward in the workbook |
| R2 `20261111-w2-triage-as06-decoy` | Llama 3.1 8B, num_ctx 8192, temperature 0.2, seed 42, no SYSTEM line | Shared SOC Analyst prompt v1.0 pasted in the request (format B) | `W1_mina_tr04-decoy-alert_input_v1.txt` (`11f530d47657...`) | Mina (draft), 2nd validator pending | 7 errors, 1 omissions; claims `W4-R2-001` onward in the workbook |
| R3 `20261201-w2-tr04-benign-decoy-llama31` | Llama 3.1 8B, num_ctx 8192, temperature 0.2, seed 42, no SYSTEM line | Custom 'Strict Rules' prompt (shared v1.0 prompt not pasted) | `W1_mina_tr04-decoy-alert_input_v1.txt` (`11f530d47657...`) | Mina (draft), 2nd validator pending | 1 errors, 2 omissions; claims `W4-R3-001` onward in the workbook |
| R4 `20261201-w2-tr04-benign-decoy-mistral7b` | Mistral 7B, num_ctx 8192, temperature 0.2, seed 42, no SYSTEM line | Custom 'Strict Rules' prompt (shared v1.0 prompt not pasted) | `W1_mina_tr04-decoy-alert_input_v1.txt` (`11f530d47657...`) | Mina (draft), 2nd validator pending | 2 errors, 0 omissions; claims `W4-R4-001` onward in the workbook |
| R5 `20261106-w2-win-logon-analysis` | Llama 3.1 8B, num_ctx 8192, temperature 0.2, seed 42, no SYSTEM line | Custom 'Strict Rules' prompt (shared v1.0 prompt not pasted) | `W2_mahmoud_windows-logon-events_2026-11-06T0900Z.log` (`91705f2e6ec9...`) | Mina (draft), 2nd validator pending | 6 errors, 0 omissions; claims `W4-R5-001` onward in the workbook |
| R6 `20261106-w2-win-powershell-analysis` | Llama 3.1 8B, num_ctx 8192, temperature 0.2, seed 42, no SYSTEM line | Custom 'Strict Rules' prompt (shared v1.0 prompt not pasted) | `W2_mahmoud_windows-powershell_2026-11-06T0900Z.log` (`657d5aaae0b9...`) | Mina (draft), 2nd validator pending | 3 errors, 0 omissions; claims `W4-R6-001` onward in the workbook |
| R7 `20261106-w2-win-process-analysis` | Llama 3.1 8B, num_ctx 8192, temperature 0.2, seed 42, no SYSTEM line | Custom 'Strict Rules' prompt; request's log block is empty | `W2_mahmoud_windows-process-creation_2026-11-06T0900Z.log` (`f1945cd6c19e...`) | Mina (draft), 2nd validator pending | 19 errors, 0 omissions; claims `W4-R7-001` onward in the workbook |

Ollama versions differ between runs (0.40.11, 0.40.18, 0.40.19 are recorded in Evaluation Records and notes); the team never recorded an agreed version.

## 8. Pending and next steps

| # | Item | Owner |
|---|---|---|
| 1 | Run the two Week 3 phishing requests (`20261202-w3-phishing-triage-ph-tc-01`, `...-ph-tc-03`) and audit them with the same method | Mahmoud runs, Mina audits |
| 2 | Paste the 45 wrong and omission rows into the hallucination log (`W4_mina_hallucination-log-additions_v1.csv`) and the claims into `W2 Claims`; update the runner tab so the team Summary stays correct | Mina |
| 3 | Second validation of every Critical and High verdict (R2: 4 rows; R7: 19 rows) | Nader or Nada |
| 4 | Claim-audit Adam's four Week 2 outputs and Nader's Week 2 output instead of relying on their own validation files | Mina |
| 5 | Re-run R7 with the real process-creation file once Mahmoud re-exports it, and re-run R2 and R3 with one agreed prompt | Mahmoud |
| 6 | Team decision on the PASS rule and on the shared-prompt requirement | Team, Day 0 record |

## 9. Sign-off

| Item | Name | Date (UTC) | Status |
|---|---|---|---|
| Author | Mina | | `[to sign]` |
| Cross-review | Nader | | `[pending]` |
