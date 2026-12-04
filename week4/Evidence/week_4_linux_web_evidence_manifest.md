# Week 4 Evidence Notes — Linux and Web (`SRV-WEB-01`)

* **Document ID:** `evidence/W4_adam_evidence-notes_v1.md`
* **Collector / Owner:** Adam (Role 2: AI Operator — Linux and Web)
* **Cross-reviewer:** Mahmoud Hatem
* **Collection Date (UTC):** 2026-12-03
* **Affected Asset:** `SRV-WEB-01` (`10.10.20.10`, Ubuntu Server 22.04)
* **Dataset Time Window (UTC):** `2026-11-10T08:00:00Z` to `2026-11-10T16:00:00Z` (original timestamps preserved; note that Mahmoud's accepted Week 4 Windows/Endpoint dataset is dated `2026-12-01T10:05:12Z` to `2026-12-01T10:41:15Z`, with cross-dataset reconciliation handled in Section 6)
* **Data Classification:** 100% synthetic academic lab telemetry for fictional company NileTech Financial Services (`niletech.local`) using RFC 5737 documentation IPs (`192.0.2.0/24`, `203.0.113.0/24`) and RFC 1918 private IPs (`10.10.0.0/16`).

## Evidence Manifest and SHA-256 Hashes

| File Path | Source / Log Type | Time Range (UTC) | SHA-256 Hash | Collector |
| :--- | :--- | :--- | :--- | :--- |
| `evidence/W4_adam_nginx-access_2026-11-10T1600Z.log` | Nginx web access log (`/var/log/nginx/access.log`) | `2026-11-10T08:00:07Z` – `2026-11-10T16:00:07Z` | `d0dc19bacb6e111323eb206975b9d944a68c85d500caea9a06230d2f819392a3` | Adam |
| `evidence/W4_adam_nginx-error_2026-11-10T1600Z.log` | Nginx & PHP-FPM error log (`/var/log/nginx/error.log`) | `2026-11-10T09:23:10Z` – `2026-11-10T10:42:08Z` | `76f4540b1f859caa5f60c18e2f3b37ddcb04451959081e95d87dff8be2621c6f` | Adam |
| `evidence/W4_adam_linux-auth_2026-11-10T1600Z.log` | Ubuntu authentication log (`/var/log/auth.log`) | `2026-11-10T08:00:01Z` – `2026-11-10T16:00:02Z` | `15ef18d32cc1289624d039fe4734ea3ae368ba50c69aaa12c61a4a5e53089417` | Adam |
| `evidence/W4_adam_linux-audit_2026-11-10T1600Z.log` | Linux `auditd` execution trace (`ausearch -i`) | `2026-11-10T11:43:02Z` – `2026-11-10T11:52:10Z` | `49f74aa5b840c919426de4614dd572b79c2dbc86629b8a9feb71fb2ccd2c5aaf` | Adam |

## One-Line Evidence Notes

* `evidence/W4_adam_nginx-access_2026-11-10T1600Z.log`: Nginx web access log from `SRV-WEB-01` (`10.10.20.10`, `08:00Z`–`16:00Z`) capturing Nikto scanning and `curl` SQLi probes against `/products.php` from `203.0.113.88`, collected by Adam.
* `evidence/W4_adam_nginx-error_2026-11-10T1600Z.log`: Nginx and PHP-FPM error log from `SRV-WEB-01` (`10.10.20.10`) capturing `403`/`404` scan errors and the `500` `mysqli_sql_exception` triggered by `203.0.113.88` at `/var/www/html/products.php:42`, collected by Adam.
* `evidence/W4_adam_linux-auth_2026-11-10T1600Z.log`: Ubuntu `auth.log` from `SRV-WEB-01` (`10.10.20.10`, `08:00Z`–`16:00Z`) capturing 6 failed SSH attempts from `203.0.113.88` (0 successes), legitimate `dev_admin` key-based admin baseline from `10.10.10.30`, `dev_admin` password SSH logon from `WS-FIN-01` (`10.10.10.15`), and `sudo /usr/bin/vim -c :!/bin/sh` privilege escalation, collected by Adam.
* `evidence/W4_adam_linux-audit_2026-11-10T1600Z.log`: Linux `auditd` (`ausearch -i`) execution trace from `SRV-WEB-01` (`10.10.20.10`, `11:43Z`–`11:52Z`) capturing `mysqldump`, staging to `/tmp/.db_dump.tar.gz`, `split`, and outbound `curl` HTTP POST / `dig` TXT commands targeting observed destinations `203.0.113.88` and `cdn-update-check.net`, collected by Adam.

## Collection Limits

* All four artifacts are synthetic simulation logs; no live compromised VM memory dump, disk image, or `/tmp/.db_dump.tar.gz` binary archive was captured.
* `W4_adam_linux-audit_2026-11-10T1600Z.log` confirms local command execution for staging and outbound transfer attempts; confirmed data loss remains **suspected** until correlated with `FW-NILE-GW` network/PCAP evidence in Section 5.