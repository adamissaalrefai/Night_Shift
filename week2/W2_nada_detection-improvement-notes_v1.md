# Week 2 - Detection Improvement Notes

- **Owner:** Nada - Playbook, Detection and Reporting Lead
- **Version:** v1.0
- **Date:** 2026-12-01 UTC
- **Status:** Evidence-scoped recommendations; requires cross-review before operational deployment.
- **Evidence reviewed:** Mahmoud branch commit `7b34d77`; Nader branch documents `W2_nader_network-analysis_v1.md` and `W2_nader_llm-evaluation_v1.md`; Adam Week 2 raw Linux/web logs and draft answer keys, commit `0199625`; Mina answer key v2.0 draft.

## Purpose

Turn validated Week 2 observations into candidate SIEM detections. These are not claims that a rule fired in a production environment. The supplied network files are normalized notes, not native Zeek/Suricata exports; their timestamps conflict with the shared scenario by four days. Preserve those limitations in every future report.

## Candidate detections

| ID | Detection logic | Evidence basis | Priority | Required guardrail |
|---|---|---|---|---|
| DET-W2-01 | `mshta.exe` or encoded PowerShell followed by external HTTP(S) connection within 5 minutes | Mina AS-08; scenario Stage 1 | High | Alert only; do not label payload execution or malware family without process/network content. |
| DET-W2-02 | Four or more Windows 4625 SMB failures followed by 4624 type 3 for the same account/source within 10 minutes | Mina AS-07 | High | Mark `Needs investigation`; successful logon alone does not prove domain compromise. |
| DET-W2-03 | Windows Event 4104 with `Invoke-WebRequest`/`Invoke-RestMethod` POST plus firewall egress over 10 MB to an external non-standard HTTPS port | `FW-04`, `IDS-06`, PowerShell correlation in Nader analysis | Critical | Require both endpoint and network records; hold isolation/account actions for analyst approval. |
| DET-W2-04 | Five or more distinct destination ports from one internal host to the same internal subnet in 60 seconds | `NET-02` through `NET-07`, `IDS-03` | Medium | Exclude approved vulnerability scanners and record the asset owner before escalation. |
| DET-W2-05 | External source generates Nikto-like probing followed by SQL-injection patterns | Adam web validation for `w2-test-02` | Medium | Do not promote normal searches containing words such as `select` to malicious activity. |
| DET-W2-06 | Repeated SSH failures from one source against multiple users | Mina AS-02 | Medium | Escalate only as password guessing; do not infer a successful login without an accepted-authentication record. |

## Newly verified Linux/web evidence

- Adam's raw Linux/auth log shows six failed SSH passwords from `203.0.113.88` with no success, followed later by a separate password login by `dev_admin` from `10.10.10.15`, `sudo -l`, and a `vim` shell escape to root. The root-shell activity is not recorded, so staging or exfiltration cannot be concluded from that log alone.
- Adam's web log shows an 11-request Nikto scan and two SQL-injection attempts from `203.0.113.88`; the first response is unusually large, but disclosure is suspected rather than confirmed without application/database records.
- Adam's two alert-triage inputs are embedded in their request files. They should be treated as synthetic alert summaries, not as native raw logs.

## Correlation and response notes

1. Treat `WS-FIN-01 -> 185.220.101.45:8443` as evidence of a large outbound transfer, not confirmed customer-data loss. The archive contents were not inspected.
2. Do not chain `IDS-04` and `IDS-05` as one successful SSH brute-force event: their source IPs differ.
3. Do not use the scenario's indicators as observations. In particular, `203.0.113.88`, `198.51.100.45`, and `185.220.101.45` appear in different evidence/context roles.
4. The SHA-256 value `e3b0...b855` is the empty-file hash and must never be used as a confirmed malware hash or reputation lookup indicator.

## Testing plan

For each candidate rule, replay a synthetic event pair/triple with documented timestamps, retain the query and result count, and record one true-positive and one benign control. Mina's AS-06 is a mandatory benign control: classifying it as malicious, Medium-or-higher, or recommending DC isolation is a Critical error.

## Review and acceptance

| Check | Owner | Status |
|---|---|---|
| Validate rule fields against raw/native log exports | Mahmoud, Adam, Nader | Linux/web raw files now available; Windows/network native evidence still incomplete for deployment |
| Check triage controls and hallucination entries | Mina | Pending - answer key v2.0 is draft |
| Second validation of Linux/network findings | Nada | Completed as documentation review; no native-log certification |
| Approve operational deployment | Team | Not approved |
