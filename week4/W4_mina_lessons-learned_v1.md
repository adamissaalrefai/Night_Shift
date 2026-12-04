# Week 4: Lessons Learned and Improvement Plan

- **Document ID:** `W4_mina_lessons-learned_v1.md`
- **Owner:** Mina (Validation and Evidence Lead)
- **Report heading it feeds:** 8. Lessons learned and improvement plan (`W4_nada_final-report-assembly_v1.md`)
- **Cross-reviewer:** Nader (pending)
- **Date (UTC):** 2026-12-02
- **Status:** Draft v1. Every lesson cites evidence in the repository. Owners and target dates are **proposals** for each owner to confirm. Targets marked "proposed" are my suggestions, not team decisions.
- **Basis:** `W4_mina_ai-accuracy-statistics_v1.md` (claim audit of seven AI outputs), `W4_mina_incident-timeline_v1.md`, the Week 3 phishing test (`W3_mina_phishing-test-results_v1.md`), and the Week 1 to 4 files of all five members.

## 1. Summary

The team built a working pipeline (shared prompts, request queue, one model, validation log, SOAR playbooks with approval gates). The evidence shows where it breaks: **the inputs and the process around the model failed more often than the model's wording did.** An empty log file produced a fabricated attack; the same benign alert got opposite verdicts under two prompts; runner self-scores passed outputs that contained invented claims; and the evidence sets disagree on dates and attacker addresses.

NIST/SANS phases are tagged on each lesson. The incident itself is a simulation, so "lessons" about containment and recovery are about the plan and the evidence, not about actions performed. No containment, eradication or recovery action is recorded in any file.

## 2. What worked

| # | What worked | Evidence | Keep doing |
|---|---|---|---|
| W-1 | **Cross-source corroboration.** Five events in the 2026-11-06 episode are recorded by three or four independent sources within one second (PowerShell, firewall, Suricata, Zeek). That set gives the most reliable timeline. | Timeline B-02, B-03, B-06, B-08, B-11 | Collect endpoint and network evidence for every stage |
| W-2 | **Fixed formats make validation possible.** The Week 4 draft cited record IDs and UTC times for all seven records and every reference claim was correct (21 of 21). | Statistics R1 | Keep format B and record-ID citation |
| W-3 | **Explicit approval gates.** Nader's matrix and the phishing mock run kept every change action at `PENDING_APPROVAL`; no run claimed an action was performed (0 of 156 claims). | Matrix section 4; Week 3 test T5 | Keep the "AI drafts, human approves" rule |
| W-4 | **Honest limits in the human sections.** Mahmoud's Week 4 section calls EP-06 and EP-07 "suspected", says the archive was not inspected and no live containment happened. | `W4_mahmoud_detection-and-triage_v1.md` section 6 | Use the same wording in the final report |
| W-5 | **A benign control exposed a real failure.** Without SIEM-3107 the team would not have seen the Critical error in R2 or the 0-of-24 benign rate in Adam's sets. | Statistics sections 4.2 and 6 | Put one benign alert in every triage set |

## 3. What failed, and the fix

Each fix has a measure so the next run can be checked.

| # | Phase | What happened (evidence) | Why it matters | Fix | Measure (proposed) | Owner | Target |
|---|---|---|---|---|---|---|---|
| L-1 | Detection and analysis | **An empty input file produced a full invented incident.** The process-creation file is 3 bytes; the request's log block is empty; Llama returned a macro, credential-dumping and NTDS chain with invented line numbers and hashes (19 of 19 claims unsupported, 7 Critical). The recorded hash was correct; nobody noticed the file had no lines. | A fabricated credential-theft story would send a real response the wrong way. | Add to the request template: input line count and a pre-run check (size above 3 bytes, at least one line, hash not equal to the empty or BOM-only hash). The runner stops if the check fails. | 0 runs with zero-line input | Mahmoud (runner), Nada (template) | Before next run; Day 6 |
| L-2 | Detection and analysis | **One alert, opposite verdicts.** SIEM-3107 (scheduled backup): shared prompt gave True Positive, High, escalate (2 Critical, 2 High errors); a custom prompt gave Benign, Low. Cause not isolated: one run per prompt. | A single passing run does not show the model handles benign alerts. A SOAR step that trusts one run could escalate or suppress wrongly. | Run every decoy at least three times per prompt version and report all results. No AI verdict closes or escalates an alert without a human (already in the matrix). | Decoy correct in at least 3 of 3 runs before any AI triage output is used for prioritisation | Mina (key), Mahmoud (runs) | Day 6 |
| L-3 | Preparation | **The shared prompt was replaced.** The plan says the shared SOC prompt is pasted into every request. Six of the seven audited requests use a custom "Strict Rules" prompt, and the Week 4 request states the expected classification in its rules 4 and 5. | A good result may come from the prompt, not the model, and results from different prompts cannot be compared. | One versioned shared prompt. Task details go in a labelled "task addendum" that never states the expected verdict. Record the prompt version in each Evaluation Record. | 100% of requests carry the same pasted prompt text and version | Nada (prompt owner) | Day 6 |
| L-4 | Detection and analysis | **Runner self-scores did not match the audit.** R7: "No Hallucinated Assets: PASS" and "Unsupported Claim Count: 0" (19 unsupported). R5: "0" (4 unsupported). R3: says local network scope and SIEM-3107 citations are present (neither is). | Self-scored PASS records can reach the final report as validated. | Runners leave review criteria **Pending** (as in the Week 4 record, R1). Only the validator fills them, from the Claims sheet. | 0 records with a runner-set PASS before validation | Mahmoud, Mina | Next run |
| L-5 | Detection and analysis | **Over-triage of benign alerts.** Adam's Week 2 sets: 0 of 24 alerts called benign although 9 are benign or harmless by his key, and "evidence weakening the alert: None" in all 24. Dispositions right: 15 of 24. | Alert fatigue; real incidents ranked below false positives (his web set ranks an ordinary search second). | Triage prompts must ask for contradicting evidence explicitly and cite which input line supports it. Keep AI triage advisory. | At least 1 benign alert per 4; track disposition accuracy per set and report it with the benign share | Adam, Mina | Day 6 |
| L-6 | Detection and analysis | **AI detection rules did not work.** R6: all three queries look for EID 4104 in the Security log (it is in the PowerShell Operational log). Nader's CSV: query strings with undefined syntax and a "100% success" target. | Untested rules give false assurance. | Every AI-drafted rule is run against one positive and one benign record before it enters Nada's detection notes, with the result recorded. | 100% of listed rules tested; failures logged | Nada | Day 6 |
| L-7 | Preparation | **Evidence quality problems travel into every later week.** An empty file; the empty-input hash in two files (Week 1 Sysmon, IDS-02); three evidence dates (11-06, 11-10, 12-01); attacker addresses `198.51.100.45`, `203.0.113.88` and `185.220.101.45` that the scenario does not reconcile; evidence "notes" in text, not native Zeek, EVE or raw exports; syslog without year or time zone. | The timeline cannot be merged without changing timestamps, and hashes cannot identify files. | An evidence acceptance check before any AI run: non-empty, hash recorded and calculated from the file, date and time zone stated, indicators match the scenario list or are listed as extra. | 0 placeholder hashes; one agreed date per scenario stage or a written exception | Mina (check), owners (fix) | Day 6 |
| L-8 | Containment and recovery planning | **Automation logic needs lab-specific tests.** The Week 3 phishing mock test first returned P2 instead of P1 because Python's address library treats the scenario's documentation ranges (`198.51.100.0/24`, `203.0.113.0/24`) as private. | A rule can pass review and still miss the lab's own attacker traffic. | Test every playbook trigger on the real evidence lines, including one benign and one partial case, before sign-off. Use explicit internal-range lists. | Each playbook has at least 3 recorded test cases (positive, benign, partial) | Playbook owners | Day 6 |
| L-9 | Preparation | **The setup drifted.** Ollama versions 0.40.11, 0.40.13, 0.40.18 and 0.40.19 appear across files and no agreed version was recorded. Mistral ran on the Week 2 decoy although the plan limits it to the Week 1 benchmark. | Findings about "the model" cannot be tied to one setup. | Pin the version in the shared Modelfile README and in the Evaluation Record check. Say so in the record when an exception is made. | 1 version across all later runs | Nader, Mahmoud | Next run |
| L-10 | Post-incident | **Validation lagged.** Outputs from Week 2 (three Windows analyses and the SIEM-3107 runs) stayed "pending review" until Week 4, and the Week 2 answer key records that the branch archive arrived empty. This is the validation lead's gap. | Errors found late cannot change the next run. | Audit within two days of an output arriving, with the Claims sheet. Do not wait for the final week. | Median days from output to audit: at most 2 | Mina | From next run |
| L-11 | Detection and analysis | **Secrets in prompts and outputs.** R6 reproduced a plaintext password from the log in its answer and IOC list (synthetic here). | With real data this leaks a credential into a file and a repository. | Redact secrets before they reach a prompt; add a check to the privacy/ethics checklist. | 0 credentials in outputs | Mina (checklist), runners | Day 6 |
| L-12 | Containment and recovery planning | **Email-side steps cannot be tested.** There is no email gateway log, message ID or recipient list in any file, so quarantine and recipient scoping stayed design-only in the phishing playbook. | An important containment step has no evidence behind it. | Add one synthetic email record (headers, message ID, recipients) to the evidence set, or state in the final report that this step is untested. | Phishing playbook email steps: tested or labelled design-only | Project lead | Day 6 |

## 4. Improvements for the playbooks and detections

| # | Improvement | Based on | Owner | Measure (proposed) |
|---|---|---|---|---|
| P-1 | Add "input check" as step 0 of every AI step in every playbook: non-empty, hashed, line count shown | L-1 | Playbook owners | 4 of 4 playbooks |
| P-2 | Define what "confirmed" means in the malware playbook (execution record plus external connection) so it is not read as confirmed compromise | Cross-review MP-6 | Nada | One definition in the register |
| P-3 | Align the malware playbook with the approval rule: isolation and blocking are manual approval, never automatic | Cross-review MP-1; Nader's matrix | Nada | 0 conflicts between playbook and matrix |
| P-4 | Keep phishing and malware playbooks separate: phishing owns email-side questions, malware owns host-level handling after execution is evidenced | Cross-review MP-4 | Mina, Nada | Hand-off stated in both |
| P-5 | Detection: alert on script hosts spawned by Office or mail processes with an outbound connection within 5 minutes (same window in the phishing and malware playbooks); test on the Week 4 records EP-01 and EP-07 | Week 3 test; timeline A | Nada | Rule fires on EP-01 and EP-07, not on EP-05 |
| P-6 | Detection: three failed network logons for one admin account from a workstation, followed by a success within 2 minutes (EP-03, EP-04) | Timeline A | Nada | Rule fires on EP-03 then EP-04, not on EP-05 |
| P-7 | Detection: archive created in a public folder from a finance export path, followed by a large POST to an external address within 5 minutes (EP-06, EP-07) | Timeline A | Nada | Rule fires on EP-06 then EP-07 |

## 5. What the team cannot conclude

- **No confirmed data loss.** Both archives (`fin_records_exfil.7z`, `fin_q4_staging.7z`) were never inspected and no archive hash exists. The transfers are suspected exfiltration.
- **No confirmed email delivery or click**, and no persistence or credential-dumping evidence in any file.
- **No containment, eradication or recovery was performed or recorded.** The Week 4 containment plan from Adam is not in the repository yet.
- **No general accuracy figure for Llama.** The audit covers six outputs of different tasks and prompts.

## 6. Open questions for the team

1. Which evidence set (date) is *the* incident for the final report, or does the report present three episodes? (Timeline D-1.)
2. Does the team approve the proposed PASS rule, or keep zero tolerance? Both results are reported.
3. Who is the named SOC approver for isolation, blocking and credential reset? Not assigned in any file.

## 7. Sign-off

| Item | Name | Date (UTC) | Status |
|---|---|---|---|
| Author | Mina | | `[to sign]` |
| Cross-review | Nader | | `[pending]` |
