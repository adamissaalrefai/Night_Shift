# Week 3 — Nader Task Tracker

**Owner:** Nader — Operator, Network & Infrastructure  
**Branch:** `Nader`  
**Project:** Night_Shift — AI-Assisted SOC Automation & Full Incident Response Capstone  
**Updated:** 2026-12-02

| # | Assigned task / deliverable | Status | File |
|---:|---|---|---|
| 1 | Build integration diagram | Complete — draft ready for cross-review | `week3/integration-diagram.svg` |
| 2 | Build automation decision matrix | Complete — v1.1 ready for cross-review | `week3/automation-decision-matrix.md` |
| 3 | Prepare manual vs automated step summary | Complete — ready for cross-review | `week3/manual-vs-automated-summary.md` |
| 4 | Set up TheHive or mock ticketing | Complete — offline mock prototype | `week3/mock-ticketing/index.html` |
| 5 | Document mock ticketing workflow and data model | Complete | `week3/mock-ticketing-workflow.md` |
| 6 | Test mock ticketing approval/status workflow | Core workflow tests pass; browser UI smoke test remains a local user check | `week3/mock-ticketing/test-workflow.js`, `week3/mock-ticketing-test-results.md` |
| 7 | Provide shared playbook template | Complete | `week3/playbook-template.md` |
| 8 | Integrate team playbooks | Blocked on team hand-offs and cross-review | `week3/team-deliverable-status.md` |
| 9 | Adam cross-review of Nader's deliverables | Pending | Required by team cross-review circle |

## Scope decisions used for this draft

- Integration depth: **Mock workflow**.
- Ticketing: **Offline mock ticketing**, aligned to TheHive-style case fields; no live TheHive API.
- Enrichment: **Simulated/read-only**; no live VirusTotal/AbuseIPDB call.
- These are the implementation choices used in this draft. The team must record formal Day 0 agreement if it has not already done so.

## Team dependencies not owned by Nader

- **Mahmoud:** Data Exfiltration playbook v2 exists on `week1/mahmoud-benchmark`; Nada's final v2 re-review is pending.
- **Adam:** Brute Force playbook and test cases exist on `Adam/Week1`; six cross-review corrections remain pending.
- **Mina:** Phishing playbook and test results not found in inspected branches; Mina must provide them.
- **Nada:** Malware playbook, test results and merged four-playbook document not found in inspected branches; Nada must provide them.

## Definition of done

Nader's Week 3 work is ready for review. The team's Week 3 package is not fully accepted until Adam signs off Nader's work, the missing Mina/Nada hand-offs arrive, and Mahmoud's/Adam's playbook reviews are closed.
