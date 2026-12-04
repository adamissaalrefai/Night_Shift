# Week 3 — SOC Integration Architecture

- **Project:** AI-Assisted SOC Automation & Full Incident Response Capstone
- **Organization:** NileTech Financial Services (`niletech.local`)
- **Owner:** Nader — Network & Infrastructure Operator
- **Version:** v0.1 — proposed logical design
- **Status:** Draft; platform and owner validation pending
- **Time standard:** UTC / ISO 8601

> This is a logical design, not evidence that any SIEM, SOAR, ticketing, email, EDR, identity, or firewall API has already been selected, configured, or tested.

## 1. End-to-end integration flow

1. **Telemetry sources**
   - Windows / Endpoint: `WS-FIN-01` (`10.10.10.15`) and `DC-NILE-01` (`10.10.20.5`) — owner: Mahmoud.
   - Linux / Web: `SRV-WEB-01` (`10.10.20.10`) — owner: Adam.
   - Network / Security: `FW-NILE-GW` (`10.10.10.1`), pfSense, Zeek and Suricata — owner: Nader.
2. **Collection and normalization:** collect authorized events, preserve original records and references, normalize timestamps to UTC only where timezone information is known.
3. **SIEM / detection:** correlate approved rules across endpoint, Linux and network telemetry; create an alert with a stable ID and evidence references. Product and alert schema are not specified.
4. **SOAR / workflow orchestration:** route to the relevant playbook: Phishing, Malware, Brute Force, or Data Exfiltration. The Week 3 playbook files are not present yet.
5. **Read-only enrichment:** gather related logs, asset/account context, IOC reputation and timeline. Missing sources must remain marked unknown.
6. **Local AI analysis:** create `/ai-requests/<request-id>.md`, run the approved local model using the shared settings, and save `/ai-outputs/<same-request-id>.md`.
7. **Human validation:** the SOC analyst validates evidence, disposition, severity and recommendations. Human approval is mandatory for disruptive actions.
8. **Case management:** create/update a ticket containing the alert ID, evidence, owner, status, review and approval records. Product/API not specified.
9. **Approved response:** execute only the action explicitly approved for the exact target. Potential adapters include firewall, EDR, identity, email and server systems; none is confirmed as integrated.
10. **Audit and closure:** preserve the request/output, source evidence, approvals, action results, rollback information and closure rationale.

## 2. Logical integration diagram

See `integration-diagram.svg` in this package.

## 3. Shared AI execution standard

The repository's shared prompt standard specifies:
- Llama 3.1 8B Instruct, Q4_K_M, via Ollama.
- Context size 8192; temperature 0.2.
- One shared SOC Analyst system prompt.
- Request and output filenames must use the same request ID.
- Human review is mandatory before an AI result is used as a project finding, detection, playbook action or report statement.
- Sensitive real-world data must not be sent to external AI services.

**Version issue:** Week 2 records show Ollama `0.40.18` for Nader, `0.40.13` in earlier Nader notes, and `0.40.11` for Mahmoud. Team-wide approval of `0.40.18` is not verified. The team must agree and record one shared version before claiming standardized runs.

## 4. Minimum alert hand-off contract

| Field | Requirement |
|---|---|
| `alert_id` | Stable unique identifier |
| `created_at` | UTC ISO 8601; preserve original source time separately |
| `rule_id`, `rule_name` | Detection identity |
| `severity` | Separate source severity from AI-proposed severity |
| `hosts`, `users` | Evidence-supported values only |
| `source_ip`, `destination_ip/domain` | Preserve direction and evidence reference |
| `incident_type` | Phishing, Malware, Brute Force, Data Exfiltration, or unclassified |
| `evidence_refs` | Filename plus event/record ID, line or exact timestamp |
| `limitations` | Missing telemetry, conflicts and unverified enrichment |
| `scenario_context` | Kept separate from observed evidence |

## 5. Playbook lanes

| Playbook | Source owners | Read-only triage context | Approval-gated actions |
|---|---|---|---|
| Phishing | Mahmoud; Nader; email administrator not named | Sender, URL/domain, attachment/hash, recipients, click/open evidence | Quarantine/delete email, block sender/domain/URL, reset credentials, isolate endpoint |
| Malware | Mahmoud; Adam; Nader | Hash/process, process ancestry, persistence, host/user, network connections | Isolate host, kill process, quarantine file, block IOC, remove persistence |
| Brute Force | Mahmoud; Adam; Nader | Failed/successful logons, account, source, host, time window | Block source, disable/lock/reset account, terminate session |
| Data Exfiltration | Nader; Adam; Mahmoud if Windows involved | Destination, protocol, volume, baseline, file/share access | Block destination, stop transfer, isolate host, disable account, legal/privacy escalation |

These are integration lanes only. Exact triggers, thresholds, required fields and playbook steps must come from the assigned playbook owner.

## 6. Safety boundaries

- Read-only collection, enrichment and correlation may be automated after connector permissions and audit are approved.
- AI output is a draft, not evidence and not an approval.
- Blocking, isolation, account changes, password resets, email deletion/quarantine, process termination, recovery changes and legal/privacy notification must not execute autonomously.
- A human approval must identify the exact action and target, approver, UTC time, rationale and result.
- Do not infer successful compromise from failed authentication alone.
- Do not label scenario-only IOCs as observed.
- Do not claim an action was completed without an execution record.

## 7. Missing inputs and providers

| Missing input | Who should provide it |
|---|---|
| Detailed four playbooks: triggers, thresholds, fields, step order, outcomes | Role 5 — Playbook, Detection and Reporting Lead (person's name must be confirmed); source owners validate their steps |
| SIEM product, alert schema, rule IDs, webhook and API access | Project lead to name SIEM administrator; Nader coordinates network requirements |
| SOAR/workflow product, webhook contract and connector permissions | Project lead to name SOAR administrator; Nader coordinates |
| Ticket/case platform, field mapping, duplicate handling and lifecycle | Role 5 / project lead to nominate owner |
| Email logs, click/open telemetry, mailbox scope and quarantine API | Email administrator (not named in repository) |
| EDR/AV product and isolate/kill/quarantine interface | Mahmoud |
| Identity/AD ownership and account action interface | Identity/AD administrator (not named); Mahmoud supplies DC evidence |
| Linux response permissions and server action interface | Adam |
| Firewall change API, approval process and rollback method | Nader |
| Named SOC approver and approval workflow | Project lead / SOC lead |
| One agreed Ollama version and two daily queue-check times | Mahmoud, Adam and Nader; project lead coordinates |
| Native PCAP, Zeek `conn.log`, Suricata `eve.json`, DNS and raw logs | Nader for network; Mahmoud/Adam for cross-source evidence |
| Reconcile 2026-11-06 evidence vs 2026-11-10 scenario and observed `185.220.101.45` vs scenario IPs | Nader, Mahmoud and Adam provide evidence; project lead records decision |

## 8. Acceptance criteria

- [ ] Each source owner validates fields, transport, timestamp handling and evidence references.
- [ ] SIEM, SOAR and ticket/case products and administrators are named.
- [ ] Four playbook documents are supplied and reviewed.
- [ ] Alert and AI request/output contracts are agreed.
- [ ] Team Ollama version and queue-check times are recorded.
- [ ] A named human approver and auditable approval path exist.
- [ ] A test alert is traceable from source evidence through detection, AI draft, human review and case.
- [ ] A destructive test action stops at the approval gate and does not execute without approval.
- [ ] Evidence, timestamps, approvals and action audit history are retained.

## 9. Repository references

- `KICK_mahmoud_attack-scenario_v1.md`
- `template/IR_Capstone_Shared_AI_Request_and_SOC_Prompt_v1.md`
- `week2/W2_nader_network-analysis_v1.md`
- `week2/tasks.md`
