(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.NightShiftWorkflowCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function stamp(value) {
    return value || new Date().toISOString();
  }

  function addEvent(ticket, text, actor, at) {
    return {
      ...ticket,
      events: [...(ticket.events || []), {
        at: stamp(at),
        actor: actor || "System",
        text
      }]
    };
  }

  function assertOpen(ticket) {
    if (ticket.status === "Closed") throw new Error("Closed cases cannot be changed.");
  }

  function markTriaged(ticket, actor, at) {
    assertOpen(ticket);
    return addEvent({ ...ticket, status: "Triaged" }, "Case marked as triaged.", actor, at);
  }

  function addSimulatedEnrichment(ticket, actor, at) {
    assertOpen(ticket);
    const enrichment = {
      mode: "SIMULATED_ONLY",
      status: "Completed — demo only",
      note: "No live threat-intelligence or external lookup was performed. Verify indicators using an approved source before relying on reputation."
    };
    return addEvent({ ...ticket, enrichment }, "Simulated read-only enrichment recorded; no live lookup performed.", actor, at);
  }

  function requestApproval(ticket, action, requester, at) {
    assertOpen(ticket);
    if (!action || !String(action).trim()) throw new Error("Select an action before requesting approval.");
    const next = {
      ...ticket,
      status: "Approval Pending",
      approval: {
        status: "Pending",
        action: String(action).trim(),
        requestedBy: requester || "Nader",
        requestedAt: stamp(at),
        approver: null,
        note: null
      }
    };
    return addEvent(next, "Approval requested for: " + next.approval.action, requester || "Nader", at);
  }

  function approve(ticket, approver, note, at) {
    assertOpen(ticket);
    if (!ticket.approval || ticket.approval.status !== "Pending") throw new Error("There is no pending approval.");
    if (!approver || !String(approver).trim()) throw new Error("Approver name is required.");
    if (!note || !String(note).trim()) throw new Error("Approval rationale is required.");
    const approval = {
      ...ticket.approval,
      status: "Approved",
      approver: String(approver).trim(),
      note: String(note).trim(),
      decidedAt: stamp(at)
    };
    return addEvent({ ...ticket, approval }, "APPROVED by " + approval.approver + ": " + approval.note, approval.approver, at);
  }

  function reject(ticket, approver, note, at) {
    assertOpen(ticket);
    if (!ticket.approval || ticket.approval.status !== "Pending") throw new Error("There is no pending approval.");
    if (!approver || !String(approver).trim()) throw new Error("Approver name is required.");
    if (!note || !String(note).trim()) throw new Error("Rejection rationale is required.");
    const approval = {
      ...ticket.approval,
      status: "Rejected",
      approver: String(approver).trim(),
      note: String(note).trim(),
      decidedAt: stamp(at)
    };
    return addEvent({ ...ticket, approval }, "REJECTED by " + approval.approver + ": " + approval.note, approval.approver, at);
  }

  function recordMockExecution(ticket, actor, at) {
    assertOpen(ticket);
    if (!ticket.approval || ticket.approval.status !== "Approved") {
      throw new Error("Execution blocked: explicit approval is required.");
    }
    if (ticket.response && ticket.response.executed) throw new Error("A mock response is already recorded.");
    const response = {
      mode: "MOCK_ONLY",
      action: ticket.approval.action,
      executed: true,
      actor: actor || "Nader",
      executedAt: stamp(at),
      result: "Recorded in the mock case only. No external system was changed."
    };
    return addEvent({ ...ticket, status: "Contained (Mock)", response }, "MOCK ONLY — response recorded; no firewall, endpoint, identity or server API was called.", actor || "Nader", at);
  }

  function closeCase(ticket, actor, note, at) {
    assertOpen(ticket);
    if (!note || !String(note).trim()) throw new Error("A closure note is required.");
    const closure = {
      note: String(note).trim(),
      closedBy: actor || "SOC Analyst",
      closedAt: stamp(at)
    };
    return addEvent({ ...ticket, status: "Closed", closure }, "Case closed: " + closure.note, closure.closedBy, at);
  }

  return {
    markTriaged,
    addSimulatedEnrichment,
    requestApproval,
    approve,
    reject,
    recordMockExecution,
    closeCase
  };
});
