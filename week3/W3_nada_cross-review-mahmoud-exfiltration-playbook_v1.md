# Week 3 Cross-Review - Mahmoud Data Exfiltration Playbook

- **Reviewer:** Nada - Playbook, Detection and Reporting Lead
- **Reviewed artifact:** `W3_mahmoud_exfiltration-playbook_v1.md`, branch `week1/mahmoud-benchmark`, commit `5690367`
- **Date:** 2026-12-01 UTC
- **Decision:** v1 accepted with corrections; v2 accepted after re-review.

## Strengths

The playbook contains the required trigger, enrichment, decision points, containment, mock ticket, escalation, manual-versus-automated matrix, and a documented test case. The manual approval gates for process termination, archive quarantine, account disablement, and executive escalation are appropriate safeguards.

## Required corrections

| ID | Issue | Required correction |
|---|---|---|
| CR-01 | The playbook labels destination reputation as `100%` malicious and records a reputation result, but no lookup output is committed. | Change to “reputation lookup simulated/not evidenced” or attach the documented lookup output. |
| CR-02 | The embedded SHA-256 `9f86...` is not supported by the source evidence; the other supplied hash is the empty-file hash. | Do not call either a validated malware hash. Capture a calculated archive hash during a real test. |
| CR-03 | The ticket calls the incident “Confirmed Confidential Data Exfiltration.” | Change to “Suspected data exfiltration / large outbound transfer”; archive contents were not inspected. |
| CR-04 | The stated user and archive path are not consistently supported by the Week 2 network evidence. | Cite exact evidence IDs or label scenario-only fields as assumptions. |
| CR-05 | The test records automated block/isolation as passed without a ticket, API response, rule ID, or EDR evidence. | Call this a tabletop/mock-workflow result, or attach execution evidence. |
| CR-06 | The playbook does not acknowledge the date and infrastructure conflicts between scenario and evidence. | Add an evidence-limitation section and preserve original timestamps. |

## Sign-off

| Reviewer | Status | Date UTC |
|---|---|---|
| Nada | Corrections issued | 2026-12-01 |
| Mahmoud | Pending acknowledgement / revision | |

## V2 follow-up review

**Reviewed artifact:** `W3_mahmoud_exfiltration-playbook_v2.md`, branch `week1/mahmoud-benchmark`, commit `e8cc1f9`.

All six v1 corrections are closed:

- TI reputation is clearly simulated/not evidenced.
- Placeholder hashes are not presented as validated malware or archive hashes.
- The case is titled suspected exfiltration/large transfer, not confirmed data loss.
- Scenario-only user/path fields are labeled and separated from network evidence.
- Block, isolation, and ticket actions are clearly tabletop/mock results.
- Date and infrastructure conflicts are preserved and disclosed.

**Nada v2 decision:** Accept for the Week 3 merged-playbook package as a documented tabletop/mock workflow. It must not be represented as a live SOAR deployment or proof of data loss.
