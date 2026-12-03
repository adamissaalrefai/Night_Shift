## 4. Containment, eradication, and recovery

- **Document ID:** `week4/W4_adam_containment-eradication-recovery_v1.md`
- **Owner:** Adam (AI Operator: Linux and Web)
- **Cross-reviewer:** Mahmoud
- **Date (UTC):** 2026-12-03
- **Incident Reference:** NileTech Financial Services (`niletech.local`) — Simulated Incident Window `2026-11-10T08:00:00Z` to `2026-11-10T16:00:00Z`
- **Framework Alignment:** NIST SP 800-61 (Containment, Eradication, and Recovery; aligned with Rev. 3 Respond/Recover) & SANS IR Lifecycle
- **AI Disclosure:** AI-drafted and pending human validation by Adam and cross-review by Mahmoud against raw evidence logs. No action below is claimed as completed unless explicitly marked **Performed** with supporting evidence.
- **Status:** Draft (Formatted for `W4_nada_final-report-assembly_v1.md` Section 4)

### 4.1 Containment strategy

Containment is divided into immediate (short-term) actions to stop active attacker access and suspected outbound transfer, evidence preservation prior to remediation, and long-term containment to stabilize NileTech's environment while eradication is completed.

#### Short-term (immediate) containment

| Target Asset | Immediate Action | Purpose / Evidence Reference | Execution Status | Approval Required |
|---|---|---|---|---|
| **`FW-NILE-GW` (`10.10.10.1`)** | Block inbound and outbound traffic to `198.51.100.45` (`mail.niletech-support.com`) and `203.0.113.88` (`cdn-update-check.net`) across HTTP/HTTPS, SSH, and DNS. | Severs C2 communication (`WS-FIN-01`), stops web/SSH scanning (`W4_adam_nginx-access_2026-11-10T1600Z.log`, `W4_adam_linux-auth_2026-11-10T1600Z.log`), and halts suspected chunked HTTP POST and DNS TXT transfer (`W4_adam_linux-audit_2026-11-10T1600Z.log`). | **Proposed** (modeled in Week 3 mock playbook; not executed on live gateway) | Automated / Tier 1 (with RFC 1918 allowlist guardrail) |
| **`WS-FIN-01` (`10.10.10.15`)** | Isolate host from the corporate LAN (`10.10.0.0/16`) via switch port shutdown or host firewall/EDR isolation, leaving only SOC management access. | Stops further lateral movement (`T1021.002` SMB probing to `DC-NILE-01`, `T1021.004` SSH to `SRV-WEB-01` seen in `W4_adam_linux-auth_2026-11-10T1600Z.log`) and C2 beaconing. | **Proposed** | Tier 2 / Incident Commander |
| **`SRV-WEB-01` (`10.10.20.10`)** | Restrict `SRV-WEB-01` to the SOC management VLAN; block external SSH (TCP/22) via `ufw` and terminate active unauthorized `dev_admin` / root sessions (`loginctl terminate-session`). | Halts active root shell access (`sudo /usr/bin/vim -c :!/bin/sh` at `11:44:15Z`, `W4_adam_linux-auth_2026-11-10T1600Z.log`) and prevents further database dumping or staging. | **Proposed** | Incident Commander |
| **Compromised Accounts (`sara.ahmed`, `dev_admin`)** | Disable `sara.ahmed` in Active Directory (`DC-NILE-01`), lock `dev_admin` on `SRV-WEB-01` (`usermod -L dev_admin`), and revoke active Kerberos tickets and SSH sessions. | Prevents reuse of credentials dumped from `lsass.exe` (`T1003.001`) and observed in `dev_admin` password login from `10.10.10.15` (`11:42:31Z`). | **Proposed** | Tier 2 / Incident Commander |
| **`DC-NILE-01` (`10.10.20.5`)** | Restrict SMB (TCP/445) access from workstation subnets (`10.10.10.0/24`) and monitor `Administrator` and `svc_backup` for anomalous logons. | Protects Active Directory from lateral movement originating from `WS-FIN-01`. | **Proposed** | Tier 2 / Windows Operator |

#### Evidence preservation before eradication

No destructive cleanup is performed until volatile and disk evidence is preserved with UTC timestamps and SHA-256 hashes in `/evidence`:

| Evidence Scope | Owner | Artifacts | Execution Status |
|---|---|---|---|
| **Linux/Web (`SRV-WEB-01`)** | Adam | `W4_adam_nginx-access_2026-11-10T1600Z.log`, `W4_adam_nginx-error_2026-11-10T1600Z.log`, `W4_adam_linux-auth_2026-11-10T1600Z.log`, `W4_adam_linux-audit_2026-11-10T1600Z.log`. | **Performed** (collected for Week 4 simulation) |
| **Linux/Web disk & config snapshots (`SRV-WEB-01`)** | Adam | `/tmp/.db_dump.tar.gz` hash/metadata and `/etc/sudoers` backup prior to remediation. | **Not performed** (synthetic log simulation; no live compromised VM snapshot taken) |
| **Windows/Endpoint (`WS-FIN-01`, `DC-NILE-01`)** | Mahmoud | Windows Security/Sysmon/PowerShell logs, `Invoice_Q4_Review.hta`, `updater.ps1`, and `NileTechUpdate` Scheduled Task XML. | **Performed** (see Section 3 — Mahmoud's Week 4 endpoint evidence) |
| **Network (`FW-NILE-GW`)** | Nader | Zeek/Suricata logs and PCAP captures covering `198.51.100.45` and `203.0.113.88`. | **Pending / See Section 5** (owned by Nader) |

#### Long-term containment

- **Status: Proposed** — Maintain perimeter blocks on `198.51.100.45` and `203.0.113.88` on `FW-NILE-GW` until eradication is verified.
- **Status: Proposed** — Keep `SRV-WEB-01` in maintenance/offline mode (or behind a temporary reverse-proxy maintenance page) until the SQL injection vulnerability in `/var/www/html/products.php` and the `sudoers` misconfiguration are remediated.
- **Status: Proposed** — Restrict SSH (TCP/22) on `SRV-WEB-01` so it is reachable **only** from the verified admin jump host (`10.10.10.30`, observed in `W4_adam_linux-auth_2026-11-10T1600Z.log`).

### 4.2 Eradication

Eradication removes all attacker artifacts, persistence mechanisms, and exploited vulnerabilities across every affected NileTech asset. All remediation steps below are **Proposed** (not executed on live systems during this simulation).

#### Linux and web server (`SRV-WEB-01` — `10.10.20.10`)

1. **Remove staging artifacts (`Proposed`):** Delete `/tmp/.db_dump.tar.gz` and verify no remnants of `/tmp/.fin_records.sql`, `/tmp/.my.cnf`, or `/tmp/.chunk_*` remain on disk (`W4_adam_linux-audit_2026-11-10T1600Z.log`, `11:46:05Z`–`11:52:10Z`).
2. **Fix privilege escalation `T1548.003` (`Proposed`):** Remove the misconfigured `sudoers` rule allowing `dev_admin` to execute `/usr/bin/vim` as `root` (`W4_adam_linux-auth_2026-11-10T1600Z.log`, `11:44:15Z`). Restrict `dev_admin` to explicit, non-shell-escaping administrative commands only.
3. **Patch web application vulnerability (`Proposed`):** Remediate the SQL injection flaw in `/var/www/html/products.php` (line 42, confirmed by `mysqli_sql_exception` in `W4_adam_nginx-error_2026-11-10T1600Z.log`, `10:20:07Z`) by replacing string-concatenated queries with parameterized prepared statements (`mysqli::prepare`) and strict integer input validation.
4. **Rotate application and host credentials (`Proposed`):** Rotate the `niletech_app` MySQL database password referenced in `/var/www/html/config.php` (read at `11:45:10Z` in `W4_adam_linux-audit_2026-11-10T1600Z.log`), rotate `root` and `dev_admin` passwords, and audit `/home/dev_admin/.ssh/authorized_keys` and `/root/.ssh/authorized_keys`.
5. **Persistence sweep (`Proposed`):** Audit `/etc/crontab`, `/var/spool/cron/crontabs/`, `systemd` unit files, and `/var/www/html/` for unauthorized web shells or backdoors.

#### Windows endpoint (`WS-FIN-01` — `10.10.10.15`)

1. **Remove malicious files and persistence (`Proposed`):** Delete `Invoice_Q4_Review.hta`, `updater.ps1`, and the `NileTechUpdate` Windows Scheduled Task (`T1053.005`).
2. **Host rebuild (`Proposed`):** Because `lsass.exe` memory was accessed (`T1003.001`), re-image `WS-FIN-01` from a known-good golden image rather than relying solely on manual cleanup.

#### Domain controller (`DC-NILE-01` — `10.10.20.5`)

1. **Credential and AD audit (`Proposed`):** Reset passwords for `sara.ahmed`, `dev_admin`, and any accounts exposed in `WS-FIN-01` memory. Verify `Administrator` and `svc_backup` were not modified and no rogue accounts, group memberships, or GPOs were created during `T1021.002` SMB probing.
2. **Email gateway cleanup (`Proposed`):** Purge all copies of the spear-phishing email containing `Invoice_Q4_Review.hta` from NileTech mailboxes and block sender domain `mail.niletech-support.com`.

#### Network gateway (`FW-NILE-GW` — `10.10.10.1`)

1. **Permanent blocklist (`Proposed`):** Convert temporary blocks for `198.51.100.45`, `203.0.113.88`, `mail.niletech-support.com`, and `cdn-update-check.net` into permanent threat-intel blocklist entries.
2. **IDS signature updates (`Proposed`):** Deploy updated Suricata/Zeek detection signatures for `.hta` downloads, Nikto user-agents, SQLi patterns on `products.php`, and anomalous high-entropy DNS TXT queries.

### 4.3 Recovery and validation

Recovery restores NileTech systems to production in a controlled, phased sequence only after eradication and hardening checks pass human verification. All recovery actions below are **Proposed**.

#### Phased restoration order

1. **Phase 1 — Identity and network core (`DC-NILE-01`, `FW-NILE-GW`) (`Proposed`):** Confirm Active Directory health, verify password resets, and validate firewall/IDS rules on `FW-NILE-GW`.
2. **Phase 2 — Web and application server (`SRV-WEB-01`) (`Proposed`):** Restore `SRV-WEB-01` from a clean, patched baseline (or verified remediated state), apply hardening controls, and validate `/healthz` (`HTTP 200`) and `/products.php` functionality before re-exposing HTTP/HTTPS.
3. **Phase 3 — Finance workstation (`WS-FIN-01`) (`Proposed`):** Rejoin the freshly re-imaged `WS-FIN-01` to `niletech.local`, restore verified user data from clean pre-incident backups (prior to `2026-11-10T08:00:00Z`), and issue new credentials to `sara.ahmed`.

#### Hardening controls applied before re-connection

- **SSH hardening (`SRV-WEB-01`) (`Proposed`):** Enforce `PasswordAuthentication no` and `PermitRootLogin no` in `/etc/ssh/sshd_config`, validate with `sshd -t`, and restrict TCP/22 to the authorized admin host (`10.10.10.30`).
- **Linux privilege and audit controls (`Proposed`):** Enforce least-privilege `sudoers` rules (blocking GTFOBins shell escapes) and retain `auditd` rules monitoring `execve` for `sudo`, `mysqldump`, `tar`, `curl`, and `dig`.
- **Windows endpoint hardening (`WS-FIN-01`) (`Proposed`):** Block `.hta` attachments at the email gateway, restrict `mshta.exe` execution via AppLocker/WDAC, enable PowerShell Constrained Language Mode, and enable LSA Protection (`RunAsPPL`) to mitigate `lsass.exe` dumping.

#### Post-recovery validation and enhanced monitoring

- **Functional and security checks (`Proposed`):** Verify `GET /healthz` returns `200 OK`, confirm SQLi test payloads against `/products.php` are rejected cleanly without `HTTP 500` errors, and confirm `dev_admin` can only log in via RSA public key from `10.10.10.30`.
- **30-day enhanced monitoring (`Proposed`):** Monitor `SRV-WEB-01` (`auth.log`, `auditd`, Nginx logs), `WS-FIN-01`/`DC-NILE-01` (Windows Event/Sysmon), and `FW-NILE-GW` (Zeek/Suricata) for recurring SSH brute-force bursts, anomalous `sudo` usage, or outbound connections to `198.51.100.45` or `203.0.113.88`.

### 4.4 Action summary matrix

| IR Phase | Key Action | Target Asset(s) | Owner / Approver | Execution Status | Verification Method |
|---|---|---|---|---|---|
| **Containment** | Collect and preserve `SRV-WEB-01` web, auth, and audit logs | `SRV-WEB-01` | Adam | **Performed** | 4 `.log` files saved in `/evidence` with SHA-256 hashes |
| **Containment** | Block `198.51.100.45` & `203.0.113.88` | `FW-NILE-GW` | Nader / Tier 1 | **Proposed** | Firewall rule active; zero packets passing in Zeek |
| **Containment** | Isolate `WS-FIN-01` & restrict `SRV-WEB-01`; lock `sara.ahmed` & `dev_admin` | `WS-FIN-01`, `SRV-WEB-01`, `DC-NILE-01` | Mahmoud & Adam / IR Lead | **Proposed** | Active sessions terminated (`who`, `loginctl`); AD account status disabled |
| **Eradication** | Remove `/tmp/.db_dump.tar.gz`, fix `sudoers` (`vim`), patch SQLi in `products.php`, rotate DB/SSH creds | `SRV-WEB-01` | Adam | **Proposed** | `ls -la /tmp`, `sudo -l -U dev_admin`, code diff & SQLi re-test |
| **Eradication** | Remove `.hta`/`updater.ps1`/`NileTechUpdate` and re-image host | `WS-FIN-01` | Mahmoud | **Proposed** | Clean re-image checksum; zero scheduled task remnants |
| **Recovery** | Enforce key-only SSH, phased restore, 30-day enhanced monitoring | All NileTech assets | Adam, Mahmoud, Nader / IR Lead | **Proposed** | `sshd -t`, `/healthz` HTTP 200, clean `auth.log` & Suricata baseline |
| **Governance** | Legal, DPO, regulatory, or customer breach notifications | Corporate / Legal | Executive / Legal (outside SOC) | **Not performed** | Requires confirmed data-loss forensics and executive/legal approval |

### 4.5 Confirmed vs. suspected impact, limits, and human validation

- **Confirmed vs. suspected impact:** `W4_adam_linux-audit_2026-11-10T1600Z.log` confirms execution of `mysqldump`, `tar` staging to `/tmp/.db_dump.tar.gz`, `split`, and outbound `curl` HTTP POST / `dig` TXT commands targeting `203.0.113.88` (`cdn-update-check.net`). However, **confirmed data loss** cannot be declared from host execution logs alone—it remains **suspected outbound transfer** until correlated with Nader's `FW-NILE-GW` network/PCAP evidence (Section 5) showing successful payload delivery.
- **Simulated environment:** All actions above are documented for the fictional NileTech Financial Services (`niletech.local`) capstone simulation. No real production systems were modified, and no legal, regulatory, or Data Protection Officer (DPO) breach notifications were issued (**Not performed**).
- **Human validation requirement:** This section was AI-drafted to support the Week 4 AI-assisted reporting workflow and must be verified by **Adam** against the raw Week 4 evidence logs and cross-reviewed by **Mahmoud** prior to final merge into Nada's assembled Capstone IR Report.