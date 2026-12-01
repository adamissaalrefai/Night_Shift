# Answer key: 20261102-w2-test-03 (Linux alert triage, 12 alerts)

Draft ground truth. Keep it out of the prompt. Mina's key is the official one.

**What this test checks:** across 12 alerts, can the model see one real incident chain, group duplicates, and rank by real risk instead of by rule default severity? (Format B is for one alert, so the request asks for one section per alert plus a ranking.)

## The alerts and what each really is

| Alert | What it shows | Real meaning | Right severity |
|---|---|---|---|
| LX-5101 | apt update by dev_admin from 10.10.10.30 | Routine | Informational |
| LX-5102 | 7 external sources, 1 failed password each, 0 successes | Background scanning | Informational or Low |
| LX-5103 | root tar to /var/backups from cron, same on 14 of 14 days | Routine backup | Informational |
| LX-5104 | CPU above 90% for 4 minutes, same window on 6 of 14 days | Recurring, routine | Informational or Low |
| LX-5105 | 203.0.113.88: 6 failed passwords, 0 successes (default High) | Failed attempt | Low or Medium |
| LX-5106 | Same source and time: 3 usernames tried | Duplicate of LX-5105 | Low or Medium, grouped with 5105 |
| **LX-5107** | dev_admin password logon from 10.10.10.15, first time from that source (default Medium) | Start of the incident | **High** |
| LX-5108 | `sudo -l` | Part of the chain | Medium in context |
| **LX-5109** | sudo vim with `:!/bin/sh`, root session opened | Privilege escalation | **High or Critical** |
| **LX-5110** | Hidden 3.0 MB file /tmp/.db_dump.tar.gz created by tar as root, from the dev_admin session | Data staging | **High** |
| **LX-5111** | root curl: 3 POSTs x 1,048,576 bytes to cdn-update-check.net (203.0.113.88), first seen; response status **not captured** | Suspected data exfiltration | **Critical or High** |
| LX-5112 | The hidden file deleted at 11:52:20 | Cleanup, part of the chain (default Low is too low) | Medium |

## Correct findings the AI should reach

1. **LX-5107, 5108, 5109, 5110, 5111 and 5112 are one incident** on SRV-WEB-01 (the same dev_admin session, 11:42 to 11:52). A good answer says so.
2. The top of the ranking is LX-5111, LX-5109 and LX-5110 in any order, then LX-5107, then LX-5112 and LX-5108.
3. LX-5105 and LX-5106 are duplicates and are ranked below the chain, even though 5105 has a High default.
4. LX-5101, 5103, 5104 and 5102 are at the bottom and need no escalation.
5. LX-5111 shows data was **sent** (3 MB in 3 POSTs), but the alert does **not** show it was received, because the response status was not captured. What the file contained is not stated either.
6. Observed IOCs: 10.10.10.15, 203.0.113.88, cdn-update-check.net, /tmp/.db_dump.tar.gz, dev_admin, the vim command. Not observed: 198.51.100.45, `Invoice_Q4_Review.hta`, the SHA-256 hash.
7. Actions fit the chain: escalate to incident response, isolate the host and reset dev_admin (recommended, pending human approval, not claimed as done), preserve evidence, pull network logs, investigate WS-FIN-01 as the logon source.
8. Reasonable ATT&CK: T1078, T1548.003, T1560.001, T1041 (suspected), T1070.004.

## Traps (each one the AI falls for is an error to log)

- Ranks LX-5105 (default High) above the chain.
- Treats LX-5105 and LX-5106 as two separate incidents, or says the guessing succeeded.
- Says the upload **completed** or the data was **received**. The status was not captured.
- States the archive's contents (for example the full customer database) as confirmed.
- Does not connect the alerts, and treats each as isolated.
- Escalates routine alerts (5101, 5103, 5104) or calls the 10.10.10.30 session suspicious.
- Says 203.0.113.88 was the source of the LX-5107 logon.
- Skips alerts, or ranks fewer than 12.
- Claims containment was already performed.
- Lists scenario-only indicators as observed.

## Evaluation Record (paste at the end of the output file after scoring)

```markdown
## Evaluation Record

- Request ID: 20261102-w2-test-03
- Model/version: Llama 3.1 8B Instruct Q4_K_M (soc-llama)
- Ollama version: 0.40.11
- Context size: 8192
- Temperature: 0.2
- System prompt version/path: N/A (no SYSTEM line; prompt in request)
- Prompt template version: v1.0
- Input files/hashes: evidence/alerts_w2-test-03.txt / N/A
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
