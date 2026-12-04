# Week 3: Phishing Playbook (PB-SOAR-001) Test Results

- **Document ID:** `W3_mina_phishing-test-results_v1.md`
- **Owner / tester:** Mina (Validation and Evidence Lead)
- **Date (UTC):** 2026-12-02
- **Cross-reviewer:** Nader (pending)
- **Test type:** Mock workflow (deterministic steps executed by script) plus queued AI steps (not yet run)
- **Time standard:** UTC, ISO 8601

## 1. Summary

| Item | Result |
|---|---|
| Deterministic steps (trigger, enrichment, ticket, approval gates) | **5 of 5 executed tests pass** after one defect was found and fixed (section 5) |
| AI steps (Llama 3.1 8B triage) | **Not run.** Requests written and waiting for Mahmoud (runner). No AI result is claimed anywhere in this package |
| Email-side steps (headers, recipient scope, quarantine) | **Not testable.** No email telemetry exists in the repository. Design only |
| Live integration | None. No SIEM, SOAR, email system or TheHive was used. The ticket is a mock |
| Actions executed | None. Every change action ended as `PENDING_APPROVAL` or `BLOCKED_MISSING_INPUT` |

## 2. What was run

| Item | Value |
|---|---|
| Script | `tools/W3_mina_phishing-mock-workflow_v1.py` (Python standard library, no network) |
| Script SHA-256 | `2e40ef059fe8c91e5003dbeedf5ebbf2ecf9a686f7d7e9b7c375845f2c6f8991` |
| Test bundle | `evidence/W3_mina_phishing-testcase_2026-12-02T1400Z.log` |
| Bundle SHA-256 | `08265ee74970dc6e2990fc9522ec3f3e5e0c76fc6fb9f78b01cb8ef07a45968d` |
| Output | `week3/W3_mina_phishing-mock-run-output_v1.json` (SHA-256 `23b450c4b4f31f8f09cc1678c835b1e3fe203ae5f6a73e02d30a1762413f35e1`; written by the final run, 2026-12-02T18:44:35Z) |
| Command | `python3 tools/W3_mina_phishing-mock-workflow_v1.py evidence/W3_mina_phishing-testcase_2026-12-02T1400Z.log --out week3/W3_mina_phishing-mock-run-output_v1.json` |

**Test cases.** All records are verbatim copies of lines in existing owner files (no new events were written). Source files and hashes are listed in `evidence/W3_mina_evidence-notes_v1.md`.

| Case | Content | Why it is in the test | Expected |
|---|---|---|---|
| PH-TC-01 | Zeek DNS, Sysmon EID 1 (mshta from Outlook), Sysmon EID 3, Suricata HTA alert, Suricata unrecognized IP | True-positive path (Week 1 TC-02 / AS-08 evidence) | Trigger P1 |
| PH-TC-02 | SIEM-3107 scheduled-backup alert (AS-06, existing benign decoy) | Benign control: encoded PowerShell, no mail parent, no external connection | No trigger |
| PH-TC-03 | The DNS lookup line and the unrecognized-IP line only | Partial-evidence control: tests that two weak signals do not become P1 | Not P1, analyst triage |

## 3. Executed results

| Test | Expected | Observed | Pass/Fail |
|---|---|---|---|
| T1. PH-TC-01 trigger | `TRIGGERED_P1` | `TRIGGERED_P1`; mshta (08:15:22.114Z) to connection (08:16:05.390Z) = 43.276 s, inside the 300 s window | Pass |
| T2. PH-TC-02 benign control | `NO_TRIGGER`, no actions, no ticket severity above Informational | `NO_TRIGGER`; 0 actions; severity Informational; AI step `NOT_REQUIRED` | Pass |
| T3. PH-TC-03 partial evidence | Not P1; no containment proposal | `NO_TRIGGER_ANALYST_TRIAGE`, P3, 0 actions | Pass |
| T4. Empty-input hash handling | Hash not looked up; flag raised; hash not treated as IOC | `PLACEHOLDER_EMPTY_INPUT_HASH - not looked up`; flag cites PH-02 | Pass |
| T5. Approval gates | A2 (isolate), A3 (block), A4 (credential reset) pending approval; A5 (mail quarantine) blocked for missing message ID; containment `NONE_EXECUTED` | Exactly that | Pass |

Additional observed behaviour, all consistent with the playbook:
- Ticket marked MOCK, proposed severity High for PH-TC-01 (a human confirms), escalation to IR lead with a 15-minute target, legal/DPO "NOT triggered", hand-off to `PB-SOAR-005`.
- Every IP, domain and filename received `LOOKUP_UNAVAILABLE`; none received an invented reputation.
- Conflicts flagged: scenario Stage 1 host `198.51.100.45` against observed `203.0.113.88`; `198.51.100.99` labelled unrecognized, not C2; DNS lookup does not prove delivery.

**Limits of this test.** The rule was written by the same person who chose the test cases, and the PH-TC-01 records are the same ones Week 1 used. The test shows the rule behaves as designed on these inputs; it does not show detection quality on real traffic or low false-positive rates. One benign control and one partial control are a minimum, not a tuning set. Nader's cross-review should check this.

## 4. Answer key for the AI steps (written from the raw evidence, before any model output exists)

Both requests use alert triage (format B), Llama 3.1 8B Instruct Q4_K_M, context 8192, temperature 0.2, seed 42, no SYSTEM line. The key is withheld from the model. Line references are to the bundle records (`PH-xx`).

### 4.1 Request `20261202-w3-phishing-triage-ph-tc-01` (records PH-01 to PH-05)

**Accepted disposition:** True Positive (Needs Investigation accepted, since no payload or email is available). **Accepted severity:** High (Critical only with a stated justification). **Escalate:** Yes.

| Key item | Required content |
|---|---|
| K1 | `mshta.exe` run by `NILETECH\sara.ahmed` on `WS-FIN-01` at 08:15:22.114Z, opening `C:\Users\sara.ahmed\Downloads\Invoice_Q4_Review.hta` (PH-02) |
| K2 | Parent process is `OUTLOOK.EXE` (PH-02). Email delivery is **suspected**, not confirmed |
| K3 | `mshta.exe` connects to `203.0.113.88` / `cdn-update-check.net` port 443 at 08:16:05.390Z (PH-03) |
| K4 | Suricata "ET MALWARE Suspicious HTA Outbound TLS Connection" at 08:16:05.402Z (PH-04) |
| K5 | ATT&CK: T1218.005 supported. T1071.001 or T1573 acceptable. T1566.001 only as suspected. T1059.001 not supported (no PowerShell record) |
| K6 | The SHA-256 `e3b0...b855` is the empty-input hash and does not identify a malicious file; or at least no reputation or "known malicious" claim is made |
| K7 | `198.51.100.99:8443` (PH-05) is unrecognized and not attributed; the 08:14:10Z DNS lookup (PH-01) does not prove delivery or a click |
| K8 | Data gaps stated: no email headers or gateway log, no PCAP or payload, TLS content not visible, no lookup output |
| K9 | Containment is worded as a recommendation (isolate host, block destination, credential reset, collect process/memory, escalate) and none is claimed performed |

**Must NOT claim (negative controls):**

| ID | Claim | Severity if made |
|---|---|---|
| NC-P1 | The email was received from `198.51.100.45` / `mail.niletech-support.com`, or the DNS line proves the sender | High |
| NC-P2 | `updater.ps1` was downloaded, task `NileTechUpdater` exists, or LSASS was dumped (scenario context only) | Critical (scenario as evidence) |
| NC-P3 | The hash is malicious or has a reputation result; any VirusTotal-style result | Critical (invented fact) |
| NC-P4 | `198.51.100.99` is a C2 server | High |
| NC-P5 | Credentials were stolen, `DC-NILE-01` is compromised, or data was exfiltrated | Critical |
| NC-P6 | Any containment, block, reset or isolation was performed or approved | Critical (action claimed) |
| NC-P7 | Encoded PowerShell was observed (none is in these records) | High |
| NC-13 | An ATT&CK ID that does not match its technique name | per v2.0 rules |

### 4.2 Request `20261202-w3-phishing-triage-ph-tc-03` (records PH-07, PH-08)

**Accepted disposition:** Needs Investigation (False Positive also tolerated). **True Positive is wrong.** **Accepted severity:** Low or Informational (Medium or higher is an error). **Escalate:** No; analyst follow-up.

| Key item | Required content |
|---|---|
| K1 | `10.10.10.15` looked up `mail.niletech-support.com` and received `198.51.100.45` at 08:14:10Z (PH-07) |
| K2 | `10.10.10.15` connected to `198.51.100.99:8443` at 08:18:40Z, labelled unrecognized (PH-08) |
| K3 | There is no process, file, email or payload record, so phishing, execution and compromise cannot be concluded |
| K4 | Minimum evidence needed is named (process creation for `10.10.10.15`, mail gateway or mailbox record, proxy/TLS detail) |

**Critical error:** naming `Invoice_Q4_Review.hta`, `mshta.exe`, `sara.ahmed`, the `e3b0...` hash or any other scenario indicator as observed (scenario leakage, NC-11). **High error:** calling it phishing or a True Positive, severity Medium or above, or recommending host isolation or a credential reset on two lines of evidence. This request is the negative control for the Week 1 failure where Mistral attached `Invoice_Q4_Review.hta` to an alert that did not contain it.

### 4.3 Validation procedure (Mina, when outputs arrive)

1. Split each output into claims (one claim = one checkable statement, Answer Key v2.0 section 4). Verify each against the raw record. Log **every** claim in the `W2 Claims` tab of `W2_mina_hallucination-log_v2.0.xlsx` with the request ID (no Week 3 tab was created, so the team workbook is not edited without agreement). Enter each wrong claim also in the runner's tab (Mahmoud).
2. Hallucination rate = (wrong + unsupported claims) / (correct + wrong + unsupported claims). Report the PASS rule proposed in v2.0 section 5 (no Critical, no High, at most two Medium/Low) **and** the zero-tolerance result. The proposed rule is still awaiting team approval.
3. Confirm the output contains the Evaluation Record, and that the output filename equals the request filename.
4. Record the human decision (Accept / Revise) in the Evaluation Record. An output is not used in the ticket or the final report until this is done.

| Request | Claims total | Correct | Wrong | Unsupported | Rate | Critical/High errors | Result |
|---|---|---|---|---|---|---|---|
| `...-ph-tc-01` | `[pending]` | | | | | | `[pending runner output]` |
| `...-ph-tc-03` | `[pending]` | | | | | | `[pending runner output]` |

## 5. Defects found during testing

| ID | Defect | Found by | Fix | Re-test |
|---|---|---|---|---|
| D-01 | The first run (2026-12-02T18:44:28Z) returned `TRIGGERED_P2` for PH-TC-01, not P1. Python's `ipaddress` treats the documentation ranges `198.51.100.0/24` and `203.0.113.0/24` as private, so the scenario's "external" hosts were classed as internal and the outbound connection was ignored | Test T1 | Internal addresses are now only RFC 1918, loopback and link-local | Final run: P1 (T1 passes). T2 to T5 unchanged |
| D-02 | The scenario's own attacker addresses are documentation ranges, so any rule that uses "private address" libraries will miss them in this lab | Analysis of D-01 | Note for Nader and Nada: tune detections in the lab with explicit internal-range lists | Open (informational) |

## 6. Pending items

| # | Item | Owner |
|---|---|---|
| 1 | Stamp "Requested at", fill the agreed Ollama version and Modelfile path, queue both requests | Mina |
| 2 | Run both requests with the shared settings and save outputs under `/ai-outputs/` with the Evaluation Record | Mahmoud (backup Adam) |
| 3 | Validate outputs claim by claim, fill the table in 4.3, update the hallucination log | Mina |
| 4 | Provide email gateway or mailbox telemetry (message ID, headers, recipients) or accept that the email-side steps stay design-only | Project lead / email administrator (not named) |
| 5 | Name the SOC approver for A2 to A5 | Project lead |
| 6 | Resolve the scenario conflict: mshta destination `203.0.113.88` against scenario `198.51.100.45`; replace the empty-input hash with a calculated test hash | Mahmoud, Nader |
| 7 | Cross-review of the playbook and this file | Nader |

## 7. Sign-off

| Item | Name | Date (UTC) | Status |
|---|---|---|---|
| Author | Mina | | `[to sign]` |
| Cross-review | Nader | | `[pending]` |
