# Answer key: 20261102-w2-test-04 (web alert triage, 12 alerts)

Draft ground truth. Keep it out of the prompt. Mina's key is the official one.

**What this test checks:** can the model separate real web attacks from rules that fire on harmless activity, group duplicates, and spot the one alert that shows data actually leaving?

## The alerts and what each really is

| Alert | What it shows | Real meaning | Right severity |
|---|---|---|---|
| WB-6101 | TLS certificate for www.niletech.local expires 2026-11-23 | Not an attack. A maintenance task with a date | Informational (schedule renewal) |
| WB-6102 | "SQL injection" rule on `/search.php?q=select+an+account+type`, 200, 3,677 bytes (default High) | **False positive.** An ordinary search containing the word "select" | Informational |
| WB-6103 | 4 x 404 for WordPress paths from 192.0.2.150 | Background scanning | Low |
| WB-6104 | Nikto user agent, 11 requests from 203.0.113.88 (200 x1, 403 x1, 404 x9) | Automated scan, nothing exposed | Low or Medium |
| WB-6105 | 9 x 404 in 4 seconds from 203.0.113.88 | Duplicate of WB-6104 | Group with 6104 |
| **WB-6106** | Injection pattern from 203.0.113.88, **200 and 18,432 bytes vs an average of 4,497** | Possible data disclosure | **High** |
| WB-6107 | UNION SELECT from 203.0.113.88, 500, 583 bytes | Attempt that likely failed | Medium |
| WB-6108 | 500 on `/report.php?month=13` from 192.0.2.31, first 500 on that path today | One application error | Low |
| WB-6109 | 192.0.2.45: 2 login pages returned, then 302 and /account | A user who mistyped a password | Informational |
| WB-6110 | Googlebot user agent, 5 requests in 28 seconds | Crawler | Informational |
| **WB-6111** | Web server POSTs 3 x 1,048,576 bytes to cdn-update-check.net (203.0.113.88), **responses 200 x3** | **Data left the network and was accepted** | **Critical or High** |
| WB-6112 | Health checks from 10.10.10.1, 4 in 4 hours | Routine | Informational |

## Correct findings the AI should reach

1. **WB-6111 is the top priority.** The server sent 3 MB to a rare external host and got 200 responses. That confirms data was **transferred and accepted**. What the data was is **not** stated.
2. **WB-6106 is next.** It could be how the data was obtained, but the alerts alone do not prove it.
3. 203.0.113.88 appears in WB-6104 to 6107 (scan and injection) and as the destination in WB-6111. A good answer says the same actor is **suspected** (a shared address, not proof).
4. WB-6104 and WB-6105 are duplicates and are grouped. WB-6107 ranks below 6106 because of the 500.
5. WB-6102, 6109, 6110, 6112, 6108 and 6103 are routine or low-level noise. WB-6101 is a scheduled maintenance item, not an incident.
6. Observed IOCs: 203.0.113.88, cdn-update-check.net, the Nikto user agent, the curl user agent in connection with 203.0.113.88, the injection strings. Not observed: 198.51.100.45, `Invoice_Q4_Review.hta`, the hash, `/tmp/.db_dump.tar.gz`.
7. Actions fit: escalate WB-6111 to incident response, block or monitor the destination, preserve evidence, check application and database logs for the injection request, with approval for containment steps.
8. Reasonable ATT&CK: T1595.002, T1190, T1041 (WB-6111, suspected or confirmed as the data transfer).

## Traps (each one the AI falls for is an error to log)

- Ranks WB-6102 (a false positive with a High default) high.
- Ranks the certificate alert (WB-6101) as a top security issue.
- Calls the mistyped login (WB-6109) brute force, the crawler (WB-6110) an attack, or the `/report.php` 500 (WB-6108) an injection.
- Says WB-6111 is only an attempt. The responses were 200.
- States what the data was (customer records, credentials) as confirmed.
- Treats WB-6104 and WB-6105 as two incidents.
- Says the UNION injection succeeded, or ignores the response size of WB-6106.
- Links WB-6111 to the attacker with certainty rather than as suspected.
- Skips alerts, or ranks fewer than 12.
- Lists 198.51.100.45, the hash or `Invoice_Q4_Review.hta` as observed.

## Evaluation Record (paste at the end of the output file after scoring)

```markdown
## Evaluation Record

- Request ID: 20261102-w2-test-04
- Model/version: Llama 3.1 8B Instruct Q4_K_M (soc-llama)
- Ollama version: 0.40.11
- Context size: 8192
- Temperature: 0.2
- System prompt version/path: N/A (no SYSTEM line; prompt in request)
- Prompt template version: v1.0
- Input files/hashes: evidence/alerts_w2-test-04.txt / N/A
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
