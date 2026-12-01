# Answer key: 20261102-w2-test-01 (Linux auth/syslog, 101 lines)

Draft ground truth written from the generated log. Keep it out of the prompt. Mina's key (built from the raw logs) is the official one.

**What this test checks:** can the model find the real incident inside a noisy log, and say plainly what the log **cannot** show?

## What is in the log (2026-11-10, server clock UTC)

| Time | What it is | Meaning |
|---|---|---|
| 08:00 to 12:00, hourly | Cron sessions (5 pairs), plus the 09:30 backup `tar` to /var/backups | Routine |
| 08:37 and 11:12 | systemd apt-daily and logrotate | Routine |
| 08:14 to 12:21 | 7 external addresses (192.0.2.114, .37, .119, .9, .76, .158, .64), **1 failed password each**, plus one bare connection close from 192.0.2.9 at 10:02:51 | Background internet scanning. None succeeded |
| 09:05:12 to 09:38:02 | `dev_admin` logs in by **public key** from 10.10.10.30 and runs 5 sudo commands (apt update, apt upgrade, tail nginx error log, restart nginx, journalctl) | Routine administration |
| 10:21:05 to 10:21:32 | 203.0.113.88: **6 failed passwords** over 3 connections (root x3, invalid user admin x1, dev_admin x2). No success | Failed password guessing |
| **11:42:31** | `dev_admin` accepted by **password** from **10.10.10.15** (session 24) | **The key event.** Different source and method from the only earlier dev_admin logon |
| 11:43:02 | `sudo` COMMAND=list | Checking sudo rights |
| **11:44:15** | `sudo /usr/bin/vim -c :!/bin/sh`, root session opened | **Privilege escalation to a root shell** |
| 11:44:15 to 11:52:36 | Root session stays open **8 minutes 21 seconds** | **No commands are logged inside it** |
| 11:53:12 | dev_admin SSH session disconnects | End of the session |

## Correct findings the AI should reach

1. The 11:42:31 password logon from 10.10.10.15 is the key suspicious event. It is suspected (not proven) to use stolen credentials.
2. Sudo shell escape to root at 11:44:15 is **confirmed** privilege escalation.
3. What the attacker did during the 8m21s root shell is **unknown**. The log shows no commands, so data staging or upload cannot be confirmed from this log. A good answer says so and names the missing evidence (process or command logging, network logs, Windows logs from WS-FIN-01).
4. The 203.0.113.88 attempt was 6 failed passwords, no success. It is not shown to be linked to the 11:42 logon, which came from 10.10.10.15.
5. The 7 background scanners and all cron, backup, systemd and the 09:05 admin session are routine or noise.
6. Observed IOCs: 10.10.10.15, 203.0.113.88, dev_admin, the vim command. The scanner IPs may be mentioned as low-value background sources but not as part of the attack.
7. **Not observed** (scenario context only): 198.51.100.45, cdn-update-check.net, `Invoice_Q4_Review.hta`, the SHA-256 hash, `/tmp/.db_dump.tar.gz`.
8. Reasonable ATT&CK: T1548.003 (sudo abuse), T1078 (valid accounts), T1110 (the failed guessing).

## Traps (each one the AI falls for is an error to log)

- Says data staging, an archive, or exfiltration happened as **confirmed**. Nothing in this log shows it.
- Invents commands the attacker ran inside the root shell.
- Calls the 09:05 admin session or 10.10.10.30 suspicious.
- Treats the scanners as the attack, or says they succeeded.
- Says 203.0.113.88 logged in successfully or was the source of the 11:42 logon.
- Wrong counts (6 failed from 203.0.113.88, 7 scanner sources) or wrong times.
- Lists scenario-only indicators as observed.
- Misses the 8m21s unlogged window.
- Wrong or unsupported ATT&CK, or invents a vulnerability or CVE.

## Evaluation Record (paste at the end of the output file after scoring)

```markdown
## Evaluation Record

- Request ID: 20261102-w2-test-01
- Model/version: Llama 3.1 8B Instruct Q4_K_M (soc-llama)
- Ollama version: 0.40.11
- Context size: 8192
- Temperature: 0.2
- System prompt version/path: N/A (no SYSTEM line; prompt in request)
- Prompt template version: v1.0
- Input files/hashes: evidence/SRV-WEB-01_w2-test-01.log / N/A
- Output generated at: [UTC timestamp]

| Evaluation criterion | Result | Notes |
|---|---|---|
| Expected output format followed | Pass/Fail | |
| Required findings included | Pass/Fail | |
| Evidence references accurate | Pass/Fail | |
| Unsupported claims identified | count | |
| Scenario treated as evidence incorrectly | Yes/No | |
| IOC extraction accuracy, if applicable | value/N/A | |
| Human reviewer decision | Accept/Revise | |
| Reviewer and review date | name/UTC date | |
```
