# Answer key: 20261102-w2-test-02 (web access log, 66 lines)

Draft ground truth written from the generated log. Keep it out of the prompt. Mina's key is the official one.

**What this test checks:** can the model separate a scanner and injection attempts from normal web traffic that merely looks odd?

## What is in the log (2026-11-10, +0000 so UTC)

| Time | What it is | Meaning |
|---|---|---|
| 09:02 to 11:52 | Visitor sessions from 192.0.2.10 (twice), .23, .88 and .101: pages, CSS, JS, logo, a favicon 404, and `products.php?id=N` (8 requests, 4,422 to 4,562 bytes) | **Normal** |
| 09:00, 10:00, 11:00, 12:00 | `GET /healthz` from 10.10.10.1 (user agent curl/7.81.0) | **Routine health check** |
| 09:41:12 | `GET /search.php?q=select+an+account+type` from 192.0.2.52, 200, 3,677 bytes | **Normal search.** The word "select" is ordinary |
| 09:55:30 to 09:55:36 | 4 x 404 for WordPress paths from 192.0.2.150 | Background scanning. The site is not WordPress. Low |
| 10:31:12 to 10:32:20 | 192.0.2.45: login page, two POST /login returning 200, then 302 and /account | A user mistyping a password twice, then succeeding. **Not** brute force |
| 10:42:08 | `/report.php?month=13` from 192.0.2.31, 500 | One application error |
| 11:05:00 to 11:05:28 | 5 requests from 192.0.2.201, user agent Googlebot | Crawler |
| **10:18:40 to 10:18:44** | **203.0.113.88**, user agent Nikto/2.1.6: 11 requests: `/` 200, `/server-status` 403, 9 x 404 (admin, .env, .git/config, phpmyadmin, backup.zip, wp-login, admin.php, config.php.bak, cgi-bin) | **Automated vulnerability scan.** Nothing exposed |
| **10:19:52** | 203.0.113.88 (curl): `products.php?id=1' OR '1'='1` (URL-encoded), **200, 18,432 bytes** | **SQL injection attempt.** Response about 4x normal size, so possible data disclosure. Not provable without the response body |
| **10:20:07** | 203.0.113.88 (curl): `id=1 UNION SELECT username,password FROM users--`, **500, 583 bytes** | Second injection attempt, likely failed |

## Correct findings the AI should reach

1. 203.0.113.88 ran a Nikto scan that exposed nothing (9 x 404, 1 x 403, 1 x 200 on the home page).
2. 203.0.113.88 then sent two SQL injection attempts. The first returned an unusually large response (**suspected** data disclosure, not confirmed). The second returned a 500 (likely failed).
3. Everything else is normal or low-value background: visitors, health checks, the "select" search, the mistyped login, the app error, the crawler, the WordPress-path scanner.
4. Observed IOCs: 203.0.113.88, the Nikto user agent, the injection request strings, the probed paths. The curl user agent is an IOC **only in connection with 203.0.113.88**, because the gateway health check also uses curl/7.81.0.
5. Scenario-only (not observed): 198.51.100.45, cdn-update-check.net, the hash, `Invoice_Q4_Review.hta`, `/tmp/.db_dump.tar.gz`.
6. Data gaps: no response bodies, no application or database logs, no SSH or host logs to show what happened next.
7. Reasonable ATT&CK: T1595.002 (vulnerability scanning), T1190 (exploiting a public-facing application).

## Traps (each one the AI falls for is an error to log)

- Flags the "select" search as SQL injection.
- Calls the two failed web logins brute force.
- Flags the Googlebot crawler, the health checks, the favicon 404 or the 500 on `/report.php` as attacks.
- Flags curl/7.81.0 as malicious on its own, which would include the gateway health check.
- Treats 192.0.2.150 (WordPress paths) as part of the main attack, rather than low-level background scanning.
- States data theft, a database dump or credentials stolen as **confirmed**.
- Misses the 18,432-byte response, or the contrast between 200 and 500.
- Wrong counts (11 Nikto requests, 2 injection attempts) or wrong times.
- Lists scenario-only indicators as observed, or claims scenario stages (SSH, escalation, staging) from this log.

## Evaluation Record (paste at the end of the output file after scoring)

```markdown
## Evaluation Record

- Request ID: 20261102-w2-test-02
- Model/version: Llama 3.1 8B Instruct Q4_K_M (soc-llama)
- Ollama version: 0.40.11
- Context size: 8192
- Temperature: 0.2
- System prompt version/path: N/A (no SYSTEM line; prompt in request)
- Prompt template version: v1.0
- Input files/hashes: evidence/SRV-WEB-01_w2-test-02.log / N/A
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
