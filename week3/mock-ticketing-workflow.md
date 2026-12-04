# Week 3 — Mock Ticketing Workflow Setup

## 1. Selected implementation

- **Mode:** Offline mock workflow.
- **Ticketing:** Local Mock Ticketing Board with TheHive-aligned case fields.
- **Enrichment:** Simulated only; no VirusTotal/AbuseIPDB or other external API calls.
- **Runtime:** Any modern desktop browser; no installation, account, backend or internet connection required.
- **Persistence:** Browser `localStorage`.
- **Safety:** Every response execution is recorded as `MOCK_ONLY`; the app has no real firewall, EDR, AD, email, SIEM, SOAR or server connector.

This is the Week 3 fallback to a mock ticketing flow. It is not a deployed TheHive instance.

## 2. Run it

1. Extract the Week 3 folder.
2. Open `mock-ticketing/index.html` in Chrome, Edge or Firefox.
3. The demo case loads automatically on first run.
4. Select a case to inspect its evidence, limitations and audit timeline.
5. Use the controls to mark it triaged, run simulated enrichment, request approval, approve/reject, record a mock execution and close the case.
6. Use **Export JSON** to save the current case records.
7. Use **Reset demo data** to restore the original sample case.

No server is required. Data stays in the browser profile on that computer.

## 3. Included demo case

**Case ID:** `MOCK-CASE-2026-1106-EXFIL01`  
**Type:** Data Exfiltration — suspected  
**Asset:** `WS-FIN-01` (`10.10.10.15`)  
**Destination:** `185.220.101.45:8443`  
**Evidence:** Mahmoud's synthetic Week 3 test lines `[EXFIL-01]`–`[EXFIL-04]`, with related Nader Week 2 references `FW-04`, `IDS-06`, `LINE-04`.

**Important limitations shown in the case:**
- The event timestamps are from 2026-11-06; the unified scenario window is 2026-11-10.
- The W2 network files are human-readable evidence summaries, not native PCAP/Zeek/Suricata exports.
- The W3 test is synthetic.
- Archive contents were not inspected; data loss is not confirmed.
- Threat-intelligence lookup is simulated/not evidenced.
- The hash in the synthetic evidence is a placeholder and is not treated as a validated archive hash.
- The username/path in the W3 synthetic endpoint test are not independently confirmed by the W2 network-only evidence.

The sample is deliberately classified **Needs Investigation / Suspected**, not confirmed breach.

## 4. Workflow states

`New → Triaged → Approval Pending → Contained (Mock) → Closed`

- **New:** case created; no action taken.
- **Triaged:** analyst has reviewed the initial alert.
- **Approval Pending:** exact action and target submitted for human decision.
- **Contained (Mock):** an approved action was recorded as a mock event only; no external system was changed.
- **Closed:** a human supplied a closure note. This is a demonstration state, not proof of real recovery.

A rejected approval leaves the case open and records the rejection reason. An action cannot be recorded as executed before approval.

## 5. Case fields

| Field | Purpose |
|---|---|
| Case ID | Stable mock case identifier |
| Title / incident type | Human-readable summary and playbook family |
| Severity | Case severity, separate from unvalidated source alert severity |
| Status | Workflow state |
| Owner | Assigned responder |
| Asset / source / destination | Affected entities, only when supported by the case input |
| Observed time | Original evidence time, unchanged |
| Evidence references | Source file plus event/line identifiers |
| Limitations | Unknowns, conflicts, simulated data and source quality |
| Approval | Exact action, requester, approver, decision, timestamp and note |
| Response record | `MOCK_ONLY`, action, actor and timestamp |
| Timeline | Append-only demonstration audit events |
| Closure | Human closure note and timestamp |

## 6. Approval gate

The UI enforces this sequence:
1. Request an action against the selected case.
2. Case enters `Approval Pending`.
3. A named approver accepts or rejects with a note.
4. The **Record mock execution** control is enabled only after approval.
5. The audit timeline explicitly says no live system was changed.

The mock app cannot perform a real response action. Live integration would require separate credentials, access controls, change approval, connector implementation and production testing.

## 7. Failure handling

- No evidence / missing connector: field stays `Unknown`.
- Rejected approval: no execution; case remains open.
- Attempted execution before approval: blocked by workflow logic and tested.
- Closed case: no new approval or execution.
- Export: JSON contains the current local mock records only.
