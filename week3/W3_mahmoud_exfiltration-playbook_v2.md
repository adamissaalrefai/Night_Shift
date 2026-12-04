# Week 3 SOAR Playbook: Data Exfiltration (v2)

- **Document ID:** `W3_mahmoud_exfiltration-playbook_v2.md`
- **Playbook ID:** `PB-SOAR-001`
- **Owner:** Mahmoud Hatem (Role 1: Operator - Windows & Endpoint)
- **Cross-reviewer:** Nada (Role 5: Playbook, Detection and Reporting Lead)
- **Date (UTC):** 2026-12-01
- **Integration depth:** Mock workflow
- **Status:** Tested (Revised per Cross-Review CR-01 through CR-06; pending v2 acceptance)

---

## 1. Purpose and scope

This playbook defines the deterministic SOAR response workflow for **suspected Windows endpoint data staging and large outbound HTTPS transfer** within the NileTech Financial Services capstone scenario.

- **Affected assets in scope:** Windows workstations in `10.10.10.0/24` (specifically `WS-FIN-01 / 10.10.10.15` in the test case), Active Directory user accounts (scenario test user `NILETECH\sara.ahmed`), and perimeter egress telemetry (`FW-NILE-GW` in the synthetic test case).
- **What this playbook does NOT prove or cover:**
  - It does **not** prove that confidential data was actually exfiltrated or lost, because archive contents (`fin_records_exfil.7z`) were neither decrypted nor inspected (addresses CR-03).
  - It does **not** prove live firewall blocking, EDR isolation, or live ticketing API execution occurred; all containment and ticketing outputs in this document are **tabletop / mock-workflow** results (addresses CR-05).
  - It does **not** include live threat-intelligence verification; reputation checks are explicitly marked as simulated / not evidenced (addresses CR-01).
  - It does **not** include AI/LLM execution steps per the agreed Week 3 team scope adjustment.

---

## 2. Trigger

The playbook triggers when the SIEM correlates suspicious endpoint archiving and PowerShell upload activity with anomalous outbound data transfer:

- **Condition A (Endpoint Archiving + PowerShell Upload — Synthetic Endpoint Test Case):**
  - Windows Security EventID `4688` spawning `7z.exe` (or similar archiver) referencing a target folder (`[EXFIL-01]`, `2026-11-06T08:46:40Z`), **AND**
  - Sysmon EventID `11` creating an archive file (`> 10 MB`) in a public staging path (`[EXFIL-02]`, `2026-11-06T08:48:10Z`), **AND**
  - PowerShell Script Block Logging EventID `4104` executing `Invoke-RestMethod` / `Invoke-WebRequest` with `-Method Post` and `-InFile` within a 10-minute window (`[EXFIL-03]`, `2026-11-06T08:48:12Z`).
- **Condition B (Network Egress Threshold — Synthetic Test Case / Scenario Correlation):**
  - Firewall/IDS egress alert (`AlertID: 2031500` in `[EXFIL-04]`, `2026-11-06T08:48:12Z`) showing outbound transfer `> 10 MB` (`54,829,100 bytes / 54.8 MB`) from `10.10.10.15` to external IP `185.220.101.45` on non-standard HTTPS port `8443`.
- **Evidence references & source boundary (CR-04):** `[EXFIL-01]` through `[EXFIL-04]` originate from `evidence/W3_mahmoud_soar-exfil-testcase_2026-11-13T1000Z.log`. User identity (`NILETECH\sara.ahmed`) and archive path (`C:\Users\Public\fin_records_exfil.7z` / `C:\Finance\Confidential\*`) are sourced from this synthetic endpoint test case and treated as **scenario-only assumptions** where not independently supported by Week 2 network-only evidence.

---

## 3. Enrichment

| Enrichment item | Source/tool | Automated or manual | Output required | Limitation |
| :--- | :--- | :--- | :--- | :--- |
| Asset and user context | Active Directory / internal asset inventory (mock lookup) | Automated (Mock) | Host role (`WS-FIN-01`), subnet (`10.10.10.0/24`), user department (`NILETECH\sara.ahmed` — scenario assumption) | No live AD/CMDB query committed; user-to-transfer attribution is only in the synthetic endpoint test case, not confirmed by Week 2 network logs (CR-04). |
| Process/file/network context | Windows Security (`4688`), Sysmon (`11`), PowerShell (`4104`), Firewall/IDS logs | Automated (Log parse) | Parent/child command line, staging path, transfer size (`54.8 MB`), destination IP/port (`185.220.101.45:8443`) | Synthetic archive string (`9f86...` in `[EXFIL-02]`) is **not** a validated malware or real archive hash; a true SHA-256 hash must be computed during live acquisition (CR-02). Archive contents were not inspected (CR-03). |
| Reputation lookup, if available | External Threat Intel (VirusTotal / AbuseIPDB) | Simulated / Not evidenced | Destination IP reputation and known C2 categorization for `185.220.101.45` | **Reputation lookup simulated / not evidenced**; no live API lookup output is committed to the repository, so no `100%` malicious score is claimed as verified evidence (CR-01). |

---

## 4. Decision points

| Decision | Yes path | No/unknown path | Human approval required? |
| :--- | :--- | :--- | :--- |
| **DP-01:** Does correlated telemetry show `> 25 MB` outbound transfer to an external non-standard port (`8443`) paired with archive + PowerShell POST activity? | Escalate workflow to High/Critical suspected exfiltration path; queue containment actions and generate a mock incident ticket. | Create a Medium-severity triage ticket for manual Tier-1 business-justification review. | No (Automated rule-based routing in mock workflow) |
| **DP-02:** Is external destination reputation verified as malicious via documented lookup output? | Raise confidence level and attach committed Threat Intel output to the case. | Treat destination reputation as **unverified / simulated** and require analyst verification before permanent perimeter blocks or executive breach claims (CR-01). | Yes (Analyst review of lookup evidence) |
| **DP-03:** Should disruptive endpoint/identity actions (process kill, file quarantine, AD account disablement) be executed? | Execute process termination, forensic quarantine with calculated SHA-256 capture, and AD account disablement. | Maintain monitoring/isolation state and gather additional volatile/disk evidence before modifying host state. | Yes (Mandatory human approval gate) |
| **DP-04:** Has human inspection confirmed that actual confidential/regulated data was inside the transferred archive? | Initiate formal Incident Commander, Legal, and DPO notification workflow with documented evidence. | Keep classification strictly as **Suspected data exfiltration / large outbound transfer**; do not trigger breach notifications prematurely (CR-03). | Yes (Mandatory human forensic confirmation) |

---

## 5. Containment and recovery actions

| Action | Automated or manual | Approval/guardrail | Evidence preserved | Rollback |
| :--- | :--- | :--- | :--- | :--- |
| Block outbound/inbound traffic to `185.220.101.45` (including port `8443`) on perimeter and host firewall | Automated (Proposed in workflow; tabletop/mock only) | Guardrail: exclude SOC management IPs; verify destination is not an approved partner IP if reputation is unverified. | Firewall rule change log, policy rule ID, and active session snapshot prior to block (required in live run). | Remove temporary block rule by rule ID after Tier-2 IR sign-off. |
| Network-isolate `WS-FIN-01 (10.10.10.15)` from internal VLANs | Automated (Proposed in workflow; tabletop/mock only) | Guardrail: preserve SOC/EDR management channel to avoid locking out responders. | Active network connections (`netstat`), ARP cache, and isolation timestamp/EDR action ID (required in live run). | Release host isolation in EDR/switch ACL after eradication and verification. |
| Terminate active `powershell.exe` upload process and quarantine staging archive (`fin_records_exfil.7z`) | Manual | Mandatory Tier-2 human approval before altering volatile state or moving files. | Capture process memory/command line, copy staging file to read-only forensic storage, and **calculate verified SHA-256 hash during live capture** (CR-02). | Restore quarantined file from forensic vault only if confirmed benign false positive. |
| Disable `NILETECH\sara.ahmed` (scenario assumption) and revoke active Kerberos/NTLM sessions | Manual | Mandatory Tier-2 human approval + confirmation that user attribution matches endpoint telemetry (CR-04). | AD logon history (`4624`/`4648`), TGT/session logs, and account state change (`4725`). | Re-enable AD account and issue forced password reset after clean host rebuild. |
| Recovery: rebuild/re-image workstation and audit lateral connections to `DC-NILE-01 (10.10.20.5)` | Manual | Requires Tier-2 IR Lead approval and clean verification scan; **not executed in this mock test**. | Forensic disk image retained prior to wipe; clean baseline hash recorded post-rebuild. | N/A (Recovery is post-eradication; revert to golden image if post-recovery anomaly occurs). |

---

## 6. Ticket creation

> **Mock Ticketing Label:** No live TheHive or SOAR ticketing instance was executed. The case record below is a **mock ticketing payload** created for tabletop/mock-workflow validation (addresses CR-05).

```json
{
  "ticketing_mode": "MOCK_WORKFLOW_ONLY (No live TheHive API response)",
  "case_id": "MOCK-CASE-2026-1106-EXFIL01",
  "title": "[HIGH] Suspected data exfiltration / large outbound transfer from WS-FIN-01 to 185.220.101.45:8443",
  "severity": "High (Pending forensic inspection of archive contents)",
  "tlp": "TLP:AMBER",
  "owner": "SOC-Tier2-IR (Assigned in mock workflow)",
  "containment_state": "Not executed live — Tabletop / Mock workflow planned actions only",
  "affected_assets": ["WS-FIN-01 (10.10.10.15)"],
  "scenario_assumed_user": "NILETECH\\sara.ahmed (Source: W3 synthetic endpoint test case [EXFIL-01]; not confirmed in W2 network logs)",
  "mitre_attack_mapped": ["T1560.001 - Archive via Utility (suspected)", "T1041 - Exfiltration Over C2 Channel (suspected)"],
  "observables": [
    {
      "type": "ip",
      "value": "185.220.101.45",
      "port": 8443,
      "reputation": "Reputation lookup simulated / not evidenced"
    },
    {
      "type": "filename",
      "value": "C:\\Users\\Public\\fin_records_exfil.7z",
      "size_bytes": 54829100,
      "source_note": "Scenario-only path from synthetic test log [EXFIL-01]/[EXFIL-02]; contents not inspected",
      "sha256_status": "Not a validated malware/archive hash; placeholder string in test log only — calculate during real test"
    }
  ],
  "evidence_references": [
    "evidence/W3_mahmoud_soar-exfil-testcase_2026-11-13T1000Z.log ([EXFIL-01] to [EXFIL-04])"
  ]
}
```

---

## 7. Escalation

> **Evidence & Approval Guardrail:** No legal, DPO, executive notification, confirmed data-loss declaration, or live recovery actions occurred during this test. All escalations below are conditional workflow steps requiring human verification and approval.

| Escalation recipient | Trigger condition | Target response time | Decision required |
| :--- | :--- | :--- | :--- |
| **Tier-2 Incident Response Lead** | Mock/SIEM trigger on correlated archiving + PowerShell POST + `> 25 MB` outbound transfer (`[EXFIL-01]`–`[EXFIL-04]`). | `< 15 minutes` (target SLA) | Validate raw endpoint/network logs, approve host isolation/account disablement, and initiate live archive acquisition. |
| **Network & AD Operations Leads** | Confirmed endpoint compromise on `WS-FIN-01 (10.10.10.15)`. | `< 30 minutes` (target SLA) | Audit lateral traffic toward `DC-NILE-01 (10.10.20.5)` and verify perimeter egress block rules. |
| **Incident Commander / CISO / DPO / Legal** | **Only if** human forensic inspection confirms sensitive/regulated data was inside the transferred archive (DP-04 = Yes). | `< 1 hour` after human forensic confirmation | Determine formal breach classification, regulatory/DPO notification obligations, and executive communications. |

---

## 8. Manual versus automated summary

| Step | Action | Mode | Reason / safety guardrail |
| :--- | :--- | :--- | :--- |
| 1 | Correlate EventID `4688`, Sysmon `11`, EventID `4104`, and egress alert `2031500` | Automated | Deterministic SIEM rule; read-only alerting with zero host disruption. |
| 2 | Extract command line, file size, source/destination IPs, and port from logs | Automated | Fast structured parsing; unvalidated hashes and simulated TI must be flagged explicitly. |
| 3 | External IP/hash Threat Intel lookup | Simulated / Manual verification | No live TI feed committed; analyst must verify reputation before attributing C2 status (CR-01). |
| 4 | Route severity based on transfer volume (`> 25 MB`) and non-standard port (`8443`) | Automated | Transparent threshold gate; keeps label as *suspected* until archive inspection (CR-03). |
| 5 | Block external IP `185.220.101.45` and isolate `WS-FIN-01` | Automated (Proposed; tabletop/mock only) | High-speed bleed prevention in live SOAR; requires SOC-subnet allowlist and committed execution evidence in production (CR-05). |
| 6 | Terminate `powershell.exe`, quarantine staging archive, and compute live SHA-256 | Manual | Human approval prevents volatile evidence loss and ensures real hash capture (CR-02). |
| 7 | Disable AD user account (`NILETECH\sara.ahmed`) and revoke sessions | Manual | Human approval prevents business lockout on false positives or unverified user attribution (CR-04). |
| 8 | Generate incident ticket (`MOCK-CASE-2026-1106-EXFIL01`) | Automated (Mock schema) | Standardizes case observables and evidence references; labeled clearly as mock ticketing. |
| 9 | Escalate to Incident Commander / CISO / DPO / Legal | Manual | Strictly requires human forensic proof of archive contents and confirmed data exposure (CR-03). |

---

## 9. Test case and results

### Test input

- **Evidence file(s):** `evidence/W3_mahmoud_soar-exfil-testcase_2026-11-13T1000Z.log`
- **Evidence hash(es):** `SHA256:e13aa01cf0ff3b1c2324ee9bf98ced3d3cd13d2bea65cecf47b5dbea3fcedc01`
- **Synthetic/public data confirmation:** Confirmed 100% synthetic test telemetry created for the NileTech Financial Services capstone exercise; contains no real company, customer, or personal data.
- **Test date/time (UTC):** `2026-12-01` (revision/tabletop walkthrough date; original synthetic event timestamps `2026-11-06T08:46:40Z`–`2026-11-06T08:48:12Z` and evidence filename timestamp `2026-11-13T1000Z` are preserved unchanged per CR-06).
- **Tester:** Mahmoud Hatem (Role 1: Operator - Windows & Endpoint)

### Results

| Test step | Expected behavior | Observed result | Evidence reference | Pass/Fail | Reviewer |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1. Trigger correlation | Match `7z.exe` archiving + PowerShell `Invoke-RestMethod` POST + `> 10 MB` egress alert within 10 minutes | **Tabletop / Mock-workflow result:** Conditions matched logically across the 4 synthetic lines (`08:46:40Z` to `08:48:12Z`). No live SIEM rule execution log attached. | `[EXFIL-01]`, `[EXFIL-02]`, `[EXFIL-03]`, `[EXFIL-04]` | Pass (Tabletop / Mock) | Pending (Nada) |
| 2. Context & TI enrichment | Extract host/transfer fields; flag TI as simulated and do not validate placeholder hash | **Tabletop / Mock-workflow result:** Extracted `WS-FIN-01`, `54.8 MB`, `185.220.101.45:8443`. Reputation explicitly marked `simulated / not evidenced` (CR-01); `9f86...` excluded as unvalidated placeholder (CR-02). | `[EXFIL-02]`, `[EXFIL-04]` | Pass (Tabletop / Mock) | Pending (Nada) |
| 3. Decision points (DP-01 to DP-04) | Route to suspected exfiltration path; hold disruptive and breach-notification actions for human approval | **Tabletop / Mock-workflow result:** DP-01 triggered suspected exfiltration path; DP-02/DP-03/DP-04 properly gated on human verification and archive inspection (CR-03). | `[EXFIL-01]`–`[EXFIL-04]` | Pass (Tabletop / Mock) | Pending (Nada) |
| 4. Containment actions (block & isolation) | Queue C2 IP block (`185.220.101.45`) and workstation isolation (`10.10.10.15`); hold manual actions | **Tabletop / Mock-workflow result:** Action plan validated on paper only. **No live firewall rule ID, API response, or EDR isolation evidence exists** (CR-05). | `[EXFIL-04]` (input only; no live execution artifact) | Pass (Tabletop / Mock) | Pending (Nada) |
| 5. Mock ticket creation | Populate mock case schema with suspected title, scenario assumptions labeled, and evidence refs | **Tabletop / Mock-workflow result:** Mock JSON ticket `MOCK-CASE-2026-1106-EXFIL01` created with title *"Suspected data exfiltration / large outbound transfer"*; no live TheHive ticket ID exists (CR-03, CR-05). | `[EXFIL-01]`–`[EXFIL-04]` | Pass (Tabletop / Mock) | Pending (Nada) |

---

## 10. Limits and human validation

This section explicitly documents all evidence gaps, simulated components, and scenario conflicts (addressing CR-01 through CR-06):

1. **Simulated Reputation Lookup (CR-01):** Destination IP `185.220.101.45` is treated as `reputation lookup simulated / not evidenced`. No live VirusTotal, AbuseIPDB, or TI API output is committed to the repository, and no `100%` malicious score is claimed.
2. **Unvalidated Archive Hash (CR-02):** The SHA-256 string `9f86d081...` present inside `[EXFIL-02]` of the synthetic test log is a synthetic placeholder (not a validated malware or real archive hash), and any empty-file SHA-256 hash is likewise invalid as evidence. During a real test or live incident, the responder must acquire the archive and compute its actual SHA-256 hash.
3. **Uninspected Archive Contents (CR-03):** Neither the contents nor the password-protected files inside `fin_records_exfil.7z` were inspected. Therefore, this playbook classifies the event strictly as **Suspected data exfiltration / large outbound transfer**, not confirmed confidential data loss.
4. **Scenario-Only Fields vs. Week 2 Network Evidence (CR-04):** The username (`NILETECH\sara.ahmed`) and archive path (`C:\Users\Public\fin_records_exfil.7z` / `C:\Finance\Confidential\*`) appear in the Week 3 synthetic endpoint test case (`[EXFIL-01]`–`[EXFIL-03]`) and represent **scenario assumptions** not independently established by Week 2 network-only telemetry.
5. **Tabletop / Mock Workflow Limitation (CR-05):** Automated firewall blocking, EDR host isolation, and TheHive ticketing were walked through as a **tabletop / mock workflow** only. No live API responses, firewall rule IDs, ticket IDs, or EDR isolation logs were generated or committed.
6. **Date and Infrastructure Conflicts Preserved (CR-06):** Original timestamps across the repository are preserved without alteration despite cross-week scenario inconsistencies:
   - Week 1 / TR-04 artifacts reference `2026-11-10` UTC.
   - Week 2 logs and Week 3 synthetic exfiltration events (`[EXFIL-01]`–`[EXFIL-04]`) reference `2026-11-06` UTC.
   - The Week 3 evidence filename (`W3_mahmoud_soar-exfil-testcase_2026-11-13T1000Z.log`) carries collection timestamp `2026-11-13T1000Z`.
   - Cross-review and `v2` revision occurred on `2026-12-01` UTC.
   - Infrastructure labels such as `FW-NILE-GW` in the synthetic test case represent simulated scenario devices rather than a unified live lab firewall.
7. **Human Validation & AI Policy:** No AI steps are executed in this playbook. Per team rules, any AI output used elsewhere in the project is never evidence until a human reviewer verifies it against the stated raw sources. All disruptive containment actions (process termination, file quarantine, AD account disablement) and external/executive escalations require explicit human approval.

---

## 11. Cross-review sign-off

| Reviewer | Decision | Corrections required | Date UTC |
| :--- | :--- | :--- | :--- |
| Nada (v1 review) | Accept with corrections | CR-01 through CR-06 issued against `W3_mahmoud_exfiltration-playbook_v1.md` (`commit 5690367`) | 2026-12-01 |
| Mahmoud (Author revision) | Revisions submitted (`v2`) | Applied Week 3 SOAR Playbook Template (11 sections) and resolved CR-01 through CR-06 in `W3_mahmoud_exfiltration-playbook_v2.md` | 2026-12-01 |
| Nada (v2 re-review) | Pending | Verify closure of CR-01 through CR-06 for final acceptance | Pending |