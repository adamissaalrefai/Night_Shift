# Week 2 Cross-Review - Adam Linux and Web Log Analysis

- **Reviewer:** Mahmoud Hatem (Role 1: Operator - Windows & Endpoint)
- **Reviewed artifacts:** `week2/Outputs/20261102-w2-test-01.md`, `week2/Validation_&_Timeline/w2-test-01_validation_summary...`, and `week2/` folder structure on branch `Adam/Week1`
- **Date:** 2026-12-01 UTC
- **Decision:** Accept with corrections before final integration.

---

## Strengths

The human validation work in `w2-test-01` is analytical, honest, and directly catches high-severity model failures:

- **Caught the critical missed finding:** Correctly refuted the model's false executive finding (*"no conclusive evidence of suspicious activity"*) and identified the `dev_admin` password logon from `10.10.10.15` (`11:42:31Z`), `sudo -l` (`11:43:02Z`), and `sudo vim -c :!/bin/sh` root shell escape (`11:44:15Z` to `11:52:36Z`).
- **Rigorous line-number audit:** Audited all 59 model timeline rows against the 101-line raw log, documented line offsets (up to nonexistent line 143), caught the omitted root session open (line 84), and provided a grouped corrected timeline.
- **Disciplined evidence boundary:** Explicitly noted that no commands inside the 8m 21s root session appear in `auth.log`, so data staging/exfiltration can neither be confirmed nor ruled out from this file alone.
- **Hallucination-log alignment:** Structured errors with all required team columns (`AI claim`, `Source log line`, `Result`, `Error type`, `Severity`) and properly distinguished the 15-minute run limit from a hallucination.

---

## Required corrections

| ID | Issue | Required correction |
| :--- | :--- | :--- |
| **CR-01** | **Missing Evaluation Record on AI output:** `20261102-w2-test-01.md` truncates mid-row at `F39` (`evidence/SRV`) and has no **Evaluation Record** appended. Per Kickoff Checklist Sections 3 and 8, every file in `/ai-outputs/` must end with the Evaluation Record (request ID, model/quantization, Ollama version, settings, input SHA-256 hash, pass/fail checks, and reviewer), including timed-out runs. | Append a completed `Evaluation Record` to `20261102-w2-test-01.md` (and verify all other `w2-test-02`–`04` outputs carry one), documenting the 15-minute timeout, exact settings (`num_ctx=8192, temperature=0.2, seed=42, SYSTEM=None`), and Fail/Incomplete status. |
| **CR-02** | **Missing raw logs for `w2-test-03`/`04` and path mismatch:** `week2/Raw logs/` on `Adam/Week1` contains only `SRV-WEB-01_w2-test-01.log` and `SRV-WEB-01_w2-test-02.log`, while `Requests`, `Outputs`, `Answer-key`, and `Validation_&_Timeline` each have four entries (`01`–`04`). Furthermore, both files cite `evidence/SRV-WEB-01_w2-test-01.log`, whereas the committed file is stored under `week2/Raw logs/` (with a space in the folder name). | Commit the missing raw log files for `w2-test-03` and `w2-test-04`, and move/align all raw evidence into the shared `/evidence/` folder using the agreed lowercase/hyphen naming convention so all cited paths resolve cleanly. |
| **CR-03** | **Unedited AI-draft instruction header left in submission:** The top of `w2-test-01_validation_summary` retains the draft banner: *"Reviewer draft, prepared with AI help. Check every line against the raw log before you hand it in."* Per Kickoff Checklist Sections 3 and 12, online AI tools must never touch project data, and any AI-assisted text must be explicitly labeled and human-validated. | Remove the draft-instruction boilerplate before final handoff, explicitly confirm that no online AI tool processed project logs (local `Llama 3.1 8B` only), and state clearly that all corrected entries were human-verified by Adam. |
| **CR-04** | **Missing Format A sections 4–7 due to truncation:** Because the model run stopped at `F39`, four required output sections are absent: **Observed IOCs**, **Scenario Alignment**, **Data Gaps**, and **Recommended Actions**. | Either chunk the input log per Kickoff Checklist Section 3 and re-run, or append human-authored/validated sections 4–7 to the Week 2 analysis deliverable so Nada has complete input for the merged Week 2 log analysis document. |
| **CR-05** | **Consolidated deliverable naming, folder layout, and branch hygiene:** Week 2 work is split across custom subfolders (`Outputs`, `Requests`, `Raw logs`, `Validation_&_Timeline`) on branch `Adam/Week1` without a consolidated `W2_adam_linux-log-analysis_v1.md` report, diverging from Kickoff Checklist Sections 5–7. | Produce a single consolidated deliverable `W2_adam_linux-log-analysis_v1.md` covering both Linux (`auth.log`) and Web (`access.log`) analyses, place requests/outputs in `/ai-requests/` and `/ai-outputs/`, and use a dedicated Week 2 branch (`week2/adam-linux-web-analysis`) for PR merge. |
| **CR-06** | **Missing input SHA-256 hashes and non-ISO timestamps:** Neither the output nor the validation document records the SHA-256 hash of `SRV-WEB-01_w2-test-01.log` (`97641db816798fe71426a613068746f4de4028e689719889bb3d53d0c0744059` as later recorded in Week 3). Additionally, timeline timestamps use raw syslog format (`Nov 10 08:14:40`) rather than ISO 8601 UTC (`2026-11-10T08:14:40Z`). | Include verified SHA-256 hashes for all Week 2 input logs and standardize timestamps in the corrected timeline table to ISO 8601 UTC (`YYYY-MM-DDTHH:MM:SSZ`) while noting the raw syslog year/timezone omission. |

---

## Sign-off

| Reviewer | Role | Status | Date UTC |
| :--- | :--- | :--- | :--- |
| Mahmoud Hatem | Cross-Reviewer (Role 1: Windows & Endpoint) | Corrections issued (Accept with corrections) | 2026-12-01 |
| Adam | Author (Role 2: Linux & Web) | Pending acknowledgement / revision (`v2`) | Pending |