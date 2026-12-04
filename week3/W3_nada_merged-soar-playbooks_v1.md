# Week 3 - Consolidated SOAR Playbook Register

- **Owner:** Nada - Playbook, Detection and Reporting Lead
- **Version:** v1.1
- **Status:** All four owner playbooks and Nader's integration materials have been located and indexed. Final package acceptance still requires the open cross-reviews listed below.

| Scenario | Owner | Artifact | Test state | Integration state |
|---|---|---|---|---|
| Phishing | Mina | `origin/mina-week1:week3/W3_mina_phishing-playbook_v1.md` | 5/5 mock workflow tests pass; email telemetry remains unavailable | Nader cross-review pending; queued AI outputs partly available |
| Malware | Nada | `W3_nada_malware-playbook_v1.md` | 5 tabletop checks pass using Mahmoud Week 4 synthetic evidence | Mahmoud/Mina cross-review pending |
| Brute force | Adam | `origin/Adam/Week1:week3/week_3_soar_brute_force_playbook.md` | Six mock tests documented | Mahmoud accepted with minor corrections; Adam v2 revision pending |
| Data exfiltration | Mahmoud | `origin/week1/mahmoud-benchmark:week3/W3_mahmoud_exfiltration-playbook_v2.md` | Tabletop/mock evidence reviewed; limitations disclosed | Accepted by Nada for merged package |

## Common integration rules

- Every playbook must retain trigger, enrichment, decision gates, containment, ticketing, escalation, manual/automated labels, and a tested evidence bundle.
- Human approval is required for disabling accounts, deleting/quarantining evidence, legal/DPO notifications, and any action with business disruption.
- Any simulated enrichment must be labeled as simulated; no reputation, hash, or data-loss statement becomes fact without an attached source.
- Nader owns the integration diagram and automation decision matrix. This register links to, but does not replace, those deliverables: `origin/Nader:week3/integration-diagram.svg`, `integration-architecture.md`, `automation-decision-matrix.md`, `manual-vs-automated-summary.md`, and `mock-ticketing-test-results.md`.

## Final merge gate

## Open acceptance items

1. Adam's `week_3_soar_brute_force_playbook_v2.md` is now present; Mahmoud's v2 re-check/sign-off remains required.
2. Nader cross-reviews Mina's phishing playbook and test results.
3. Mahmoud and Mina cross-review Nada's malware tabletop result.
4. Adam completes cross-review/sign-off of Nader's integration package; Nader's browser UI smoke test remains local/manual because the remote test environment blocked `file://` and localhost.
5. The team records a final repository integration/PR decision. Raw branch artifacts must not be silently rewritten.
