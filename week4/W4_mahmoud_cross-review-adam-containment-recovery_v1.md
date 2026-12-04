# Week 4 Cross-Review - Adam Containment, Eradication, and Recovery

- **Document ID:** `week4/W4_mahmoud_cross-review-adam-containment-recovery_v1.md`
- **Reviewer:** Mahmoud Hatem (Role 1: Windows/Endpoint Operator & Cross-Reviewer for Adam)
- **Reviewed Artifact:** `week4/W4_adam_containment-eradication-recovery_v1.md` (Section 4 for `W4_nada_final-report-assembly_v1.md`)
- **Author:** Adam (AI Operator: Linux and Web)
- **Date (UTC):** 2026-12-03
- **Decision:** **Revise before final assembly** (Strong Linux/Web containment structure; requires alignment corrections with accepted Section 3 Windows evidence and author human-validation sign-off)

---

## 1. Review Summary & Strengths

The draft follows the NIST SP 800-61 / SANS IR lifecycle cleanly and aligns well with Nada's final report assembly template (`4.1` to `4.5`). Key strengths observed:
- **Execution status discipline:** Clearly distinguishes `Performed`, `Proposed`, and `Not performed` across tables and prose, avoiding any false claim that live containment or recovery actions were executed.
- **Confirmed vs. suspected impact discipline:** Section 4.5 properly states that host execution logs (`mysqldump`, `tar`, `curl`, `dig`) show *suspected outbound transfer* rather than confirmed data loss without network/PCAP correlation.
- **Governance boundaries:** Properly keeps legal, DPO, regulatory, and customer breach notifications marked `Not performed` and outside SOC authority.
- **Linux/Web technical remediation:** Practical, well-scoped eradication and hardening controls for `SRV-WEB-01` (`sudoers` vim GTFOBins fix, parameterized queries in `/var/www/html/products.php`, SSH key-only access restricted to `10.10.10.30`).

---

## 2. Findings & Required Corrections

| ID | Severity | Section | Finding | Required Correction |
| :--- | :--- | :--- | :--- | :--- |
| **CR-01** | **High** | 4.1, 4.2, 4.4 | **Inaccurate claim of Windows evidence collected & scenario leakage:** Section 4.1 (`Evidence preservation`) marks `Invoice_Q4_Review.hta`, `updater.ps1`, and `NileTechUpdate Scheduled Task XML` as `Performed` under Mahmoud's Section 3 evidence, and Sections 4.1/4.2/4.4 cite `lsass.exe` credential dumping (`T1003.001`) as observed. In Mahmoud's accepted Week 4 evidence (`evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log`), only the synthetic log bundle was collected; observed artifacts are `Q4_Invoice_Macro.txt`, `fin_q4_staging.7z`, and AD/network logon events—`updater.ps1`, `NileTechUpdate`, and `lsass.exe` dumping are **Week 1 scenario-context indicators only**, not observed in Week 4. | Update Section 4.1 (`Evidence preservation`) to cite `evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log` and `evidence/W4_mahmoud_evidence-notes_v1.md` accurately. Clearly label `Invoice_Q4_Review.hta`, `updater.ps1`, `NileTechUpdate`, and `lsass.exe` dumping as *Week 1 / scenario-context scope* rather than observed Week 4 artifacts. |
| **CR-02** | **High** | 4.1, 4.2, 4.4 | **Missing accepted Section 3 Windows observables & benign decoy guardrail:** Section 4 omits compromised account **`NILETECH\admin_backup`** (`W4-EP-03`/`W4-EP-04`: 4625 x3 followed by 4624/4672 privileged logon on `DC-NILE-01`), local staging archive **`C:\Users\Public\fin_q4_staging.7z`** (`W4-EP-06`), macro payload **`Q4_Invoice_Macro.txt`** (`W4-EP-01`), and observed outbound destination **`185.220.101.45:8443`** (`W4-EP-07`). Additionally, **`NILETECH\svc_backup`** is listed for monitoring without stating the mandatory non-containment rule from Nada's Section 3 review. | Add `NILETECH\admin_backup` to proposed credential disable/reset scope; add `Q4_Invoice_Macro.txt` and `C:\Users\Public\fin_q4_staging.7z` to `WS-FIN-01` eradication; add `185.220.101.45:8443` (framed as *observed destination, not proven malicious reputation*) to proposed `FW-NILE-GW` block/monitoring scope; explicitly state that **`NILETECH\svc_backup` is excluded from containment/disabling** (benign scheduled backup decoy). |
| **CR-03** | **High** | Header, 4.5 | **Author human validation incomplete & missing AI audit trail:** The AI Disclosure states `pending human validation by Adam`, and no companion `/ai-requests/` or `/ai-outputs/` file ID, model parameters (`Llama 3.1 8B Instruct Q4_K_M`, `ctx 8192`, `temp 0.2`, `seed 42`, `SYSTEM=None`), or `Evaluation Record` is referenced for Mina's hallucination audit (required by Nada's Assembly Template Sections 7 & 9). | Complete author validation against the raw Linux `.log` files, update the disclosure from `pending human validation` to `AI-drafted and human-validated by Adam`, and link the companion AI request/output files with a completed `Evaluation Record` header for Mina's audit. |
| **CR-04** | **Medium** | Header, 4.1, 4.3 | **Cross-dataset simulation date discrepancy not noted:** Section 4 assumes a single `2026-11-10` simulation window across both Linux and Windows artifacts, whereas Mahmoud's accepted Section 3 endpoint logs are dated `2026-12-01` (`10:05:12Z`–`10:41:15Z`). | Add a brief reconciliation note (per Assembly Template Section 6) acknowledging the `2026-11-10` (Linux/Web) vs. `2026-12-01` (Windows/Endpoint) dataset timestamp split rather than silently merging them into one date. |
| **CR-05** | **Medium** | 4.1, 4.4 | **Unverified Linux evidence hashes and repository presence:** Sections 4.1 and 4.4 mark collecting 4 `SRV-WEB-01` `.log` files as `Performed ("4 .log files saved in /evidence with SHA-256 hashes")`, but no SHA-256 values or `W4_adam_evidence-notes_v1.md` reference are listed. | Ensure all 4 raw `.log` files and their SHA-256 manifest (`W4_adam_evidence-notes_v1.md`) are committed under `/evidence/` and cite their hashes or manifest path in Section 4.1/4.4. |
| **CR-06** | **Low** | 4.1, 4.2 | **Overstated reputation wording ("C2" / "threat-intel blocklist") & RFC 5737 guardrail note:** Refers to `198.51.100.45` and `203.0.113.88` as confirmed "C2" and proposes "permanent threat-intel blocklist entries" despite no live Threat Intel lookups. Also, per Week 3 defect `D-01`, standard libraries treat RFC 5737 documentation ranges (`198.51.100.0/24`, `203.0.113.0/24`) as private/non-global. | Frame external IPs/domains as *observed/suspected destinations* (not externally verified TI reputation), and specify that the firewall allowlist guardrail protects only explicit internal RFC 1918 ranges (`10.10.0.0/16`) so lab TEST-NET addresses are not bypassed. |

---

## 3. Alignment Check Against Nada's Assembly Template (Section 4)

- **Performed vs. Proposed vs. Not Performed separation:** Pass (except `CR-01` overstating Mahmoud's collected artifacts and `CR-05` pending hash verification).
- **No action inferred as completed from AI draft:** Pass.
- **Section 3 (Mahmoud) handoff alignment:** Needs revision (`CR-01`, `CR-02`, `CR-04`).
- **AI audit readiness (Section 7 / Mina):** Needs revision (`CR-03`).

---

## 4. Sign-Off

| Role | Name | Date (UTC) | Decision / Status |
| :--- | :--- | :--- | :--- |
| Author | Adam | 2026-12-03 | Draft submitted; human validation & `v2` revisions pending |
| Cross-Reviewer | Mahmoud Hatem | 2026-12-03 | **Revise** (`CR-01` to `CR-06` logged; ready for quick re-check on `v2`) |
| Final Report Assembler | Nada | Pending | Awaiting Adam `v2` and Mina AI-draft audit |