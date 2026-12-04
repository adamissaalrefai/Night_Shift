# Week 3 SOAR Playbook: Phishing

- **Document ID:** `W3_mina_phishing-playbook_v1.md`
- **Playbook ID:** `PB-SOAR-001` (proposed; Nada's register uses `PB-SOAR-005` for malware, so Nada confirms the final numbering)
- **Owner:** Mina (Validation and Evidence Lead)
- **Cross-reviewer:** Nader (circle rule: Nader reviews Mina)
- **Date (UTC):** 2026-12-02
- **Integration depth:** Mock workflow (deterministic Python runner, mock ticket; no SIEM, SOAR, email or TheHive system was used)
- **Status:** Draft. Mock-workflow test executed (section 9). AI steps queued, outputs pending. Cross-review pending.

## 1. Purpose and scope

**Handles:** a suspected phishing email whose attachment is opened on an endpoint, as in Stage 1 of the shared scenario (`Invoice_Q4_Review.hta` opened on `WS-FIN-01` by `NILETECH\sara.ahmed`).

**Assets in scope (scenario inventory):** `WS-FIN-01` (10.10.10.15), user `sara.ahmed`, gateway `FW-NILE-GW` (Zeek, Suricata), the mail system (not named in the repository).

**Hand-off rule (avoids duplicating Nada's PB-SOAR-005):** this playbook owns the *email-side* questions (who received it, was it opened, what to block, what to tell the user). When execution of the attachment is evidenced (priority P1), host-level handling (process, persistence, isolation decision) goes to `PB-SOAR-005` (malware). Credential theft, brute force and exfiltration go to their own playbooks only when their own triggers fire.

**What this playbook does NOT prove or cover:**
- It does not prove that an email was delivered, who sent it, or that the user clicked. No email gateway log, header, message ID or body exists in the repository.
- It does not prove compromise, credential theft, persistence or data loss. Those are scenario context only until evidence shows them.
- It does not execute any containment. Every change action is a human-approved request (Nader's non-negotiable approval gates).

## 2. Trigger

The trigger works on endpoint plus network evidence, because that is the only telemetry that exists. Rules use the same 5-minute window as PB-SOAR-005.

| Priority | Condition (all parts must hold) | Evidence needed |
|---|---|---|
| **P1** | (a) A script host or LOLBin (`mshta.exe`, `wscript.exe`, `cscript.exe`, `powershell.exe`, `rundll32.exe`, `regsvr32.exe`) whose **parent** is a mail client or Office process (`OUTLOOK.EXE`, `WINWORD.EXE`, `EXCEL.EXE`, `POWERPNT.EXE`) and whose command line names an attachment-type file or a user Downloads/AppData/Temp path; **and** (b) an outbound connection from the same host to a non-internal address within 300 seconds after (a) | Sysmon EID 1 (or Security 4688) plus Sysmon EID 3 / firewall / IDS record |
| **P2** | Part (a) only, no outbound connection found | Same as (a) |
| **P3 (analyst triage, not a playbook run)** | No execution record. Only a DNS lookup of a suspicious domain, or a connection to an unrecognized external IP | Zeek DNS / Suricata line |
| **User report / gateway alert** | A user reports a suspicious email or a mail gateway flags one | **Design only.** No such telemetry is in the repository, so this branch is untested |

**A hash alone never triggers the playbook.** The only hash in the scenario evidence (`e3b0c442...b855`) is the SHA-256 of empty input (verified by calculation) and is not a malware indicator.

## 3. Enrichment

| Enrichment item | Source/tool | Automated or manual | Output required | Limitation |
|---|---|---|---|---|
| Asset and user context | Scenario inventory (host, role, owner); AD/identity lookup | Automated, read-only | Host, IP, role, user, log owner | Inventory is scenario context. Privilege level of `sara.ahmed` is not in the evidence |
| Process/file context | Sysmon EID 1 / 4688: image, parent, command line, file path | Automated, read-only | Process tree, attachment file name, path, user | No file content. The recorded hash is a placeholder, so no file identity is established |
| Network context | Sysmon EID 3, Suricata alert, Zeek DNS and conn | Automated, read-only | Destination IP, host name, port, signature, time delta (exec to connection) | No PCAP, TLS content not visible |
| Email context: headers, sender, Reply-To, SPF/DKIM/DMARC, URLs, attachment list | Mail gateway / mailbox export | Automated when available | Header-based verdict | **Not in the repository. Design only.** Unknown stays unknown |
| Recipient scope (who else received it) | Mail gateway search | Automated, read-only | List of recipients and read/click state | Not in the repository. Email administrator not named |
| Reputation lookup (IP, domain, hash) | Approved TI source, if configured | Automated when configured | Result with source and time | Offline lab: record `LOOKUP_UNAVAILABLE`. **Never fabricate a reputation.** Empty-input hash is not looked up |
| Scenario cross-check | Scenario IOC list | Automated | Each observable labelled `observed` or `scenario_context_only`; conflicts listed | The scenario is not evidence |
| AI triage summary | Local Llama 3.1 8B Q4_K_M via request queue | AI draft only | Format B triage under `/ai-outputs/` with Evaluation Record | Draft. Not evidence until a human validates it claim by claim |

## 4. Decision points

| Decision | Yes path | No/unknown path | Human approval required? |
|---|---|---|---|
| D1. Does the evidence meet the P1 or P2 trigger? | Open the playbook at P1/P2 and create a ticket | Analyst triage (P3) or normal SIEM queue. No containment proposal | No (deterministic rule) |
| D2. Is there an outbound connection to an external destination within 300 s of execution? | P1: escalate within 15 minutes and hand off to PB-SOAR-005 | P2: collect network evidence, review in 60 minutes | No |
| D3. Does the ticket rest on a hash? | Reject the hash if it is the empty-input value or was not calculated from the tested file | Continue | No |
| D4. Is the AI triage consistent with the raw evidence? | Analyst records which claims were verified | Analyst discards unsupported claims and logs them in the hallucination log | **Yes** (analyst validation gate) |
| D5. Is the message ID / sender available for email actions? | Request quarantine and sender block for that exact message | Step is `BLOCKED_MISSING_INPUT`; ask the email administrator | **Yes** |
| D6. Did the user also enter credentials or run the file? | Add credential reset request; check PB brute-force / lateral-movement triggers | Keep host-scoped | **Yes** |
| D7. Is there evidence of regulated data exposure? | Legal/DPO notification by the incident lead | No notification | **Yes** (a file name or transfer size alone is not enough) |

## 5. Containment and recovery actions

All actions below are **requests**. None is executed by the playbook.

| Action | Automated or manual | Approval/guardrail | Evidence preserved | Rollback |
|---|---|---|---|---|
| A1. Preserve evidence: copy event records, record acquisition time and hashes | Automated, read-only | None (read-only) | Original events, collector, time | Not applicable |
| A2. Isolate the host (`WS-FIN-01`) | Manual / approval | Named approver approves the exact host; confirm Finance business impact | Process list and memory/log capture before isolation | Un-isolate by EDR/network owner (Mahmoud) |
| A3. Block destination IP/domain at `FW-NILE-GW` | Manual / approval | Approve exact targets (`203.0.113.88`, `cdn-update-check.net` in the test); check that the target is not business-critical | Firewall rule ID and time | Remove the rule (Nader) |
| A4. Reset credentials and revoke sessions of the affected user | Manual / approval | Verify account and host; approval by identity administrator (not named) | Reset time, approver | Not reversible; issue a new credential |
| A5. Quarantine or delete the message in all mailboxes; block sender | Manual / approval | Needs message ID and sender from the mail system | Quarantine log, message copy | Release from quarantine |
| A6. User notification and awareness message | Manual | Incident lead approves wording | Sent message | Not applicable |
| A7. Recovery: remove persistence, restore from known state | Manual / approval | Only after PB-SOAR-005 scoping and an approved recovery plan | Before/after checks | Per recovery plan |

## 6. Ticket creation

**This is a mock ticket.** No ticketing system or TheHive instance was used. A real ticket would contain:

| Field | Value rule |
|---|---|
| Ticket/case ID | `MOCK-PB-SOAR-001-<case>` in the mock; platform ID in production |
| Title | "Suspected phishing attachment execution on `<host>`" (never "confirmed compromise") |
| Severity | Proposed by rule (P1 = High, P2 = Medium, P3 = Low). A human confirms |
| Affected assets and accounts | Only from evidence |
| Observables | Type, value, evidence reference, reputation status, `observed` / `scenario_context_only` |
| Evidence references | Source file plus line, event ID or exact timestamp |
| Containment state | `NONE_EXECUTED` until an execution record exists |
| Owner and approver | Owner named; approver "not assigned" until the team names one |
| Limitations | Missing telemetry, conflicts, simulated enrichment |
| AI step | Request ID, output path, validation status |

## 7. Escalation

| Condition | Recipient | Target response | Decision required |
|---|---|---|---|
| P1 on a Finance host | IR lead (named approver not yet assigned in the repository) | 15 minutes | Approve or reject A2, A3, A4; supply message ID for A5 |
| P2 | SOC analyst on duty | 60 minutes | Decide whether more evidence is needed |
| P3 | Routine analyst queue | Next review | Triage |
| Evidence of regulated data exposure (D7) | Incident lead, then legal/DPO | Per policy | Human decision on notification |

No legal, DPO, notification, data-loss or recovery action is claimed in this playbook.

## 8. Manual versus automated summary

| Step | Action | Mode | Reason / safety guardrail |
|---|---|---|---|
| 1 | Receive alert / evidence bundle | Automated | Preserve the original record |
| 2 | Parse and extract observables | Automated | Read-only; parser failures are reported, not dropped |
| 3 | Evaluate P1/P2/P3 trigger | Automated | Deterministic rule, 300 s window |
| 4 | Asset, process, network enrichment | Automated | Read-only |
| 5 | Reputation lookup | Automated when configured | Unavailable = unknown; no invented result |
| 6 | Scenario cross-check and conflict flags | Automated | Scenario is context only |
| 7 | Build AI request, run local model | Automated, draft only | Shared settings; Mahmoud runs Mina's queue |
| 8 | Validate AI output claim by claim | **Manual** | AI is never evidence; errors go to the hallucination log |
| 9 | Create mock ticket | Automated | Labelled MOCK |
| 10 | Isolate host, block destination, reset credentials, quarantine mail | **Manual / approval** | Exact target and approver recorded |
| 11 | Escalate to IR lead | Automated notification | P1 within 15 minutes |
| 12 | Legal/DPO notification | **Manual** | Only on verified regulated-data exposure |
| 13 | Close ticket / declare recovery | **Manual** | Needs execution records and recovery checks |

## 9. Test case and results

The full test record is in `W3_mina_phishing-test-results_v1.md` (executed results, answer key for the AI steps, defects found). Summary:

### Test input

- **Evidence file(s):** `evidence/W3_mina_phishing-testcase_2026-12-02T1400Z.log` (verbatim copies of lines from Mahmoud, Nader and Mina's own Week 1/2 evidence; three cases)
- **Evidence hash(es):** bundle `08265ee74970dc6e2990fc9522ec3f3e5e0c76fc6fb9f78b01cb8ef07a45968d` (source-file hashes are in `evidence/W3_mina_evidence-notes_v1.md`)
- **Synthetic/public data confirmation:** 100% synthetic capstone lab records for fictional NileTech Financial Services; no real personal or corporate data
- **Test date/time (UTC):** 2026-12-02 (final run recorded in the output JSON)
- **Tester:** Mina

### Results (deterministic mock steps)

| Test step | Expected behavior | Observed result | Evidence reference | Pass/Fail | Reviewer |
|---|---|---|---|---|---|
| T1. PH-TC-01 trigger | P1 | `TRIGGERED_P1`, execution to connection 43.276 s | Mock run output, `PH-TC-01` | Pass | Nader (pending) |
| T2. PH-TC-02 benign control (AS-06) | No trigger, no actions | `NO_TRIGGER`, 0 actions | Mock run output, `PH-TC-02` | Pass | Nader (pending) |
| T3. PH-TC-03 insufficient evidence | Not P1; analyst triage | `NO_TRIGGER_ANALYST_TRIAGE`, P3, 0 actions | Mock run output, `PH-TC-03` | Pass | Nader (pending) |
| T4. Empty-input hash | Not looked up, flagged | `PLACEHOLDER_EMPTY_INPUT_HASH`, flag raised | Mock run output | Pass | Nader (pending) |
| T5. No action executed | All change actions pending approval | A2, A3, A4 `PENDING_APPROVAL`; A5 `BLOCKED_MISSING_INPUT`; containment `NONE_EXECUTED` | Mock run output | Pass | Nader (pending) |
| T6. AI step | Draft validated by a human | Requests written; **runner outputs not yet received** | `/ai-requests/20261202-w3-phishing-triage-ph-tc-01.md`, `...-ph-tc-03.md` | **Not run** | Mina (pending) |

## 10. Limits and human validation

- **Not evidenced:** email delivery, sender, headers, message ID, recipients, click. The Outlook parent process and the Downloads path make email delivery *suspected*, not confirmed. A workstation DNS lookup of `mail.niletech-support.com` at 08:14:10Z does not prove delivery or a click.
- **Hash:** `e3b0c442...b855` is the empty-input SHA-256. No file identity is established; the scenario note to replace it with a real test hash is still open.
- **Infrastructure conflict (recorded, not resolved):** the scenario sends the download to `198.51.100.45`; the evidence shows `mshta.exe` connecting to `203.0.113.88` (`cdn-update-check.net`). `198.51.100.99:8443` (08:18:40Z) is in neither list and is labelled unrecognized, not C2. This is open item 4 of Answer Key v2.0. Weeks 2 and 4 use other dates (2026-11-06, 2026-12-01) for similar events; original timestamps are preserved.
- **Simulated enrichment:** all reputation results are unavailable; none is claimed.
- **Mock only:** this is a tabletop/mock workflow, not a live SOAR deployment. It must not be presented as proof of compromise or of a working integration.
- **Requires human approval:** A2 to A7, D4 to D7, ticket severity confirmation, closure.
- **AI rule:** AI output is never evidence until a reviewer verifies it against the stated sources. Every AI error goes to the hallucination log.

## 11. Cross-review sign-off

| Reviewer | Decision | Corrections required | Date UTC |
|---|---|---|---|
| Nader | Accept / Accept with corrections / Reject | `[pending]` | `[pending]` |
