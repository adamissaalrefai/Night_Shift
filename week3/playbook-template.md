# Week 3 — Shared SOAR Playbook Template

**Document ID:** `W3_<owner>_<incident-type>_playbook_v1.md`  
**Playbook ID:** `PB-SOAR-00X`  
**Owner:** [assigned person]  
**Cross-reviewer:** [reviewer]  
**Date (UTC):** [YYYY-MM-DD]  
**Integration depth:** Mock workflow  
**Status:** Draft / Tested (Mock) / Pending review / Accepted

## 1. Purpose and scope
- Incident type and MITRE ATT&CK mapping where evidence supports it.
- In-scope assets/accounts.
- What the playbook proves and does not prove.
- Scenario-only assumptions clearly separated from observed evidence.

## 2. Trigger
- Alert name and source.
- Exact fields and thresholds.
- Time window and deduplication rule.
- Evidence references and false-positive boundaries.

## 3. Enrichment
| Item | Source/tool | Automated or manual | Required output | Limitation |
|---|---|---|---|---|

## 4. Decision points
| Decision | Yes path | No/unknown path | Human approval required? |
|---|---|---|---|

## 5. Containment and recovery
| Action | Automated/manual | Approval/guardrail | Evidence preserved | Rollback |
|---|---|---|---|---|

## 6. Ticket creation
- Mock ticket/case ID.
- Title, severity, status, owner, affected assets and observables.
- Evidence references, limitations and approval state.
- Clearly state that no live TheHive API was called.

## 7. Escalation
| Recipient/role | Trigger | Target response time | Decision required |
|---|---|---|---|

## 8. Manual versus automated summary
| Step | Action | Mode | Reason/safety guardrail |
|---|---|---|---|

## 9. Test case and results
- Input evidence paths and hashes if available.
- Synthetic/public data confirmation.
- Test date/time and tester.
- Expected vs observed result, evidence reference, Pass/Fail and reviewer.
- Label tabletop/mock tests as such; never claim a live action without a live action record.

## 10. Limits and human validation
- Missing logs, unverified IOCs, simulated enrichment, timestamp conflicts.
- Human approval gates and rollback.
- AI output must be validated against raw evidence.

## 11. Cross-review sign-off
| Reviewer | Decision | Corrections | Date UTC |
|---|---|---|---|
