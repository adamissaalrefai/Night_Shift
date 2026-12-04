# Week 3 — Automation Decision Matrix

- **Owner:** Nader — Network & Infrastructure Operator
- **Version:** v0.1 — proposed for team review
- **Status:** Draft; playbook-owner and platform validation pending

> **Decision rule:** automate bounded, read-only, low-impact work that is safe if an alert is a false positive. AI may draft analysis and recommendations. A human validates findings and approves actions that change access, traffic, hosts, messages, processes or production state.

## 1. Decision labels

| Label | Meaning |
|---|---|
| **AUTO** | Deterministic read-only/low-impact action; permitted after connector permissions and audit are approved |
| **AI → HUMAN** | AI drafts; a named analyst validates evidence and confirms disposition/severity |
| **MANUAL / APPROVAL** | Explicit human approval before execution; no autonomous execution |
| **MANUAL** | Human owns the decision; automation may prepare supporting information |
| **CONDITIONAL AUTO** | Only after platform, policy, permissions, idempotency, failure handling and audit are agreed |

## 2. End-to-end workflow

| # | Step | Decision | Responsible owner | Control / completion evidence |
|---:|---|---|---|---|
| 1 | Receive alert | AUTO | SIEM/SOAR administrator (not named); Nader coordinates network hand-off | Alert ID, rule, UTC time, host/user, source/destination, evidence refs |
| 2 | Validate schema and preserve source references | AUTO | Nader (network), Mahmoud (Windows), Adam (Linux) | Original record, parser status, normalized copy; do not silently discard failures |
| 3 | Enrich IP/domain/hash/account/asset via approved read-only sources | AUTO | Relevant source owner | Lookup source/time/result; unavailable data remains unknown |
| 4 | Collect related logs and build timeline | AUTO | Mahmoud / Adam / Nader by source | Exact record references and UTC timestamps |
| 5 | Run detection/correlation rules | CONDITIONAL AUTO | Role 5 Detection Lead (name not specified); source owners validate telemetry | Reviewed rule/version, threshold, test and false-positive tuning |
| 6 | Route to playbook | CONDITIONAL AUTO | Role 5 Playbook Lead (name not specified); Nader coordinates | Unknown/ambiguous type goes to analyst triage |
| 7 | Build AI request from approved evidence | AUTO | Assigned runner: Mahmoud, Adam or Nader | Request under `/ai-requests/<request-id>.md`; manifest and limits included |
| 8 | Run local AI analysis | AUTO — DRAFT ONLY | Assigned runner | Agreed local model/settings; output under `/ai-outputs/<same-request-id>.md` |
| 9 | Validate evidence, disposition, severity and impact | AI → HUMAN | SOC analyst / designated approver (name not specified) | Reviewer, UTC time, rationale, accepted/revised findings and gaps |
| 10 | Create/update case | CONDITIONAL AUTO | Case-platform owner not named; Role 5 defines fields | Case linked to alert, evidence, owner, status and review |
| 11 | Preserve evidence and audit trail | CONDITIONAL AUTO | Each source owner; Nader coordinates | Manifest, hashes if available, timestamps, access/action log |
| 12 | Containment or system/account/email changes | MANUAL / APPROVAL | Nader: firewall; Mahmoud: Windows/endpoint; Adam: Linux/server; email owner TBD | Per-action approval, exact target, impact, execution result and rollback |
| 13 | Eradication, reset, recovery and restoration | MANUAL / APPROVAL | Relevant system owner + incident lead | Approved plan, change window, recovery validation |
| 14 | Legal/privacy notification and external communication | MANUAL | Incident lead/legal/privacy owner (not named) | Human decision and approved communication record |
| 15 | Close incident / declare recovery | MANUAL | SOC incident lead (not named) | Evidence, actions, recovery checks, residual risks and closure reason |

## 3. Playbook-specific decisions

The Week 3 directory did not contain detailed playbook files at review time. The following is the proposed boundary only; the playbook owner must supply exact triggers, thresholds, fields and step numbers.

### Phishing

| Activity | Decision | Owner(s) | Rule |
|---|---|---|---|
| Enrich sender/domain/URL/hash | AUTO | Email admin TBD; Nader for network indicators | Read-only lookups only |
| Determine recipient scope and correlate click/open evidence | AUTO | Email admin TBD; Mahmoud endpoint; Nader proxy/network | Missing click telemetry = unknown |
| AI triage/severity | AI → HUMAN | Assigned runner + SOC analyst | No claim of credential theft/execution without evidence |
| Quarantine/delete, block sender/domain/URL/hash | MANUAL / APPROVAL | Email admin TBD; Nader for firewall/proxy | Approve exact target/scope |
| Reset credentials or isolate endpoint | MANUAL / APPROVAL | Mahmoud; identity admin TBD | Verify account/host and approval |

### Malware

| Activity | Decision | Owner(s) | Rule |
|---|---|---|---|
| Enrich observed hash/process | AUTO | Mahmoud / Adam / Nader | Analyze only observed indicators |
| Collect process ancestry, persistence and network events | AUTO | Mahmoud / Adam / Nader | Read-only; record missing telemetry |
| AI triage/severity | AI → HUMAN | Assigned runner + SOC analyst | Separate confirmed execution from suspicion/scenario context |
| Isolate, kill, quarantine, block IOC | MANUAL / APPROVAL | Mahmoud (Windows), Adam (Linux), Nader (network) | Approve each target; verify rollback |
| Remove persistence and restore | MANUAL / APPROVAL | Relevant host owner + incident lead | Approved recovery plan |

### Brute Force

| Activity | Decision | Owner(s) | Rule |
|---|---|---|---|
| Count failures and correlate by account/source/host/window | AUTO | Mahmoud / Adam / Nader | Use actual records and approved threshold |
| Search for subsequent successful authentication | AUTO | Mahmoud / Adam; Nader network context | Do not join different source IPs without evidence |
| Enrich account/source/asset | AUTO | Identity admin TBD; Nader network | Missing identity data remains unknown |
| AI verdict/severity | AI → HUMAN | Assigned runner + SOC analyst | Success requires an actual successful-authentication record |
| Block source, disable/lock/reset account, terminate session | MANUAL / APPROVAL | Nader firewall; Mahmoud Windows/DC; Adam Linux | Approve each target; assess service-account/business impact |

### Data Exfiltration

| Activity | Decision | Owner(s) | Rule |
|---|---|---|---|
| Summarize destination, protocol, volume and time | AUTO | Nader; Adam; Mahmoud if Windows | Preserve direction, units and record refs |
| Correlate host/user, baseline and file/share access | AUTO | Nader / Adam / Mahmoud | Missing baseline/file access = do not infer sensitivity |
| AI exfiltration/impact assessment | AI → HUMAN | Assigned runner + SOC analyst | Large transfer alone does not prove customer-data loss |
| Block destination, stop transfer, isolate host, disable account | MANUAL / APPROVAL | Nader / Adam / Mahmoud by system | Approve exact target and business impact |
| Legal/privacy escalation | MANUAL | Incident lead/legal/privacy owner TBD | Human decision based on confirmed facts |

## 4. Non-negotiable approval gates

Never execute autonomously:
- Firewall/proxy blocking or network isolation.
- Endpoint/server isolation or shutdown.
- Process termination or file quarantine/deletion.
- Account disablement, lockout, privilege change or password reset.
- Email deletion/quarantine or sender/domain blocking.
- Recovery/restoration or production configuration changes.
- Legal/privacy notification or external communication.

Approval must be linked to the exact action and target. Approval of an alert is not blanket approval for every response action.

## 5. Confirmed owners and role gaps

| Person / role | Repository-confirmed responsibility |
|---|---|
| Nader | Network operator; FW-NILE-GW / pfSense / Zeek / Suricata; integration coordination |
| Mahmoud | Windows / Endpoint log owner |
| Adam | Linux / Web log owner |
| Role 5 — Playbook, Detection and Reporting Lead | Role named in shared template; person's name not specified |
| SOC analyst / incident lead | Human review role implied; named approver not specified |
| Email / identity / SIEM / SOAR / case platform admins | Not named in reviewed repository |

## 6. Missing inputs — provider required

| Missing item | Who must provide it |
|---|---|
| Detailed four playbooks, triggers, thresholds, fields, sequence and outcomes | Role 5 Playbook Lead (name to be confirmed), with Mahmoud/Adam/Nader validating source-specific steps |
| SIEM product, alert schema, rule IDs, webhook/API | Project lead names SIEM admin; Nader coordinates network requirements |
| SOAR product, workflow/webhook contract and connector permissions | Project lead names SOAR admin; Nader coordinates |
| Ticket/case platform, fields, duplicate handling and lifecycle | Role 5 / project lead nominates owner |
| Email telemetry and quarantine/block API | Email administrator (not named) |
| EDR/AV product and isolate/kill/quarantine interface | Mahmoud |
| Identity/AD owner and account-action interface | Identity/AD administrator (not named), with Mahmoud's DC evidence |
| Linux response permissions/interface | Adam |
| Firewall change API, approval and rollback method | Nader |
| Named SOC approver and approval workflow | Project lead / SOC lead |
| Agreed Ollama version and two daily queue-check times | Mahmoud, Adam and Nader; project lead coordinates |
| Native PCAP, Zeek `conn.log`, Suricata `eve.json`, DNS and raw logs | Nader; Mahmoud/Adam for cross-source evidence |
| Reconcile 2026-11-06 evidence vs 2026-11-10 scenario and observed `185.220.101.45` vs scenario IPs | Nader, Mahmoud, Adam provide evidence; project lead records decision |

## 7. Evidence cautions

Nader's Week 2 review says the network files are human-readable evidence notes, not native Zeek/Suricata exports; no PCAP or DNS query log is supplied. `cdn-update-check.net` is recorded as TLS SNI only. A hash in one IDS note is an empty-input placeholder. Two SSH alerts have different source IPs and must not be joined into one failed-then-successful chain.

## 8. Acceptance criteria

- [ ] Role 5 supplies the four detailed playbooks and names their owners.
- [ ] Source owners validate inputs and evidence fields.
- [ ] SIEM, SOAR and case platforms and administrators are selected.
- [ ] Read-only steps have approved permissions, logging and failure behavior.
- [ ] AI output uses the shared request ID and Evaluation Record.
- [ ] A human validates disposition, severity and claims.
- [ ] Every destructive action pauses for explicit approval tied to its target.
- [ ] Rejection, timeout, missing evidence and rollback are documented and tested.
- [ ] No action is marked complete without an execution record.
