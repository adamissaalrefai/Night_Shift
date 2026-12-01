# Week 3 - Consolidated SOAR Playbook Register

- **Owner:** Nada - Playbook, Detection and Reporting Lead
- **Version:** v1.0
- **Status:** Integration register; only the exfiltration and malware artifacts have been received/created.

| Scenario | Owner | Artifact | Test state | Integration state |
|---|---|---|---|---|
| Phishing | Mina | Not received on fetched branches | Not assessable | Pending |
| Malware | Nada | `W3_nada_malware-playbook_v1.md` | Test input absent | Design complete; test pending |
| Brute force | Adam | Not received on fetched branches | Not assessable | Pending |
| Data exfiltration | Mahmoud | `W3_mahmoud_exfiltration-playbook_v2.md` | Tabletop/mock evidence reviewed; limitations disclosed | Accepted for merged package |

## Common integration rules

- Every playbook must retain trigger, enrichment, decision gates, containment, ticketing, escalation, manual/automated labels, and a tested evidence bundle.
- Human approval is required for disabling accounts, deleting/quarantining evidence, legal/DPO notifications, and any action with business disruption.
- Any simulated enrichment must be labeled as simulated; no reputation, hash, or data-loss statement becomes fact without an attached source.
- Nader owns the integration diagram and automation decision matrix. This register links to, but does not replace, those deliverables.

## Final merge gate

Publish a final combined document only after all four owner playbooks, their test results, Nader's integration diagram/matrix, and the applicable cross-review signatures are in the repository.
