# Week 2 - Merged Log Analysis

- **Owner:** Nada - Playbook, Detection and Reporting Lead
- **Version:** v1.0
- **Status:** Consolidated evidence review; not a final incident finding.

## Consolidated assessment

The available source branches describe a likely multi-stage intrusion involving suspicious Windows PowerShell activity, internal discovery/lateral-access attempts, Linux/web reconnaissance, and a large outbound HTTPS POST. The evidence supports investigation and containment planning, but not a statement that the shared scenario occurred exactly as written: the network evidence is dated `2026-11-06`, while the scenario window is `2026-11-10`, and several network records are normalized notes rather than native telemetry.

## Source-by-source findings

| Source | Supported observation | Confidence | Limit |
|---|---|---|---|
| Windows / endpoint | PowerShell download/upload activity and Windows logon activity are described; process-creation evidence file is empty. | Medium | Missing/empty source records prevent validation of all claimed endpoint steps. |
| Linux / web | Nikto probing and two SQL-injection attempts from `203.0.113.88` are identified in Adam's reviewed web validation. | High for requests; low for impact | No application/database response bodies establish data exposure. |
| Network | HTTP payload downloads, internal port probing, WinRM/SMB, and a 54.8 MB HTTPS POST are recorded in Nader's evidence notes. | High for recorded notes | No PCAP, DNS log, payload inspection, or native flow export. |

## Detection priorities

1. P1: Validate and contain correlated endpoint upload plus unusual egress (`DET-W2-03`).
2. P1: Investigate SMB failure-to-success sequence and scope the account/host.
3. P2: Investigate web scanning and injection requests; obtain application/database logs.
4. P2: Investigate internal scan behavior and WinRM/SMB access.
5. P3: Triage SSH failure patterns without presuming success.

## Required evidence before a final Week 2 report

- Native Windows process records for the claimed endpoint activity.
- Adam's raw Linux/web evidence files and hashes, not only pasted prompt blocks.
- Native Zeek `conn`, `dns`, `http` and Suricata EVE JSON for the stated time window.
- A reconciled timeline and documented reason for the scenario/evidence indicator and date differences.
- Mina and Nader signatures on the Week 2 answer key and scoring decisions.
