# Week 3 — Mock Ticketing Test Results

- **Owner:** Nader
- **Test mode:** Offline workflow-core tests + static browser-script syntax validation
- **Data:** Synthetic/demo case only
- **Live integrations:** None
- **Date:** 2026-12-02

## Automated workflow tests

Executed:

```bash
node test-workflow.js
node --check workflow-core.js
```

Result: **9/9 workflow-core tests passed** and the workflow core passed Node.js syntax validation.

| Test ID | Test | Expected result | Result |
|---|---|---|---|
| TC-01 | Mark a new case as triaged | Status becomes `Triaged` and audit event is added | PASS |
| TC-02 | Request approval for an exact response action | Status becomes `Approval Pending`; action is recorded | PASS |
| TC-03 | Attempt mock execution before approval | Operation is rejected; no response record is created | PASS |
| TC-04 | Approve with approver identity and rationale | Approval becomes `Approved`; audit event is added | PASS |
| TC-05 | Record mock execution after approval | Status becomes `Contained (Mock)` and record is marked `MOCK_ONLY` | PASS |
| TC-06 | Reject a pending approval | Approval becomes `Rejected`; execution remains blocked | PASS |
| TC-07 | Close without a closure note | Operation is rejected | PASS |
| TC-08 | Close with a closure note | Status becomes `Closed`; closure note is recorded | PASS |
| TC-09 | Modify a closed case | Operation is rejected | PASS |

The inline browser script was also extracted from `index.html` and passed `node --check`.

## Browser UI smoke test

**Not completed in the test environment.** The available Chromium session blocked both local `file://` and localhost navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`. This is an environment restriction, not a recorded application pass.

When running locally, verify:
- [ ] Demo case loads on first open.
- [ ] Case creation form adds a new case.
- [ ] Search filters cases.
- [ ] Simulated enrichment adds an audit entry without claiming live TI.
- [ ] Approval request, approve/reject and mock execution controls follow the gate.
- [ ] JSON export downloads the current cases.
- [ ] Refresh preserves cases in the same browser profile.
- [ ] Reset demo data restores the sample case.

## Test boundary

These tests validate the local workflow logic and JavaScript syntax. They do **not** validate a live SIEM alert, SOAR engine, TheHive server, VirusTotal, firewall, EDR, Active Directory, mail gateway or server API. No live containment or recovery action was executed.
