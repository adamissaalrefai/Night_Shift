# Week 3 Cross-Review - Adam SSH Brute Force Playbook

- **Reviewer:** Mahmoud Hatem (Role 1: Operator - Windows & Endpoint)
- **Reviewed artifact:** `week3/week_3_soar_brute_force_playb...` (internal Document ID: `W3_adam_brute-force-playbook_v1.md`), branch `Adam/Week1`
- **Playbook ID:** `PB-SOAR-003`
- **Date:** 2026-12-01 UTC
- **Decision:** Accept with minor corrections before final integration.

---

## Strengths

The playbook is thorough, well-structured, and adheres to all 11 required sections of the Week 3 SOAR Playbook template. Notable strengths include:

- **Clear scope discipline:** Explicitly distinguishes what the brute-force trigger proves versus what it does not prove (correctly confirming `203.0.113.88` did not gain SSH access while handling follow-on `dev_admin` access from `10.10.10.15` via secondary correlation).
- **Strong operational guardrails:** Enforces an RFC 1918 (`10.10.0.0/16`) and admin-IP allowlist check plus a 24-hour TTL before any automated external IP block, and mandates human approval for account lockout/rotation, SSH key revocation, internal IP blocking, host isolation, and executive/legal/DPO communications.
- **Comprehensive test coverage (TC-01 to TC-06):** Covers true positive detection, noise suppression (`192.0.2.x`), legitimate admin baseline (`10.10.10.30`), cross-log Nginx enrichment, mock ticketing/containment, and scope boundary handling, with SHA-256 hashes documented for both input logs.
- **Transparent limitations:** Clearly documents the mock ticketing boundary, RFC 5737 simulated threat intelligence limitation, and syslog year/timezone omission.

---

## Required corrections

| ID | Issue | Required correction |
| :--- | :--- | :--- |
| **CR-01** | **File naming, folder structure, and branch mismatch:** The internal Document ID is `W3_adam_brute-force-playbook_v1.md`, but the committed file uses underscores (`week_3_soar_brute_force_playb...`), sits on branch `Adam/Week1`, and is not placed in `/playbooks/` per Kickoff Checklist Sections 5–7. | Rename the file to `W3_adam_brute-force-playbook_v1.md`, align placement with the team's `/week3/` and `/playbooks/` structure, and commit on a dedicated Week 3 branch (`week3/adam-brute-force-playbook`) for clean PR merge. |
| **CR-02** | **LLM settings wording conflict in Section 3:** The optional AI summary row references `shared SOC system prompt` and omits `seed=42`. Per the Kickoff Agreements Checklist (Section 3), the shared Modelfile uses `SYSTEM=None`, the SOC Analyst prompt (`v1.0`) is pasted into the request file, and `seed=42` is required on all runners. | Update Section 3 to state: `Llama 3.1 8B Instruct (Q4_K_M, Ollama, num_ctx=8192, temperature=0.2, seed=42, SYSTEM=None; shared SOC Analyst prompt v1.0 in request file)`. |
| **CR-03** | **Simulated TI domain marked as `"ioc": true` in Section 6:** The mock TheHive JSON lists `cdn-update-check.net` with `"ioc": true`, even though Sections 3 and 10 confirm it originates solely from a simulated local JSON lookup table and is not observed in `SRV-WEB-01_w2-test-01.log` or `SRV-WEB-01_w2-test-02.log`. | Separate simulated enrichment from raw-log-evidenced IOCs by setting `"ioc": false` (or adding an explicit field/tag such as `"evidenced_in_raw_logs": false` / `simulated-ti-not-observed`) so simulated TI is never mistaken for verified evidence. |
| **CR-04** | **Mock containment test result labeling in Section 9 (TC-05):** TC-05 records `Pass` and notes `mock FW-NILE-GW + ufw 24h block action logged`, without labeling the result as a tabletop/mock-workflow pass or confirming no live firewall rule ID, API response, or `ufw` output artifact is committed. | Label TC-05 (and mock-workflow steps) explicitly as `Pass (Tabletop / Mock)` and state clearly that no live firewall rule ID, `ufw` output, or TheHive API response was generated. |
| **CR-05** | **Evidence path and repository folder alignment:** Sections 2, 6, and 9 cite bare filenames (`SRV-WEB-01_w2-test-01.log`, `SRV-WEB-01_w2-test-02.log`), which currently live under `week2/Raw logs/` on `Adam/Week1` (containing a space in the directory name) rather than the shared `/evidence/` folder with ISO 8601 UTC evidence naming. | Cite full repository paths for both logs (or copy/link them into `/evidence/` using the agreed lowercase/hyphen naming convention) and ensure the cited SHA-256 hashes remain verified against the committed files. |
| **CR-06** | **Unobserved artifact reference and cross-week timestamp note:** Sections 1 and 10 reference `/tmp/.db_dump.tar.gz`, which is not evidenced in `auth.log` (as acknowledged in Section 10). Additionally, Section 10 does not briefly note cross-week repository date differences (`2026-11-10` in Week 2 Linux logs vs. `2026-11-06` in other team artifacts and `2026-12-01` test execution). | Explicitly tag `/tmp/.db_dump.tar.gz` in Section 1 as a `scenario-only assumption (not observed in auth.log)` and add a one-line note in Section 10 acknowledging cross-week date alignment while preserving original timestamps. |

---

## Sign-off

| Reviewer | Role | Status | Date UTC |
| :--- | :--- | :--- | :--- |
| Mahmoud Hatem | Cross-Reviewer (Role 1: Windows & Endpoint) | Corrections issued (Accept with minor corrections) | 2026-12-01 |
| Adam | Author (Role 2: Linux & Web) | Pending acknowledgement / revision (`v2`) | Pending |