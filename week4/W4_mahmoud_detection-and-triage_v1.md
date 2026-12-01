# Week 4 Incident Response Report Section: Detection and Triage

- **Document ID:** `W4_mahmoud_detection-and-triage_v1.md`
- **Owner:** Mahmoud Hatem (Role 1: Operator - Windows & Endpoint)
- **Cross-reviewer:** Nada (Role 5: Playbook, Detection and Reporting Lead)
- **Date (UTC):** 2026-12-01
- **Status:** Draft v1 (Compiled against raw endpoint evidence alongside AI draft `20261201-w4-detection-triage-draft-llama31`; pending cross-review and final report template alignment)
- **AI-Assistance Labeling:** Companion AI draft generated via local `Llama 3.1 8B Instruct (Q4_K_M)` (`20261201-w4-detection-triage-draft-llama31`, `num_ctx=8192, temperature=0.2, seed=42`). All factual entries in this section are tied directly to `/evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log` and await independent cross-review by Nada and hallucination audit by Mina.

---

## 1. Scope and Endpoint Evidence Manifest

This section documents the **Windows and Endpoint stage** of the Week 4 Full Capstone Incident Response Simulation for fictional **NileTech Financial Services**, covering alert detection, initial triage, False Positive filtering, and evidence handoff for parallel team sections.

- **Assets covered:** Finance workstation `WS-FIN-01 (10.10.10.15)` and Domain Controller `DC-NILE-01 (10.10.20.5)`.
- **Unified timestamp standard:** ISO 8601 UTC (`2026-12-01T10:05:12Z` to `2026-12-01T10:41:15Z`).
- **Synthetic data confirmation:** All telemetry is 100% synthetic capstone simulation data; no real personal or corporate records exist.

| Evidence File | Description | Time Window (UTC) | SHA-256 Hash |
| :--- | :--- | :--- | :--- |
| `/evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log` | Windows Security (`4688`, `4625`, `4624`, `4672`), PowerShell (`4104`), Sysmon (`1`, `3`, `11`), and benign decoy alert (`SIEM-4102`) | `2026-12-01T10:05:12Z` – `2026-12-01T10:41:15Z` | `bcdc76560b66d844e2a487a718674488a04d0519c4b80cbc4a98db6dfa16a5f2` |

---

## 2. Detection Summary and Triage Overview

Across a 36-minute simulation window (`10:05:12Z` to `10:41:15Z` UTC on `2026-12-01`), endpoint telemetry generated **seven correlated records** (`[W4-EP-01]` through `[W4-EP-07]`):

- **Six True Positive / Suspicious Chain Events (`[W4-EP-01]`–`[W4-EP-04]`, `[W4-EP-06]`–`[W4-EP-07]`):** Demonstrate an end-to-end Windows endpoint compromise progression on `WS-FIN-01 (10.10.10.15)` under `NILETECH\sara.ahmed`, followed by failed and successful privileged authentication to `DC-NILE-01 (10.10.20.5)` using `NILETECH\admin_backup`, local archiving with `7z.exe`, and a **suspected large outbound HTTPS transfer (`48,234,496 bytes` / ~46 MB)** to `185.220.101.45:8443`.
- **One Benign / False Positive Control Alert (`[W4-EP-05]` / `SIEM-4102`):** Scheduled nightly backup (`C:\Scripts\backup-nightly.ps1`) executed by `NILETECH\svc_backup` on `DC-NILE-01` via Task Scheduler (`svchost.exe -k netsvcs -p -s Schedule`). Classified as **Benign Activity** based on unchanged baseline hash since `2026-10-27`, 14/14-day recurring cadence at `10:30Z`, and network traffic restricted strictly to `10.10.20.0/24`.

---

## 3. Alert Triage Matrix (Raw-Evidence Cited)

| Record ID | UTC Timestamp | Host (IP) | Source / Event ID | Observed Activity Summary | MITRE ATT&CK (Observed Mapping) | Triage Verdict | Reassessed Severity |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `[W4-EP-01]` | `2026-12-01T10:05:12Z` | `WS-FIN-01` (`10.10.10.15`) | Sysmon `1` / Security `4688` | `WINWORD.EXE` -> `cmd.exe` -> hidden `powershell.exe` executing `Q4_Invoice_Macro.txt` under `NILETECH\sara.ahmed` | `T1204.002` / `T1059.001` | **True Positive** | **High** |
| `[W4-EP-02]` | `2026-12-01T10:08:45Z` | `WS-FIN-01` (`10.10.10.15`) | PowerShell `4104` | `nltest /domain_trusts` and `Get-ADUser -Filter {AdminCount -eq 1}` executed by `NILETECH\sara.ahmed` | `T1482` / `T1087.002` | **True Positive** | **Medium-High** |
| `[W4-EP-03]` | `2026-12-01T10:15:30Z` | `DC-NILE-01` (`10.10.20.5`) | Security `4625` | 3 failed Type-3 logons (`0xC000006A`) for `NILETECH\admin_backup` from `10.10.10.15` (`10:15:18Z`–`10:15:30Z`) | `T1110` (Suspected credential testing) | **True Positive** | **High** |
| `[W4-EP-04]` | `2026-12-01T10:17:04Z` | `DC-NILE-01` (`10.10.20.5`) | Security `4624` & `4672` | Successful Type-3 network logon + `SeDebugPrivilege,SeBackupPrivilege` assigned to `NILETECH\admin_backup` from `10.10.10.15` | `T1078.002` / `T1021` | **True Positive** | **Critical** |
| `[W4-EP-05]` | `2026-12-01T10:30:02Z` | `DC-NILE-01` (`10.10.20.5`) | SIEM `SIEM-4102` | `NILETECH\svc_backup` running `C:\Scripts\backup-nightly.ps1` via Task Scheduler; baseline hash unchanged; 14/14 days; local subnet only | N/A (Authorized administrative task) | **False Positive / Benign** | **Informational (Closed)** |
| `[W4-EP-06]` | `2026-12-01T10:38:20Z` | `WS-FIN-01` (`10.10.10.15`) | Security `4688` & Sysmon `11` | `7z.exe` staged `C:\Users\Public\fin_q4_staging.7z` (`48,234,496 bytes`) from `C:\Finance\Exports\*` under `NILETECH\sara.ahmed` | `T1560.001` | **True Positive (Staging)** | **High** |
| `[W4-EP-07]` | `2026-12-01T10:41:15Z` | `WS-FIN-01` (`10.10.10.15`) | PowerShell `4104` & Sysmon `3` | `Invoke-RestMethod` HTTP POST of `fin_q4_staging.7z` (`48,234,496 bytes`) to `185.220.101.45:8443` | `T1041` (Suspected) | **True Positive (Suspected Exfiltration)** | **Critical (Pending Archive Inspection)** |

---

## 4. Extracted Endpoint Observables and Asset Boundary

To avoid misclassifying internal hosts as malicious IOCs, observed indicators are separated strictly by role and verification state:

| Type | Value | Classification | Source Citation | Verification / Limitation Note |
| :--- | :--- | :--- | :--- | :--- |
| External IP / Port | `185.220.101.45:8443` | **Suspected External Destination (IOC)** | `[W4-EP-07]` (`10:41:15Z`) | **Reputation lookup simulated / not evidenced**; no live VirusTotal/AbuseIPDB output committed. |
| Staging File Path | `C:\Users\Public\fin_q4_staging.7z` | **Observed Staging Artifact** | `[W4-EP-06]`, `[W4-EP-07]` | `48,234,496 bytes`. **Archive contents were not inspected** and no real SHA-256 archive hash was calculated in log simulation (do not claim confirmed confidential data loss). |
| Payload File Path | `C:\Users\sara.ahmed\Downloads\Q4_Invoice_Macro.txt` | **Observed Payload Artifact** | `[W4-EP-01]` (`10:05:12Z`) | Observed in process command line only; file body and hash not captured in raw log. |
| Internal Assets | `WS-FIN-01 (10.10.10.15)`, `DC-NILE-01 (10.10.20.5)` | **Affected Internal Hosts (Not Malicious IOCs)** | `[W4-EP-01]`–`[W4-EP-07]` | Internal NileTech assets; must not be placed on external IOC blocklists. |
| User Accounts | `NILETECH\sara.ahmed`, `NILETECH\admin_backup` | **Suspected Compromised Accounts** | `[W4-EP-01]`–`[W4-EP-04]`, `[W4-EP-06]`–`[W4-EP-07]` | Require identity containment review; `NILETECH\svc_backup` (`[W4-EP-05]`) is verified benign and excluded from suspension. |

---

## 5. AI-Assisted Reporting Workflow Log

| Workflow Step | Artifact / Reference | Status & Provenance |
| :--- | :--- | :--- |
| **AI Draft Request** | `/ai-requests/20261201-w4-detection-triage-draft-llama31.md` | Created using AI Request Template v1.0 with verified input SHA-256 (`bcdc76560b66d844e2a487a718674488a04d0519c4b80cbc4a98db6dfa16a5f2`). |
| **Local LLM Execution** | `/ai-outputs/20261201-w4-detection-triage-draft-llama31.md` | Executed on `Llama 3.1 8B Instruct (Q4_K_M)` (`num_ctx=8192`, `temp=0.2`, `seed=42`). Evaluation Record appended with `Pending` human review gates. |
| **Author Review & Independent Validation** | `/week4/W4_mahmoud_detection-and-triage_v1.md` | Raw-evidence table compiled directly from `/evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log`; author to inspect `/ai-outputs/20261201-w4-detection-triage-draft-llama31.md` for any hallucinations prior to final sign-off; independent validation pending by Nada (Role 5) and Mina (Role 4). |

---

## 6. Evidence Limitations and Handoff to Parallel Team Sections

- **Limitations (Human Verification Required):**
  1. **Uninspected Archive Contents:** Because `fin_q4_staging.7z` was not decrypted or inspected, this section classifies `[W4-EP-06]`/`[W4-EP-07]` strictly as **Suspected data exfiltration / large outbound transfer**, not confirmed breach or data loss.
  2. **No Live Threat Intel or Live Containment Executed:** Destination IP `185.220.101.45` has no committed live TI lookup; no live EDR isolation, firewall block, or AD disablement occurred during this endpoint simulation.
  3. **Missing File Hashes:** Neither `Q4_Invoice_Macro.txt` nor `fin_q4_staging.7z` has a real computed archive/payload hash in the synthetic log; real acquisition must compute SHA-256 hashes before forensic attribution.
- **Parallel Handoff Notes:**
  - **To Adam (Containment, Eradication & Recovery):** Prioritize containment plan for `WS-FIN-01 (10.10.10.15)`, `NILETECH\sara.ahmed`, and `NILETECH\admin_backup` (do **not** disable `NILETECH\svc_backup`).
  - **To Nader (Network Stage & Forensic Summary):** Correlate `10.10.10.15` -> `185.220.101.45:8443` (`48,234,496 bytes` at `2026-12-01T10:41:15Z`) and `10.10.10.15` -> `DC-NILE-01 (10.10.20.5)` (`10:15:18Z`–`10:17:04Z`) against Zeek/Suricata telemetry.
  - **To Mina (Timeline & Hallucination Stats):** All endpoint timestamps use ISO 8601 UTC (`2026-12-01T10:05:12Z`–`10:41:15Z`); `/ai-outputs/20261201-w4-detection-triage-draft-llama31.md` is ready for hallucination audit.
  - **To Nada (Final Report Assembly):** Ready to align under the shared Week 4 report template's *Detection and Triage* heading; if Day 0 final headings or simulation date change, update in `v2`.

---

## 7. Cross-Review Sign-Off

| Reviewer | Role | Decision | Corrections Required | Date UTC |
| :--- | :--- | :--- | :--- | :--- |
| Mahmoud Hatem | Author / Role 1 Operator | Draft v1 submitted | Pending cross-review & template alignment | 2026-12-01 |
| Nada | Cross-Reviewer / Role 5 Lead | Pending | Pending review | Pending |
| Mina | Validation Lead / Role 4 | Pending | Pending AI draft hallucination audit (`20261201-w4-detection-triage-draft-llama31`) | Pending |