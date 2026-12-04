const assert = require("node:assert/strict");
const core = require("./workflow-core.js");

function fresh() {
  return {
    id: "MOCK-TEST-001",
    title: "Test incident",
    status: "New",
    events: []
  };
}

let t = core.markTriaged(fresh(), "Tester", "2026-12-02T09:00:00Z");
assert.equal(t.status, "Triaged");
assert.equal(t.events.length, 1);
console.log("PASS TC-01 triage transition");

t = core.requestApproval(t, "Temporary external IP block", "Tester", "2026-12-02T09:01:00Z");
assert.equal(t.status, "Approval Pending");
assert.equal(t.approval.status, "Pending");
console.log("PASS TC-02 approval request");

assert.throws(
  () => core.recordMockExecution(t, "Tester", "2026-12-02T09:02:00Z"),
  /explicit approval is required/
);
assert.equal(t.response, undefined);
console.log("PASS TC-03 execution blocked before approval");

t = core.approve(t, "SOC Lead", "External destination corroborated; demo-only approval.", "2026-12-02T09:03:00Z");
assert.equal(t.approval.status, "Approved");
assert.equal(t.approval.approver, "SOC Lead");
console.log("PASS TC-04 approval requires approver and rationale");

t = core.recordMockExecution(t, "Tester", "2026-12-02T09:04:00Z");
assert.equal(t.status, "Contained (Mock)");
assert.equal(t.response.mode, "MOCK_ONLY");
assert.match(t.response.result, /No external system was changed/);
console.log("PASS TC-05 mock-only execution after approval");

let rejected = core.requestApproval(fresh(), "Disable account", "Tester", "2026-12-02T09:05:00Z");
rejected = core.reject(rejected, "SOC Lead", "Insufficient evidence; do not disable.", "2026-12-02T09:06:00Z");
assert.equal(rejected.approval.status, "Rejected");
assert.throws(() => core.recordMockExecution(rejected, "Tester"), /explicit approval is required/);
console.log("PASS TC-06 rejected action cannot execute");

assert.throws(() => core.closeCase(fresh(), "Tester", ""), /closure note is required/);
console.log("PASS TC-07 closure note required");

t = core.closeCase(t, "SOC Lead", "Mock workflow demonstration completed; no live containment.", "2026-12-02T09:07:00Z");
assert.equal(t.status, "Closed");
assert.ok(t.closure.closedAt);
console.log("PASS TC-08 closure with audit record");

assert.throws(() => core.markTriaged(t, "Tester"), /Closed cases cannot be changed/);
console.log("PASS TC-09 closed case is immutable");

console.log("\n9/9 workflow core tests passed.");
