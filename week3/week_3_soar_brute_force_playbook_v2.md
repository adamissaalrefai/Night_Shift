# Week 3 SOAR Playbook: SSH Brute Force (Linux/Web)

* **Document ID:** `W3_adam_brute-force-playbook_v2.md`

* **Playbook ID:** `PB-SOAR-003`

* **Owner:** Adam (AI Operator: Linux and Web)

* **Cross-reviewer:** Mahmoud

* **Date (UTC):** 2026-12-01

* **Integration depth:** Mock workflow (TheHive-aligned ticketing fields; no live API calls executed)

* **Status:** Revised (`v2` — CR-01 through CR-06 applied following cross-review)

## 1. Purpose and scope

This playbook handles automated detection, enrichment, triage, containment, ticketing, and escalation for **SSH brute-force attacks (MITRE ATT&CK T1110.001)** targeting Linux servers in the NileTech Financial Services (`niletech.local`) environment.

* **Primary affected asset:** `SRV-WEB-01` (`10.10.20.10`, Ubuntu Server 22.04), owned by Linux/Web operations.

* **Supporting enforcement point:** `FW-NILE-GW` (`10.10.10.1`, pfSense / Zeek / Suricata) for perimeter IP blocking.

* **Key accounts monitored:** `root`, `dev_admin`, `www-data`, and invalid/non-existent usernames targeted via `sshd`.

* **What this playbook does NOT prove or cover:**

  * Triggering this playbook proves high-velocity failed SSH authentication attempts from a source IP; it does **not** by itself prove that the source IP gained access to `SRV-WEB-01`.

  * It does **not** detect single-attempt password spraying, stolen-credential lateral movement with zero prior failures (`T1021.004`), privilege escalation (`T1548.003`), or web application scanning/exploitation (`T1595`/SQLi) on its own—those are only surfaced through enrichment and secondary post-trigger correlation.

  * Full host eradication, malware removal, and data-staging/exfiltration investigation (`T1560.001`, `/tmp/.db_dump.tar.gz` — scenario-only assumption, not observed in `auth.log`) are outside this playbook's scope and require escalation to Tier 2 / Incident Commander.

## 2. Trigger

* **Alert name:** `SOC-LNX-001: High-Frequency SSH Authentication Failure Burst`

* **Log source:** `/var/log/auth.log` on `SRV-WEB-01` (`10.10.20.10`), forwarded to SIEM / log collector.

* **Canonical counted event:** `sshd` log entries matching `Failed password for` (extracting target username and source IP). Companion `pam_unix(sshd:auth): authentication failure` lines are preserved as corroborating context only and are **not** double-counted as separate attempts.

* **Correlation rule and threshold:**

  * `>= 5` distinct `Failed password for` events from the same source IP targeting `SRV-WEB-01` (TCP port 22) within a **60-second** sliding window, **OR**

  * `>= 3` distinct target usernames (valid or invalid) in `Failed password for` events from the same source IP within **60 seconds**.

* **Secondary high-priority correlation (post-trigger check):** Any `Accepted password` or `Accepted publickey` event on `SRV-WEB-01` for a targeted valid account (`dev_admin`, `root`) within **2 hours** of the burst, whether from the attacking IP or an unusual internal source (e.g., `WS-FIN-01`, `10.10.10.15`).

* **Evidence reference (Week 2 baseline dataset):** `week2/Raw logs/SRV-WEB-01_w2-test-01.log` (target shared path: `/evidence/w2_adam_srv-web-01-auth_2026-11-10t1221z.log`), lines 49–65 (`2026-11-10T10:21:05Z` to `2026-11-10T10:21:32Z`; 6 `Failed password for` events across 3 users—`root`, `admin`, and `dev_admin`—from `203.0.113.88` over 27 seconds).

## 3. Enrichment

| Enrichment item | Source/tool | Automated or manual | Output required | Limitation | 
| ----- | ----- | ----- | ----- | ----- | 
| Asset and user context | NileTech Asset Inventory (`Unified_Attack_Scenario.pdf`), `/etc/passwd` & `/etc/group` on `SRV-WEB-01` | Automated (lookup table in mock workflow) | Target criticality (`SRV-WEB-01` = internet-facing web/app server), source IP classification (external vs. `10.10.0.0/16` internal allowlist), validity and privilege level of targeted accounts (`root`, `dev_admin` = privileged; `admin` = invalid) | Static inventory can lag behind newly added admin jump hosts (`10.10.10.30` appears as a legitimate admin IP in `auth.log` but is not yet listed in v1.0 inventory) | 
| Process/file/network context | `SRV-WEB-01` `auth.log` + Nginx web access logs (`/var/log/nginx/access.log`, `week2/Raw logs/SRV-WEB-01_w2-test-02.log`), `FW-NILE-GW` Zeek/Suricata logs (via Nader) | Automated log query + Manual analyst correlation | (1) Did the attacking IP succeed on SSH? (2) Did the same IP hit HTTP/HTTPS before or after SSH (e.g., Nikto scan / SQLi)? (3) Did any targeted valid user (`dev_admin`) log in via password or run suspicious `sudo` commands shortly after? | `auth.log` syslog lines omit the calendar year and timezone; cross-host network flows depend on Nader's Zeek/Suricata logs | 
| Reputation lookup, if available | Production design: VirusTotal & AbuseIPDB via TheHive Cortex analyzers; Week 3 test: **Simulated local threat-intel JSON table** | Automated (simulated in mock workflow) | Abuse confidence score, malicious category tags (scanner/brute-force/C2), associated passive DNS domain (`cdn-update-check.net`) | Scenario IPs (`203.0.113.88`, `192.0.2.x`) are RFC 5737 documentation ranges and return clean/reserved on live public feeds; simulated enrichment is used for testing and is not real threat intel | 
| Triage summary draft (AI-assisted, optional) | Local `Llama 3.1 8B Instruct` (`Q4_K_M`, Ollama, `num_ctx=8192`, `temperature=0.2`, `seed=42`, `SYSTEM=None`; shared SOC Analyst prompt `v1.0` in request file) | Automated draft / Manual validation (not executed in this mock dry-run) | Structured bullet summary of source IP, targeted users, attempt count, and correlated web activity for the TheHive alert description | AI output is draft text only and must be validated line-by-line against raw logs before being entered as incident evidence | 

## 4. Decision points

| Decision | Yes path | No/unknown path | Human approval required? | 
| ----- | ----- | ----- | ----- | 
| **D1:** Does the source IP meet the brute-force threshold (`>= 5` failures or `>= 3` users in 60s)? | Proceed to Enrichment (Section 3) and create a mock TheHive alert. | Log as low-priority background noise (`192.0.2.x` single probes); close automatically without creating a case. | No (automated threshold) | 
| **D2:** Is the source IP external (outside `10.10.0.0/16`) and not on the approved partner/admin allowlist? | Proceed to **D3** for temporary perimeter IP block on `FW-NILE-GW`. | **Do not auto-block.** Treat as potential internal compromise or misconfigured admin script; escalate immediately to Tier 2 analyst. | No for classification; Yes if blocking any internal IP | 
| **D3:** Is the external source IP corroborated by high-risk enrichment (malicious reputation OR correlated web scanning/SQLi on `SRV-WEB-01`)? | Apply automated temporary **24-hour perimeter block** for the external IP on `FW-NILE-GW` (and `ufw` on `SRV-WEB-01`), then proceed to **D4**. | Create Medium-severity TheHive alert and queue for Tier 1 analyst review before blocking. | No for external IP with corroboration; Yes if uncorroborated | 
| **D4:** Was there a successful SSH login from the attacking IP, OR an anomalous password login / suspicious `sudo` activity for a targeted valid account (`dev_admin`/`root`)? | Promote TheHive alert to **High/Critical Case**, disable/rotate compromised account credentials, isolate `SRV-WEB-01` if active root compromise is confirmed, and escalate to Incident Commander (Section 7). | Keep TheHive case at **Medium**, maintain the 24-hour external IP block, verify `PermitRootLogin no` / key-only SSH hardening, and monitor for 24 hours before closure. | **Yes** (mandatory human approval before disabling `dev_admin`, revoking SSH keys, or isolating `SRV-WEB-01`) | 

## 5. Containment and recovery actions

| Action | Automated or manual | Approval/guardrail | Evidence preserved | Rollback | 
| ----- | ----- | ----- | ----- | ----- | 
| **A1:** Block external attacking IP (`203.0.113.88`) inbound on `FW-NILE-GW` (pfSense alias `SOC_TEMP_BLOCK`) and `SRV-WEB-01` (`ufw deny from 203.0.113.88 to any port 22`) | Automated (mocked CLI/API call) | Strict RFC 1918 (`10.10.0.0/16`) and admin-IP allowlist check; automatic **24-hour TTL** to prevent permanent lockout | Firewall rule creation timestamp (UTC), rule ID, and full matching `auth.log` + Nginx log slices | Remove IP from `SOC_TEMP_BLOCK` alias on `FW-NILE-GW` and run `ufw delete deny from 203.0.113.88 to any port 22` | 
| **A2:** Terminate active suspicious SSH sessions (`pkill` / `loginctl terminate-session`) and lock/rotate credentials for targeted valid account (`dev_admin`) | Manual | **Tier 2 / Incident Commander approval required**; only executed if **D4 = Yes** (confirmed unauthorized login or credential compromise) | Output of `who`, `w`, `last`, `ps auxf`, `/var/log/auth.log` copy, and `~/.ssh/authorized_keys` hash before modification | Re-enable account (`usermod -U dev_admin`) and issue a new verified SSH public key to authorized admins | 
| **A3:** Network isolation of `SRV-WEB-01` (`10.10.20.10`) to SOC management VLAN only | Manual | **Incident Commander approval required**; only executed if post-compromise privilege escalation (e.g., `sudo /usr/bin/vim -c :!/bin/sh` root shell) is confirmed | Live memory/process snapshot (if live VM), `/var/log/auth.log`, `/var/log/nginx/access.log`, and `/tmp` directory listing | Restore `SRV-WEB-01` firewall rules on `FW-NILE-GW` after eradication and integrity verification | 
| **A4:** SSH hardening and recovery verification (`PasswordAuthentication no`, `PermitRootLogin no`, remove unauthorized `sudoers` entries, confirm clean `auth.log` baseline) | Manual | Change-control sign-off by Linux/Web owner and IR Lead before returning host to normal production state | Diff of `/etc/ssh/sshd_config`, `sudo -l -U dev_admin` output, and post-change `sshd -t` validation log | Revert `/etc/ssh/sshd_config` from pre-change timestamped backup if legitimate key-based admin access fails | 

## 6. Ticket creation

> **MOCK TICKETING NOTICE:** No live TheHive API call was executed in this test run. The payload below models the exact TheHive Alert/Case schema for Day 6 integration with Nader's TheHive setup.

```json
{
  "mock_system": "TheHive (Simulated Mock Workflow)",
  "case_id": "MOCK-TH-2026-0003",
  "alert_ref": "SOC-LNX-001-20261110-102127Z",
  "title": "[SRV-WEB-01] SSH Brute Force + Correlated Web Scan/SQLi from 203.0.113.88",
  "severity": "High (3/4 — escalated from Medium due to correlated Nikto/SQLi web attack; Critical if D4 compromise confirmed)",
  "tlp": "TLP:AMBER",
  "pap": "PAP:AMBER",
  "status": "InProgress",
  "owner": "Adam (Linux/Web Operator)",
  "affected_assets": [
    {
      "hostname": "SRV-WEB-01",
      "ip": "10.10.20.10",
      "os": "Ubuntu Server 22.04"
    }
  ],
  "observables": [
    {"dataType": "ip", "data": "203.0.113.88", "ioc": true, "evidenced_in_raw_logs": true, "tags": ["brute-force", "web-scanner", "T1110.001", "T1595"]},
    {"dataType": "fqdn", "data": "cdn-update-check.net", "ioc": false, "evidenced_in_raw_logs": false, "tags": ["simulated-ti-not-observed"]},
    {"dataType": "username", "data": "root", "ioc": false, "evidenced_in_raw_logs": true, "tags": ["targeted-account"]},
    {"dataType": "username", "data": "admin", "ioc": false, "evidenced_in_raw_logs": true, "tags": ["invalid-user"]},
    {"dataType": "username", "data": "dev_admin", "ioc": false, "evidenced_in_raw_logs": true, "tags": ["targeted-privileged-account"]}
  ],
  "evidence_references": [
    "week2/Raw logs/SRV-WEB-01_w2-test-01.log (lines 49-65, 2026-11-10T10:21:05Z to 2026-11-10T10:21:32Z)",
    "week2/Raw logs/SRV-WEB-01_w2-test-02.log (lines 28-40, 2026-11-10T10:18:40Z to 2026-11-10T10:20:07Z)"
  ],
  "containment_state": "External IP 203.0.113.88 placed on 24h mock block at FW-NILE-GW; no SSH login succeeded from 203.0.113.88. Monitoring dev_admin for follow-on activity.",
  "ai_summary_status": "Not executed in this mock dry-run (optional Llama 3.1 8B Q4_K_M triage step skipped; ticket fields populated directly from verified raw logs)"
}
```

## 7. Escalation

* **Level 1 -> Level 2 (SOC Tier 2 / Network & Windows Operators — Nader & Mahmoud):**

  * **Condition:** Triggered automatically if external IP also shows web exploitation (`week2/Raw logs/SRV-WEB-01_w2-test-02.log` SQLi HTTP 200 anomaly) or if brute-force attempts originate from an internal NileTech IP (`10.10.0.0/16`).

  * **Target response time:** Within **15 minutes** of alert creation.

  * **Decision required:** Cross-check `FW-NILE-GW` Zeek/Suricata logs for `203.0.113.88` outbound/inbound traffic and verify whether any internal endpoint (`WS-FIN-01`, `10.10.10.15`) shows credential dumping (`T1003.001`) or lateral movement.

* **Level 2 -> Incident Commander / IR Lead (Nada & Mina for timeline/reporting coordination):**

  * **Condition:** Triggered if **D4 = Yes** (any unauthorized successful SSH login to `dev_admin` or `root` (`T1021.004`), or privilege escalation (`T1548.003`) such as `sudo /usr/bin/vim -c :!/bin/sh` observed at `2026-11-10T11:44:15Z` from `10.10.10.15`).

  * **Target response time:** Within **10 minutes** of confirmed unauthorized access.

  * **Decision required:** Authorize manual containment (**A2** account lockout/rotation and **A3** isolation of `SRV-WEB-01`) and open a full multi-stage incident bridge.

* **Governance boundary:** This playbook does **not** authorize or claim legal notice, DPO/regulatory notification, confirmed customer data loss, or production recovery sign-off; any such action requires verified forensic evidence and explicit human executive/IR Lead approval.

## 8. Manual versus automated summary

| Step | Action | Mode | Reason / safety guardrail | 
| ----- | ----- | ----- | ----- | 
| 1 | Parse `auth.log` and evaluate brute-force threshold (`>= 5` `Failed password` events or `>= 3` users in 60s) | Automated | Deterministic, high-speed detection filters out single-attempt background scans (`192.0.2.x`) and prevents double-counting `pam_unix` pairs | 
| 2 | Enrich source IP and targeted accounts against asset inventory, Nginx access logs, and (simulated) TI feed | Automated | Adds rapid context before taking any blocking action; zero production impact | 
| 3 | Draft initial alert summary using local Llama 3.1 8B (`Q4_K_M`, `temperature=0.2`, `seed=42`) | Automated (optional draft only) | Speeds up ticket write-up when enabled; never treated as verified fact until human check | 
| 4 | Create mock TheHive alert/case with observables and log line references | Automated | Ensures consistent documentation and audit trail from the moment of trigger | 
| 5 | Apply temporary 24-hour external IP block on `FW-NILE-GW` (when D2 & D3 = Yes) | Automated (with guardrails) | Fast containment of confirmed external attacker; RFC 1918 allowlist prevents blocking internal subnets, 24h TTL prevents permanent lockout | 
| 6 | Validate alert details and correlate with follow-on internal logins (`dev_admin` from `10.10.10.15`) | Manual | Prevents hallucination errors and catches lateral movement outside simple brute-force thresholds | 
| 7 | Disable/rotate `dev_admin` credentials or isolate `SRV-WEB-01` | Manual | High business-impact actions on a production FinTech web server require human confirmation to avoid self-inflicted outages | 
| 8 | Apply permanent SSH/`sudoers` hardening and verify recovery | Manual | Requires change control and human verification so legitimate key-based administration (`10.10.10.30`) is not broken | 

## 9. Test case and results

### Test input

* **Evidence file(s):**

  * Primary: `week2/Raw logs/SRV-WEB-01_w2-test-01.log` (Ubuntu Server 22.04 `auth.log` / syslog, 101 lines, `2026-11-10T08:00:01Z` to `2026-11-10T12:21:21Z`; target shared path: `/evidence/w2_adam_srv-web-01-auth_2026-11-10t1221z.log`)

  * Secondary (enrichment correlation): `week2/Raw logs/SRV-WEB-01_w2-test-02.log` (Nginx web server access log, 66 lines, `2026-11-10T09:00:07Z` to `2026-11-10T12:00:07Z`; target shared path: `/evidence/w2_adam_srv-web-01-nginx-access_2026-11-10t1200z.log`)

* **Evidence hash(es) (SHA-256):**

  * `week2/Raw logs/SRV-WEB-01_w2-test-01.log`: `97641db816798fe71426a613068746f4de4028e689719889bb3d53d0c0744059`

  * `week2/Raw logs/SRV-WEB-01_w2-test-02.log`: `0edc451c4b015991bf826164e701715098931ede6d284dacf9897389c9885a50`

* **Synthetic/public data confirmation:** Confirmed 100% synthetic scenario data for fictional company NileTech Financial Services (`niletech.local`) using RFC 5737 documentation IPs (`192.0.2.0/24`, `203.0.113.0/24`) and RFC 1918 private IPs (`10.10.0.0/16`); zero real corporate or personal data.

* **Test date/time (UTC):** 2026-12-01T16:42:00Z

* **Tester:** Adam

### Results

| Test step | Expected behavior | Observed result | Evidence reference | Pass/Fail | Reviewer | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| **TC-01: True Positive Trigger (`203.0.113.88`)** | Trigger `SOC-LNX-001` when `>= 5` `Failed password` events or `>= 3` users occur within 60s from a single IP. | Playbook triggered at `10:21:27Z` (line 62: 5th `Failed password` and 3rd distinct user) and recorded 6 total `Failed password` events across 3 users (`root` x3, `admin` x1, `dev_admin` x2) over 27 seconds (`10:21:05Z`–`10:21:32Z`). Zero SSH logins succeeded from `203.0.113.88`. | `week2/Raw logs/SRV-WEB-01_w2-test-01.log` lines 49–65 | Pass | Mahmoud | 
| **TC-02: False Positive / Noise Suppression (`192.0.2.x`)** | Do NOT trigger playbook for isolated single-attempt probes below threshold. | Seven external IPs (`192.0.2.114`, `.37`, `.119`, `.9`, `.76`, `.158`, `.64`) each produced at most 1 `Failed password` event (plus 1 `[preauth]` close by `192.0.2.9` 41 minutes earlier). None met threshold; zero false alerts or blocks generated. | `week2/Raw logs/SRV-WEB-01_w2-test-01.log` lines 3–7, 11–13, 41–45, 48, 66–70, 76–78, 90–94, 97–101 | Pass | Mahmoud | 
| **TC-03: Legitimate Admin Baseline (`10.10.10.30`)** | Ignore authorized public-key SSH login and routine `sudo` maintenance from internal admin IP. | `dev_admin` logged in via RSA public key from `10.10.10.30` at `09:05:12Z` with 0 failures, ran routine `apt`/`nginx`/`mysql` maintenance, and disconnected at `09:38:02Z`. Playbook did not trigger or falsely flag baseline admin work. | `week2/Raw logs/SRV-WEB-01_w2-test-01.log` lines 16–33, 37–40 | Pass | Mahmoud | 
| **TC-04: Cross-Log Enrichment & Simulated TI (`203.0.113.88`)** | Correlate attacking IP with Nginx access logs and simulated threat-intel table; confirm external classification. | Enrichment classified `203.0.113.88` as external, mapped simulated TI to `cdn-update-check.net` (high-risk scanner), and correlated 11 Nikto probes (`10:18:40Z`–`10:18:44Z`) plus 2 `curl` SQLi attempts (`10:19:52Z` returning 18,432 bytes HTTP 200; `10:20:07Z` HTTP 500) ending 58 seconds before the first SSH failure (`10:21:05Z`). | `week2/Raw logs/SRV-WEB-01_w2-test-02.log` lines 28–40 | Pass | Mahmoud | 
| **TC-05: Mock Containment & TheHive Ticket Creation** | Generate 24h external block action for `203.0.113.88` (allowlist checked) and populate mock TheHive case `MOCK-TH-2026-0003`. | Allowlist check confirmed `203.0.113.88` is outside `10.10.0.0/16`; mock `FW-NILE-GW` + `ufw` 24h block action modeled and mock TheHive case JSON populated with High severity, observables, and exact log references. No live firewall rule ID, `ufw` CLI output, or TheHive API response was generated. | Section 5 (Action A1) & Section 6 (`MOCK-TH-2026-0003`) | Pass (Tabletop / Mock) | Mahmoud | 
| **TC-06: Secondary Correlation / Scope Boundary (`10.10.10.15`)** | Verify playbook does not falsely claim `203.0.113.88` breached SSH, while flagging post-trigger anomalous `dev_admin` password login from `10.10.10.15` for manual Tier 2 escalation. | At `11:42:31Z` (81 minutes post-trigger, within the 2h window), `dev_admin` logged in via **password** (not publickey) from Finance host `WS-FIN-01` (`10.10.10.15`, `T1021.004`), followed by `sudo -l` (`11:43:02Z`) and `sudo /usr/bin/vim -c :!/bin/sh` (`11:44:15Z`–`11:52:36Z`, `T1548.003`). Primary brute-force rule correctly did not fire (0 failures), while secondary `dev_admin` monitoring triggered **D4 = Yes** manual escalation to Incident Commander without auto-blocking internal IP `10.10.10.15`. | `week2/Raw logs/SRV-WEB-01_w2-test-01.log` lines 79–89 | Pass | Mahmoud | 

## 10. Limits and human validation

* **Mock execution only:** Containment commands (`FW-NILE-GW` / `ufw`) and TheHive case creation (`MOCK-TH-2026-0003`) were validated as a tabletop/mock workflow; no live firewall rule ID, `ufw` CLI output, or TheHive API response was generated, and live connectivity/syntax must be tested if promoted to production.

* **Optional AI step not run in dry-run:** The local `Llama 3.1 8B Instruct` (`Q4_K_M`) summary step in Section 3 is documented as an optional triage aid and was not executed during this mock test; all Section 6 and Section 9 entries were verified directly against the raw log lines.

* **Simulated threat-intelligence enrichment:** Because `203.0.113.88` and `192.0.2.x` are RFC 5737 reserved documentation IPs, live VirusTotal/AbuseIPDB lookups cannot return malicious scores. Enrichment outputs in TC-04 rely on a simulated lookup mapping and are clearly labeled as simulated.

* **Cross-week date alignment:** Original timestamps are preserved verbatim across artifacts (`2026-11-10` in Week 2 Linux/web logs vs. `2026-11-06` in some other team artifacts and `2026-12-01` test execution); cross-week timeline reconciliation is handled in Week 4 without altering raw log timestamps.

* **Missing data / log limitations:**

  * Standard syslog entries in `week2/Raw logs/SRV-WEB-01_w2-test-01.log` omit the year and UTC offset (e.g., `Nov 10 10:21:05`); timestamps were normalized to `2026-11-10T...Z` using the team's agreed scenario window (`Unified_Attack_Scenario.pdf`).

  * `auth.log` records `sudo /usr/bin/vim -c :!/bin/sh` (`11:44:15Z`) and root session close (`11:52:36Z`), but does not capture interactive commands typed inside the spawned root shell (e.g., staging `/tmp/.db_dump.tar.gz` — scenario-only assumption, not observed in `auth.log`); verifying data staging/exfiltration (`T1560.001`, `T1041`, `T1048`) requires `auditd`, shell history, and Nader's network logs.

  * `10.10.10.30` appears in `auth.log` as a legitimate `dev_admin` public-key source but is not listed in the v1.0 Asset Inventory table; it should be confirmed by the team as an authorized admin workstation.

* **Mandatory human approval actions:** Disabling/rotating `dev_admin`, revoking SSH keys, blocking any internal IP (`10.10.10.15`), isolating `SRV-WEB-01`, and initiating any executive/legal/DPO communications strictly require human analyst or Incident Commander approval.

* **AI validation rule:** Any future alert summary drafted by local `Llama 3.1 8B Instruct` (`Q4_K_M`) is treated strictly as draft prose and is never accepted as evidence until verified line-by-line against `week2/Raw logs/SRV-WEB-01_w2-test-01.log` and `week2/Raw logs/SRV-WEB-01_w2-test-02.log` by the owner and cross-reviewer.

## 11. Cross-review sign-off

| Reviewer | Decision | Corrections required | Date UTC | 
| ----- | ----- | ----- | ----- | 
| Mahmoud Hatem | Accept with minor corrections | CR-01 through CR-06 issued (addressed in `v2`) | 2026-12-01 | 