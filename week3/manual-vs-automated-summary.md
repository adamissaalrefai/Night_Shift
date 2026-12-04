# Week 3 — Manual vs Automated Step Summary

- **Project:** Night Shift — AI-Assisted SOC Automation & Full Incident Response Capstone
- **Owner:** Nader — Operator, Network & Infrastructure
- **Version:** v1.0
- **Implementation scope:** Mock workflow + offline mock ticketing + simulated enrichment
- **Status:** Prepared for team cross-review; no live SOAR or response API is connected.

## Decision labels

- **AUTO:** Deterministic, read-only or low-impact activity. Allowed only after its data source, permissions and audit trail are approved.
- **AI → HUMAN:** AI can draft or recommend; an analyst must validate every material finding against evidence.
- **CONDITIONAL AUTO:** Allowed only after the SOC lead approves the policy, allowlists, thresholds, TTL, rollback and audit requirements.
- **MANUAL / APPROVAL:** A human must explicitly approve the exact action and target before execution.
- **MANUAL:** A human owns the decision. Automation may prepare the information only.

## End-to-end summary

| # | Step | Mode | Responsible owner | Required control |
|---:|---|---|---|---|
| 1 | Receive SIEM/detection alert and assign a stable alert ID | AUTO | SIEM administrator (not yet named); Nader coordinates network hand-off | Validate source and schema; preserve original alert |
| 2 | Parse, normalize and deduplicate events | AUTO | Nader (network), Mahmoud (Windows), Adam (Linux) | Keep original timestamps and evidence references; do not silently drop parse failures |
| 3 | Collect related logs and build a timeline | AUTO | Relevant source owner | Read-only collection; missing telemetry remains explicitly unknown |
| 4 | Enrich IP/domain/hash/asset/account using approved lookups | AUTO | Relevant source owner; Nader for network IOCs | Simulated enrichment must be labeled simulated; no unsupported reputation claims |
| 5 | Evaluate approved deterministic detection rules | AUTO | Nada — Detection/Playbook Lead, with source-owner validation | Rule version, threshold, time window and test cases must be recorded |
| 6 | Route the alert to Phishing, Malware, Brute Force or Data Exfiltration | AUTO / fallback MANUAL | Nada owns playbook logic; Nader coordinates integration | Unknown/ambiguous alert type goes to an analyst, not a guessed playbook |
| 7 | Generate a local AI triage draft | AUTO — DRAFT ONLY | Assigned runner: Mahmoud, Adam or Nader | Llama output is not evidence; use agreed local settings and preserve request/output ID |
| 8 | Validate findings, disposition, severity and impact | AI → HUMAN | Mina — Validation & Evidence; incident analyst | Every material claim must cite raw evidence; reviewer records Accept/Revise |
| 9 | Create/update the incident ticket | AUTO in mock workflow | Nader owns the mock workflow; case-platform owner TBD for any live deployment | Ticket links alert, evidence, owner, status, approval and audit history |
| 10 | Apply a temporary external-IP block | CONDITIONAL AUTO | Nader — Network | Only with approved policy, external-IP confirmation, strict internal/admin allowlist, corroborating evidence, 24-hour TTL and rollback. If any check is unknown, require human approval |
| 11 | Block an internal IP, isolate a host, kill a process, quarantine a file, disable/reset an account or revoke sessions | MANUAL / APPROVAL | Nader (network), Mahmoud (Windows/endpoint), Adam (Linux/server), identity/email admins as applicable | Exact target + business impact + explicit approver + audit record + rollback |
| 12 | Eradication, hardening and recovery | MANUAL / APPROVAL | Relevant system owner + Incident Commander | Approved change/recovery plan and verification evidence |
| 13 | Legal/privacy/executive notification or external communication | MANUAL | Incident Commander / Legal / DPO (not named) | Human forensic confirmation and formal approval |
| 14 | Escalate/notify the next response tier | AUTO notification; MANUAL decision | SOAR/case owner; SOC lead | Rule-based notification may be automatic; incident severity and major-incident declaration require human validation |
| 15 | Close the incident | MANUAL | Incident Commander / SOC lead | Closure note, evidence, action results, recovery check and residual-risk review required |

## Four playbook-specific boundaries

| Playbook | Safe automated work | Conditional or approval-gated work |
|---|---|---|
| Data Exfiltration | Correlate Windows 4688/Sysmon 11/PowerShell 4104 with outbound transfer size; parse destination/port; create mock case | External-IP block only under the approved conditional policy; process termination, archive quarantine, account disablement, host isolation and breach notification require human approval |
| Brute Force | Count distinct `Failed password for` events; apply the documented 60-second threshold; enrich account/host and web logs; create mock case | Temporary 24-hour external-IP block only after threshold + external classification + corroboration + allowlist check + approved policy; internal-IP block, account changes and host isolation require approval |
| Phishing | Parse sender/URL/hash/recipient data; read-only enrichment; correlate click/open and endpoint evidence; create ticket | Mailbox quarantine/deletion, sender/domain blocking, credential reset and endpoint isolation require explicit approval |
| Malware | Parse endpoint process/file/hash/network telemetry; correlate host timeline; read-only enrichment; create ticket | Process termination, file quarantine/deletion, endpoint isolation, account changes and recovery require explicit approval |

## Approval record minimum fields

Every approval-gated action must record:
1. Incident/case ID.
2. Exact action and exact target (IP, host, account, email, process or file).
3. Evidence references and reason.
4. Business impact considered.
5. Decision: Approved / Rejected / Deferred.
6. Approver identity and UTC timestamp.
7. Execution result and system action ID, if a live integration exists.
8. Rollback method and result.

## Current implementation boundary

The supplied Week 3 prototype is an **offline mock ticketing workflow**. It stores demo tickets in the browser's local storage and records mock approval/execution events. It does not call TheHive, SIEM, SOAR, firewall, EDR, AD, email or any external enrichment API.
