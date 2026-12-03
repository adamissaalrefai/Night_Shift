## 4. Containment, eradication, and recovery

* **Document ID:** `week4/W4_adam_containment-eradication-recovery_v2.md`
* **Owner:** Adam (Role 2: AI Operator — Linux and Web)
* **Cross-reviewer:** Mahmoud Hatem
* **Date (UTC):** 2026-12-03
* **Incident Reference:** NileTech Financial Services (`niletech.local`) — Week 4 Simulation Datasets:
  * **Linux/Web (`SRV-WEB-01`, Adam):** `2026-11-10T08:00:00Z` to `2026-11-10T16:00:00Z`
  * **Windows/Endpoint (`WS-FIN-01`, `DC-NILE-01`, Mahmoud):** `2026-12-01T10:05:12Z` to `2026-12-01T10:41:15Z`
  * *(Original timestamps are preserved verbatim across datasets rather than silently merged; master timeline reconciliation is handled in Section 6.)*
* **Framework Alignment:** NIST SP 800-61 (Containment, Eradication, and Recovery; aligned with Rev. 3 Respond/Recover) & SANS IR Lifecycle
* **AI Disclosure & Audit Trail:** AI-drafted and human-validated by Adam against raw Linux/Web logs and Mahmoud's accepted Section 3 Windows evidence. Companion local AI run recorded using `Llama 3.1 8B Instruct (Q4_K_M, Ollama, num_ctx=8192, temperature=0.2, seed=42, SYSTEM=None; shared SOC Analyst prompt v1.0 in request file)` at `ai-requests/20261203-adam-w4-containment-recovery.md` and `ai-outputs/20261203-adam-w4-containment-recovery.md` (with completed `Evaluation Record` for Mina's Section 7 audit). No action below is claimed as completed unless explicitly marked **Performed** with supporting evidence.
* **Status:** Revised (`v2` — CR-01 through CR-06 addressed; ready for Mahmoud re-check and Section 4 assembly)

### 4.1 Containment strategy

Containment is divided into immediate (short-term) actions to stop active attacker access and suspected outbound transfer, evidence preservation prior to remediation, and long-term containment to stabilize NileTech's environment while eradication is completed.

#### Short-term (immediate) containment

| Target Asset | Immediate Action | Purpose / Evidence Reference | Execution Status | Approval Required |
| :--- | :--- | :--- | :--- | :--- |
| **`FW-NILE-GW` (`10.10.10.1`)** | Block inbound and outbound traffic to observed/suspected destinations `203.0.113.88` (`cdn-update-check.net`) and `185.220.101.45:8443` across HTTP/HTTPS, SSH, and DNS. *(Scenario-context-only indicator `198.51.100.45` / `mail.niletech-support.com` may be added as a precautionary watchlist rule, not as an observed Week 4 IOC.)* | Stops web/SSH scanning (`evidence/W4_adam_nginx-access_2026-11-10T1600Z.log`, `evidence/W4_adam_linux-auth_2026-11-10T1600Z.log`), halts suspected chunked HTTP POST and DNS TXT transfer (`evidence/W4_adam_linux-audit_2026-11-10T1600Z.log`), and blocks the observed outbound destination `185.220.101.45:8443` (`W4-EP-07` in `evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log`). | **Proposed** (modeled in Week 3 mock playbook; not executed on live gateway) | Automated / Tier 1 (allowlist guardrail restricted strictly to explicit internal RFC 1918 space `10.10.0.0/16` so RFC 5737 lab ranges `198.51.100.0/24` and `203.0.113.0/24` are not bypassed) |
| **`WS-FIN-01` (`10.10.10.15`)** | Isolate host from the corporate LAN (`10.10.0.0/16`) via switch port shutdown or host firewall/EDR isolation, leaving only SOC management access. | Stops further lateral movement (`T1021.004` SSH from `10.10.10.15` to `SRV-WEB-01` in `evidence/W4_adam_linux-auth_2026-11-10T1600Z.log`) and outbound transfer to `185.220.101.45:8443` (`W4-EP-07`). | **Proposed** | Tier 2 / Incident Commander |
| **`SRV-WEB-01` (`10.10.20.10`)** | Restrict `SRV-WEB-01` to the SOC management VLAN; block external SSH (TCP/22) via `ufw` and terminate active unauthorized `dev_admin` / root sessions (`loginctl terminate-session`). | Halts active root shell access (`sudo /usr/bin/vim -c :!/bin/sh` at `2026-11-10T11:44:15Z`, `evidence/W4_adam_linux-auth_2026-11-10T1600Z.log`) and prevents further database dumping or staging. | **Proposed** | Incident Commander |
| **Compromised Accounts (`NILETECH\admin_backup`, `dev_admin`, `sara.ahmed`)** | Disable `NILETECH\admin_backup` and `sara.ahmed` in Active Directory (`DC-NILE-01`), lock `dev_admin` on `SRV-WEB-01` (`usermod -L dev_admin`), and revoke active Kerberos tickets and SSH sessions. **Benign decoy guardrail: Do NOT disable or contain `NILETECH\svc_backup`.** | Stops reuse of `NILETECH\admin_backup` (3x Event ID 4625 followed by Event ID 4624/4672 privileged logon on `DC-NILE-01`, `W4-EP-03`/`W4-EP-04`), `dev_admin` (anomalous password SSH login from `10.10.10.15` at `2026-11-10T11:42:31Z`), and `sara.ahmed` (macro host `WS-FIN-01`, `W4-EP-01`). `NILETECH\svc_backup` is a verified benign scheduled backup decoy and is strictly excluded from containment. | **Proposed** | Tier 2 / Incident Commander |
| **`DC-NILE-01` (`10.10.20.5`)** | Restrict administrative SMB/RPC access from workstation subnets (`10.10.10.0/24`) and monitor `Administrator` for anomalous logons while leaving benign scheduled backup account `NILETECH\svc_backup` operational. | Protects Active Directory following privileged `NILETECH\admin_backup` logon (`W4-EP-04`) without breaking legitimate scheduled backup jobs. | **Proposed** | Tier 2 / Windows Operator |

#### Evidence preservation before eradication

No destructive cleanup is performed until volatile and disk evidence is preserved with UTC timestamps and SHA-256 hashes in `/evidence/`:

| Evidence Scope | Owner | Artifacts & Manifest References | Execution Status |
| :--- | :--- | :--- | :--- |
| **Linux/Web (`SRV-WEB-01`, `2026-11-10` UTC)** | Adam | Manifest: `evidence/W4_adam_evidence-notes_v1.md`<br>• `evidence/W4_adam_nginx-access_2026-11-10T1600Z.log` (`d0dc19bacb6e111323eb206975b9d944a68c85d500caea9a06230d2f819392a3`)<br>• `evidence/W4_adam_nginx-error_2026-11-10T1600Z.log` (`76f4540b1f859caa5f60c18e2f3b37ddcb04451959081e95d87dff8be2621c6f`)<br>• `evidence/W4_adam_linux-auth_2026-11-10T1600Z.log` (`15ef18d32cc1289624d039fe4734ea3ae368ba50c69aaa12c61a4a5e53089417`)<br>• `evidence/W4_adam_linux-audit_2026-11-10T1600Z.log` (`49f74aa5b840c919426de4614dd572b79c2dbc86629b8a9feb71fb2ccd2c5aaf`) | **Performed** (4 raw `.log` files and SHA-256 manifest committed under `/evidence/`) |
| **Linux/Web disk & config snapshots (`SRV-WEB-01`)** | Adam | Live binary copy/hash of `/tmp/.db_dump.tar.gz`, volatile memory capture, and `/etc/sudoers` backup prior to remediation. | **Not performed** (synthetic log simulation; no live compromised VM snapshot taken) |
| **Windows/Endpoint (`WS-FIN-01`, `DC-NILE-01`, `2026-12-01` UTC)** | Mahmoud | Synthetic Windows endpoint event bundle `evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log` and evidence manifest `evidence/W4_mahmoud_evidence-notes_v1.md` (capturing `Q4_Invoice_Macro.txt`, `NILETECH\admin_backup` 4625/4624/4672 events, `C:\Users\Public\fin_q4_staging.7z`, and outbound connection to `185.220.101.45:8443`). | **Performed** (synthetic log bundle collected by Mahmoud; see Section 3) |
| **Week 1 scenario-context Windows binaries (`WS-FIN-01`)** | N/A (Scenario context only) | `Invoice_Q4_Review.hta`, `updater.ps1`, `NileTechUpdate` Scheduled Task XML, and `lsass.exe` dump artifacts (`T1003.001`). | **Not performed / Not observed in Week 4** (Week 1 scenario-context scope only; not present in Mahmoud's Week 4 log bundle) |
| **Network (`FW-NILE-GW`)** | Nader | Zeek/Suricata logs and PCAP captures covering observed destinations `203.0.113.88`, `cdn-update-check.net`, and `185.220.101.45:8443`. | **Pending / See Section 5** (owned by Nader) |

#### Long-term containment

* **Status: Proposed** — Maintain perimeter blocks on observed/suspected external destinations `203.0.113.88` (`cdn-update-check.net`) and `185.220.101.45:8443` on `FW-NILE-GW` until eradication is verified (using an explicit RFC 1918 `10.10.0.0/16` allowlist guardrail so RFC 5737 test ranges are not skipped).
* **Status: Proposed** — Keep `SRV-WEB-01` in maintenance/offline mode (or behind a temporary reverse-proxy maintenance page) until the SQL injection vulnerability in `/var/www/html/products.php` and the `sudoers` misconfiguration are remediated.
* **Status: Proposed** — Restrict SSH (TCP/22) on `SRV-WEB-01` so it is reachable **only** from the verified admin jump host (`10.10.10.30`, observed in `evidence/W4_adam_linux-auth_2026-11-10T1600Z.log`).

### 4.2 Eradication

Eradication removes all observed attacker artifacts, persistence mechanisms, and exploited vulnerabilities across affected NileTech assets. All remediation steps below are **Proposed** (not executed on live systems during this simulation).

#### Linux and web server (`SRV-WEB-01` — `10.10.20.10`)

1. **Remove staging artifacts (`Proposed`):** Delete `/tmp/.db_dump.tar.gz` and verify no remnants of `/tmp/.fin_records.sql`, `/tmp/.my.cnf`, or `/tmp/.chunk_*` remain on disk (`evidence/W4_adam_linux-audit_2026-11-10T1600Z.log`, `2026-11-10T11:46:05Z`–`11:52:10Z`).
2. **Fix privilege escalation `T1548.003` (`Proposed`):** Remove the misconfigured `sudoers` rule allowing `dev_admin` to execute `/usr/bin/vim` as `root` (`evidence/W4_adam_linux-auth_2026-11-10T1600Z.log`, `2026-11-10T11:44:15Z`). Restrict `dev_admin` to explicit, non-shell-escaping administrative commands only.
3. **Patch web application vulnerability (`Proposed`):** Remediate the SQL injection flaw in `/var/www/html/products.php` (line 42, confirmed by `mysqli_sql_exception` in `evidence/W4_adam_nginx-error_2026-11-10T1600Z.log`, `2026-11-10T10:20:07Z`) by replacing string-concatenated queries with parameterized prepared statements (`mysqli::prepare`) and strict integer input validation.
4. **Rotate application and host credentials (`Proposed`):** Rotate the `niletech_app` MySQL database password referenced in `/var/www/html/config.php` (read at `2026-11-10T11:45:10Z` in `evidence/W4_adam_linux-audit_2026-11-10T1600Z.log`), rotate `root` and `dev_admin` passwords, and audit `/home/dev_admin/.ssh/authorized_keys` and `/root/.ssh/authorized_keys`.
5. **Persistence sweep (`Proposed`):** Audit `/etc/crontab`, `/var/spool/cron/crontabs/`, `systemd` unit files, and `/var/www/html/` for unauthorized web shells or backdoors.

#### Windows endpoint (`WS-FIN-01` — `10.10.10.15`)

1. **Remove observed Week 4 artifacts (`Proposed`):** Delete macro payload `Q4_Invoice_Macro.txt` (`W4-EP-01`) and local staging archive `C:\Users\Public\fin_q4_staging.7z` (`W4-EP-06`) observed in `evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log`.
2. **Precautionary sweep for Week 1 scenario-context indicators (`Proposed`):** Verify absence of scenario-context-only items (`Invoice_Q4_Review.hta`, `updater.ps1`, `NileTechUpdate` Scheduled Task, and `lsass.exe` dump artifacts — none observed in Week 4 logs) prior to host rebuild.
3. **Host rebuild (`Proposed`):** Re-image `WS-FIN-01` from a known-good golden image following observed macro execution, local archive staging (`fin_q4_staging.7z`), and lateral SSH pivot to `SRV-WEB-01`.

#### Domain controller (`DC-NILE-01` — `10.10.20.5`)

1. **Credential and AD audit (`Proposed`):** Reset passwords and revoke Kerberos TGTs for **`NILETECH\admin_backup`** (`W4-EP-03`/`W4-EP-04`), `sara.ahmed`, and `dev_admin`. Audit `Administrator` and privileged AD groups for unauthorized changes. **Explicit guardrail:** Do **not** disable or reset benign decoy account **`NILETECH\svc_backup`** as part of incident containment.
2. **Email gateway cleanup (`Proposed`):** Quarantine and purge phishing emails delivering `Q4_Invoice_Macro.txt` (and check for scenario-context sender domain `mail.niletech-support.com` as a precautionary rule).

#### Network gateway (`FW-NILE-GW` — `10.10.10.1`)

1. **Observed-destination blocking & watchlist (`Proposed`):** Maintain firewall deny/monitoring rules for observed/suspected destinations `203.0.113.88`, `cdn-update-check.net`, and `185.220.101.45:8443` (framed strictly as observed simulation destinations, not externally verified Threat Intel blocklist entries). Keep explicit RFC 1918 (`10.10.0.0/16`) allowlist enforcement so RFC 5737 test ranges are not bypassed.
2. **IDS signature updates (`Proposed`):** Deploy updated Suricata/Zeek detection rules for Nikto user-agents, SQLi patterns on `products.php`, anomalous high-entropy DNS TXT queries, and unexpected outbound TCP/8443 transfers from workstation subnets.

### 4.3 Recovery and validation

Recovery restores NileTech systems to production in a controlled, phased sequence only after eradication and hardening checks pass human verification. All recovery actions below are **Proposed**.

#### Phased restoration order

1. **Phase 1 — Identity and network core (`DC-NILE-01`, `FW-NILE-GW`) (`Proposed`):** Confirm Active Directory health, verify password resets for `NILETECH\admin_backup` and `sara.ahmed`, confirm `NILETECH\svc_backup` scheduled backups remain uninterrupted, and validate firewall/IDS rules on `FW-NILE-GW`.
2. **Phase 2 — Web and application server (`SRV-WEB-01`) (`Proposed`):** Restore `SRV-WEB-01` from a clean, patched baseline (or verified remediated state), apply hardening controls, and validate `/healthz` (`HTTP 200`) and `/products.php` functionality before re-exposing HTTP/HTTPS.
3. **Phase 3 — Finance workstation (`WS-FIN-01`) (`Proposed`):** Rejoin the freshly re-imaged `WS-FIN-01` to `niletech.local`, restore verified user data from clean pre-incident backups (prior to the respective dataset compromise timestamps: `2026-11-10T08:00:00Z` for Linux/Web assets and `2026-12-01T10:05:12Z` for Windows endpoint assets), and issue new credentials to `sara.ahmed`.

#### Hardening controls applied before re-connection

* **SSH hardening (`SRV-WEB-01`) (`Proposed`):** Enforce `PasswordAuthentication no` and `PermitRootLogin no` in `/etc/ssh/sshd_config`, validate with `sshd -t`, and restrict TCP/22 to the authorized admin host (`10.10.10.30`).
* **Linux privilege and audit controls (`Proposed`):** Enforce least-privilege `sudoers` rules (blocking GTFOBins shell escapes) and retain `auditd` rules monitoring `execve` for `sudo`, `mysqldump`, `tar`, `curl`, and `dig`.
* **Windows endpoint and AD hardening (`WS-FIN-01`, `DC-NILE-01`) (`Proposed`):** Block untrusted macro-enabled files and `.hta` attachments at the email gateway, enforce attack-surface reduction/AppLocker rules, enforce account lockout and MFA/tiering on privileged backup accounts (`NILETECH\admin_backup`), and enable LSA Protection (`RunAsPPL`) as defense-in-depth.

#### Post-recovery validation and enhanced monitoring

* **Functional and security checks (`Proposed`):** Verify `GET /healthz` returns `200 OK`, confirm SQLi test payloads against `/products.php` are rejected cleanly without `HTTP 500` errors, confirm `dev_admin` can only log in via RSA public key from `10.10.10.30`, and confirm `NILETECH\svc_backup` scheduled jobs complete normally.
* **30-day enhanced monitoring (`Proposed`):** Monitor `SRV-WEB-01` (`auth.log`, `auditd`, Nginx logs), `WS-FIN-01`/`DC-NILE-01` (Windows Event/Sysmon for 4625/4624/4672 bursts on privileged accounts), and `FW-NILE-GW` (Zeek/Suricata) for recurring SSH brute-force bursts, anomalous `sudo` usage, or outbound connections to observed destinations `203.0.113.88`, `cdn-update-check.net`, or `185.220.101.45:8443`.

### 4.4 Action summary matrix

| IR Phase | Key Action | Target Asset(s) | Owner / Approver | Execution Status | Verification Method |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Containment** | Collect and preserve `SRV-WEB-01` web, auth, and audit logs with SHA-256 hashes | `SRV-WEB-01` | Adam | **Performed** | 4 `.log` files & SHA-256 manifest committed at `evidence/W4_adam_evidence-notes_v1.md` |
| **Containment** | Collect and preserve synthetic Windows endpoint event bundle | `WS-FIN-01`, `DC-NILE-01` | Mahmoud | **Performed** | Committed at `evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log` & `evidence/W4_mahmoud_evidence-notes_v1.md` |
| **Containment** | Block observed/suspected external destinations `203.0.113.88`, `cdn-update-check.net`, and `185.220.101.45:8443` (explicit `10.10.0.0/16` allowlist guardrail) | `FW-NILE-GW` | Nader / Tier 1 | **Proposed** | Firewall rule active; zero packets passing in Zeek |
| **Containment** | Isolate `WS-FIN-01` & restrict `SRV-WEB-01`; disable/lock `NILETECH\admin_backup`, `sara.ahmed`, & `dev_admin` (**exclude benign decoy `NILETECH\svc_backup`**) | `WS-FIN-01`, `SRV-WEB-01`, `DC-NILE-01` | Mahmoud & Adam / IR Lead | **Proposed** | Active sessions terminated (`who`, `loginctl`); AD account status disabled; `svc_backup` verified active |
| **Eradication** | Remove `/tmp/.db_dump.tar.gz`, fix `sudoers` (`vim`), patch SQLi in `products.php`, rotate DB/SSH creds | `SRV-WEB-01` | Adam | **Proposed** | `ls -la /tmp`, `sudo -l -U dev_admin`, code diff & SQLi re-test |
| **Eradication** | Remove `Q4_Invoice_Macro.txt` & `C:\Users\Public\fin_q4_staging.7z`, verify absence of Week 1 scenario-context indicators, and re-image host | `WS-FIN-01` | Mahmoud | **Proposed** | Clean re-image checksum; zero staged archive or macro remnants |
| **Recovery** | Enforce key-only SSH, phased restore, 30-day enhanced monitoring | All NileTech assets | Adam, Mahmoud, Nader / IR Lead | **Proposed** | `sshd -t`, `/healthz` HTTP 200, clean `auth.log`, Event Log & Suricata baseline |
| **Governance** | Legal, DPO, regulatory, or customer breach notifications | Corporate / Legal | Executive / Legal (outside SOC) | **Not performed** | Requires confirmed data-loss forensics and executive/legal approval |

### 4.5 Confirmed vs. suspected impact, limits, and human validation

* **Confirmed vs. suspected impact:** `evidence/W4_adam_linux-audit_2026-11-10T1600Z.log` confirms execution of `mysqldump`, `tar` staging to `/tmp/.db_dump.tar.gz`, `split`, and outbound `curl` HTTP POST / `dig` TXT commands targeting observed destinations `203.0.113.88` and `cdn-update-check.net`. On the Windows side, `evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log` confirms local staging (`C:\Users\Public\fin_q4_staging.7z`) and an observed outbound connection to `185.220.101.45:8443` (`W4-EP-07`). However, **confirmed data loss** cannot be declared from host logs alone—both remain **suspected outbound transfers** until correlated with Nader's `FW-NILE-GW` network/PCAP evidence (Section 5).
* **Cross-dataset timestamp reconciliation:** Original dataset dates are preserved without silent alteration: Adam's `SRV-WEB-01` logs are dated `2026-11-10` UTC (`08:00Z`–`16:00Z`), whereas Mahmoud's accepted Windows endpoint logs are dated `2026-12-01` UTC (`10:05:12Z`–`10:41:15Z`). Master timeline reconciliation is documented in Section 6 (Mina).
* **Scenario-context vs. Week 4 evidence boundary:** `Invoice_Q4_Review.hta`, `updater.ps1`, `NileTechUpdate` Scheduled Task XML, `lsass.exe` credential dumping (`T1003.001`), and `198.51.100.45` / `mail.niletech-support.com` belong to Week 1 scenario-context scope only and were not observed in Week 4 evidence logs. External destinations (`203.0.113.88`, `cdn-update-check.net`, `185.220.101.45:8443`) are treated strictly as observed/suspected destinations without live Threat Intel reputation claims.
* **Simulated environment & governance boundary:** All actions are documented for the fictional NileTech Financial Services (`niletech.local`) capstone simulation. No live production systems were modified, and no legal, regulatory, or Data Protection Officer (DPO) breach notifications were issued (**Not performed**).
* **Human validation & AI audit trail:** This section was AI-drafted and human-validated by **Adam** against the four hash-verified Linux/Web logs (`evidence/W4_adam_evidence-notes_v1.md`) and Mahmoud's accepted Section 3 Windows evidence (`evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log`). Companion AI audit artifacts are stored at `ai-requests/20261203-adam-w4-containment-recovery.md` and `ai-outputs/20261203-adam-w4-containment-recovery.md` (including the completed `Evaluation Record` for Mina's Section 7 audit).

### 4.6 Revision and cross-review sign-off

| Role | Name | Date (UTC) | Decision / Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Author | Adam | 2026-12-03 | Revised (`v2`) & human-validated | Addressed Mahmoud's `CR-01` through `CR-06` |
| Cross-Reviewer | Mahmoud Hatem | Pending re-check | Pending `v2` sign-off | Original `v1` review (`2026-12-03`) issued `CR-01`–`CR-06` |
| AI-Draft Auditor | Mina | Pending | Pending Section 7 audit | Audit via `/ai-requests/` & `/ai-outputs/20261203-adam-w4-containment-recovery.md` |