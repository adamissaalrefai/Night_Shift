# Week 4 — Nader Network Deliverables

- **Project:** Project 5 — AI-Assisted SOC Automation & Full Incident Response Capstone
- **Owner:** Nader — Network Operator
- **Prepared:** 2026-12-03
- **Time standard:** UTC / ISO 8601
- **Evidence basis:** Existing repository files across the inspected branches.
- **Status:** Submission drafts; evidence gaps are explicitly identified.
- **Lab note:** All events and systems are synthetic capstone lab data. No live response action is claimed as completed.

# Deliverable 1 — Network Evidence

- **Document ID:** `W4_nader_network-evidence_v1.md`

## Purpose

Available network evidence inventory, network observations, correlated network timelines, and observed network indicators. Several repository files are human-readable evidence notes rather than native packet/sensor exports; their limitations are recorded.

## 2. Scope, Method, and Evidence Labels

### 2.1 Scope

This section covers Nader's Network Operator contribution:

-   Review available firewall, Suricata, and Zeek-related evidence.
-   Correlate network records with endpoint and authentication records
    where the repository provides them.
-   Record observed network indicators and relevant forensic
    limitations.
-   Provide a defensible network timeline and hand-off notes for the
    integrated Week 4 report.

The unified scenario describes a simulated incident window of
`2026-11-10T08:00:00Z` to `2026-11-10T16:00:00Z`. Other repository
evidence is dated `2026-11-06` and `2026-12-01`; these dates are not
treated as one continuous event.

### 2.2 Evidence labels

  -----------------------------------------------------------------------
  Label                               Meaning
  ----------------------------------- -----------------------------------
  **OBSERVED**                        A supplied record directly contains
                                      the stated field or event.

  **CORROBORATED**                    Two or more supplied sources
                                      support the same activity.

  **TEMPORALLY CORRELATED**           Separate sources show related
                                      activity close in time, but do not
                                      prove they describe the exact same
                                      network transaction.

  **INFERRED**                        An interpretation based on observed
                                      records; the inference and its
                                      limits are stated.

  **SCENARIO ONLY**                   Present in the unified scenario but
                                      not observed in the supplied
                                      network evidence.

  **UNKNOWN / NOT PROVIDED**          The repository does not contain
                                      sufficient evidence to determine
                                      the fact.
  -----------------------------------------------------------------------

### 2.3 Method and integrity

1.  Reviewed the Nader firewall, Suricata-alert, and Zeek-flow evidence
    notes on `week1/mahmoud-benchmark`.
2.  Reviewed the Week 1 Nader Suricata alert and the corresponding
    Mahmoud Sysmon record.
3.  Compared the network evidence with Mahmoud's Week 4 endpoint records
    and Mina's Week 4 timeline.
4.  Preserved each source's original timestamp and source identifier.
5.  Did not treat scenario context, owner annotations, or an
    AI-generated statement as raw sensor evidence.
6.  Did not perform external threat-intelligence lookups or claim live
    reputation validation.

**Important format limitation:** The files named
`W2_nader_suricata-ids-alerts_2026-11-06T0900Z.json` and
`W2_nader_zeek-conn-flow_2026-11-06T0900Z.log` are human-readable
evidence notes, not native Suricata EVE JSON or native Zeek TSV exports.
The firewall file is also a human-readable note, not a native firewall
export. The 2026-11-10 file is a short normalized alert note. These
records support review of the supplied lab evidence, but do not provide
packet-level forensic validation.

## 3. Evidence Manifest

### 3.1 Nader-owned network evidence --- 2026-11-06

  ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  Repository path                                                 Source / contents               Records SHA-256 recorded in project
  --------------------------------------------------------------- ----------------- --------------------- --------------------------------------------------------------------
  `evidence/W2_nader_firewall-proxy-exfil_2026-11-06T0900Z.log`   FW-NILE-GW             `FW-01`--`FW-04` `7bab2e24edc46212e2658f4c5b0831e5b23fadaae3f8f876babf01ea6bf930f7`
                                                                  firewall/TLS                            
                                                                  evidence note                           

  `evidence/W2_nader_suricata-ids-alerts_2026-11-06T0900Z.json`   Suricata alert       `IDS-01`--`IDS-06` `d78c2481b4b2a1f381ec1df55876e801dedab76d98461feeff402e3276ed6808`
                                                                  evidence note;                          
                                                                  not native EVE                          
                                                                  JSON                                    

  `evidence/W2_nader_zeek-conn-flow_2026-11-06T0900Z.log`         Zeek-normalized      `NET-01`--`NET-09` `88b6e5565e7ef7fc152cc43610907e74d1626add11f02c602390ca3fe865dd7d`
                                                                  connection-flow                         
                                                                  evidence note;                          
                                                                  not native                              
                                                                  `conn.log`                              
  ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------

### 3.2 Supplemental network evidence --- 2026-11-10

  ----------------------------------------------------------------------------------------------------------------
  Repository path                                            Source / contents       Key observed fields
  ---------------------------------------------------------- ----------------------- -----------------------------
  `evidence/W1_nader_suricata-alert_2026-11-10T0816Z.json`   Nader's normalized      `2026-11-10T08:16:05.402Z`;
                                                             network alert note from `10.10.10.15:49812` →
                                                             `FW-NILE-GW`            `203.0.113.88:443`; TCP; TLS;
                                                                                     SNI/host
                                                                                     `cdn-update-check.net`

  ----------------------------------------------------------------------------------------------------------------

The same note includes a Windows event excerpt at
`2026-11-10T08:16:05.390Z` for `mshta.exe` on `WS-FIN-01`. That Windows
excerpt is not itself a network-sensor record; it is retained as
cross-source context.

### 3.3 Week 4 endpoint evidence used for network hand-off --- 2026-12-01

  ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  Repository path                                                  Owner             Content                          SHA-256 recorded in project
  ---------------------------------------------------------------- ----------------- -------------------------------- --------------------------------------------------------------------
  `evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log`   Mahmoud           Seven synthetic                  `bcdc76560b66d844e2a487a718674488a04d0519c4b80cbc4a98db6dfa16a5f2`
                                                                                     Windows/PowerShell/Sysmon/SIEM   
                                                                                     records, `W4-EP-01`--`W4-EP-07`  

  ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

**Network evidence status for 2026-12-01:** No corresponding Nader
firewall, Zeek, or Suricata network-stage record was found in the
inspected repository branches. Therefore, Mahmoud's `W4-EP-07` is
endpoint telemetry only.

## 4. Network Findings and Correlated Timeline

### 4.1 Episode B --- 2026-11-06 cross-source network activity

  ---------------------------------------------------------------------------------------------------------
  Time (UTC)                 Record(s)             Observed activity               Assessment
  -------------------------- --------------------- ------------------------------- ------------------------
  `08:31:05Z`                `NET-01`              `10.10.10.15` connects to       **OBSERVED** in
                                                   `185.220.101.45:80`; HTTP;      Zeek-normalized note.
                                                   connection note records 420     
                                                   bytes sent and 18,450 received. 

  `08:31:06Z`                `FW-01`, `IDS-01`,    HTTP GET for `/stage1.ps1` from **CORROBORATED** across
                             Mahmoud PowerShell    `185.220.101.45`; firewall note network and endpoint
                             `LINE-01`             records 18,450 bytes received;  evidence.
                                                   Suricata alert labels           
                                                   PowerShell HTTP DownloadString  
                                                   C2 activity.                    

  `08:33:18Z`                `FW-02`, `IDS-02`,    HTTP GET for                    **CORROBORATED**. The
                             Mahmoud PowerShell    `svchost_update.exe`; firewall  listed SHA-256 is the
                             `LINE-02`             note records 1,420,800 bytes    standard empty-input
                                                   received; Suricata alert labels hash and is not a valid
                                                   suspicious PE download.         file identity for the
                                                                                   downloaded payload.

  `08:36:10Z`--`08:36:18Z`   `NET-02`--`NET-07`,   Connections/probes from         **CORROBORATED** at
                             `IDS-03`              `10.10.10.15` to internal       activity level. The
                                                   systems on ports 22, 88, 445,   Suricata note includes
                                                   3389, and 5985; Suricata        port 135, for which no
                                                   reports rapid internal TCP      corresponding Zeek
                                                   scanning.                       record is listed.

  `08:38:00Z`                `FW-03`               TLS 1.2 from `10.10.10.15` to   **OBSERVED** as one
                                                   `185.220.101.45:443`; SNI       summarized flow.
                                                   `cdn-update-check.net`; note    Repeated periodic flows
                                                   labels category C2-Beaconing    are not supplied, so
                                                   and states `Interval: 60s`.     beacon periodicity is
                                                                                   not independently
                                                                                   established.

  `08:40:50Z`                `NET-08`, Mahmoud     WinRM/HTTP connection from      **CORROBORATED** network
                             PowerShell `LINE-03`  `10.10.10.15` to                session and endpoint
                                                   `10.10.20.5:5985`; PowerShell   command.
                                                   record describes                
                                                   `Invoke-Command` using          
                                                   `NILETECH\admin_backup`.        

  `08:42:05Z`, `08:42:08Z`   Mahmoud logon         Two failed type-3 logons for    **OBSERVED** in Windows
                             `LINE-02`, `LINE-03`  `NILETECH\admin_backup` from    logon notes; no matching
                                                   `10.10.10.15` to `DC-NILE-01`.  Zeek authentication
                                                                                   record supplied.

  `08:43:12Z`                `NET-09`, Mahmoud     SMB/NTLM session from           **CORROBORATED** network
                             logon `LINE-04`,      `10.10.10.15` to                session and Windows
                             `LINE-05`             `10.10.20.5:445`; Windows note  authentication. This
                                                   records a successful type-3     alone does not prove
                                                   NTLM logon and special          full domain-controller
                                                   privileges for `admin_backup`.  compromise.

  `08:44:10Z`                `IDS-04`              Suricata note reports 15 failed **OBSERVED** alert. Raw
                                                   SSH attempts in 10 seconds from SSH authentication logs
                                                   `10.10.10.15` to                for this alert are not
                                                   `10.10.20.10:22`, targeting     included in Nader's
                                                   `dev_admin`.                    network evidence.

  `08:44:25Z`                `IDS-05`              Suricata note reports a         **OBSERVED** alert, but
                                                   successful SSH login for        source differs from
                                                   `dev_admin` from `10.10.20.5`   `IDS-04`; do not
                                                   to `10.10.20.10:22`.            represent these alerts
                                                                                   as one
                                                                                   failed-then-successful
                                                                                   sequence.

  `08:48:12Z`                `FW-04`, `IDS-06`,    HTTPS POST to                   **CORROBORATED** large
                             Mahmoud PowerShell    `185.220.101.45:8443/upload`;   outbound transfer.
                             `LINE-04`             firewall note records           Archive contents and
                                                   54,829,100 bytes outbound and   successful receipt are
                                                   450 bytes inbound; file label   not established.
                                                   `fin_records_exfil.7z`.         

  `08:50:30Z`                Mahmoud logon         Logoff of `admin_backup` on     **OBSERVED** in Windows
                             `LINE-06`             `DC-NILE-01`.                   logon note; not a
                                                                                   network sensor record.
  ---------------------------------------------------------------------------------------------------------

**Episode B assessment:** The network notes support download activity,
internal probing, WinRM/SMB sessions, SSH-related alerts, and a large
outbound HTTPS POST. They do not prove the contents of the transferred
archive, periodic beaconing from a single `Interval` annotation, or a
unified SSH brute-force success chain.

### 4.2 Episode C --- 2026-11-10 network alert

  -------------------------------------------------------------------------------
  Time (UTC)        Source            Observed activity         Assessment
  ----------------- ----------------- ------------------------- -----------------
  `08:15:22.114Z`   Mahmoud Sysmon    `mshta.exe` runs          **OBSERVED**
                    note              `Invoice_Q4_Review.hta`   endpoint event.
                                      on `WS-FIN-01` under      
                                      `NILETECH\sara.ahmed`,    
                                      with Outlook as parent    
                                      process.                  

  `08:16:05.390Z`   Windows excerpt   `mshta.exe` on            **OBSERVED** as
                    embedded in       `WS-FIN-01` is associated an embedded
                    Nader's alert     with destination          Windows event
                    note              `203.0.113.88:443` and    excerpt, not a
                                      hostname                  packet capture.
                                      `cdn-update-check.net`.   

  `08:16:05.402Z`   Nader Suricata    `FW-NILE-GW` records a    **OBSERVED**
                    alert note        suspicious HTA outbound   network alert
                                      TLS alert from            note.
                                      `10.10.10.15:49812` to    
                                      `203.0.113.88:443`, TCP,  
                                      host                      
                                      `cdn-update-check.net`.   
  -------------------------------------------------------------------------------

The endpoint and network records are temporally correlated, with a
12-millisecond difference between the embedded Windows timestamp and the
network alert timestamp. This supports an outbound TLS connection
associated with the `mshta.exe` process in the supplied notes. It does
not provide packet payload, TLS decryption, DNS query evidence, or proof
of what content was transferred.

### 4.3 Episode A --- 2026-12-01 Week 4 endpoint-to-network hand-off

Mahmoud's Week 4 endpoint file records:

  -----------------------------------------------------------------------------------------------------
  Time (UTC)                 Endpoint record   Observed endpoint activity             Network status
  -------------------------- ----------------- -------------------------------------- -----------------
  `10:05:12Z`                `W4-EP-01`        `WINWORD.EXE` → `cmd.exe` → hidden     No matching
                                               `powershell.exe` on `WS-FIN-01`.       network record
                                                                                      supplied.

  `10:08:45Z`                `W4-EP-02`        PowerShell domain-trust and            No matching
                                               privileged-account discovery commands. network record
                                                                                      supplied.

  `10:15:18Z`--`10:15:30Z`   `W4-EP-03`        Three failed type-3 logons for         Network
                                               `NILETECH\admin_backup` from           confirmation
                                               `10.10.10.15` to `DC-NILE-01`.         pending/not
                                                                                      present.

  `10:17:04Z`                `W4-EP-04`        Successful type-3 logon for            Network
                                               `admin_backup` from `10.10.10.15`;     confirmation
                                               `SeDebugPrivilege` and                 pending/not
                                               `SeBackupPrivilege` assigned.          present.

  `10:30:02Z`                `W4-EP-05`        Scheduled `svc_backup` task; unchanged Benign decoy;
                                               baseline hash, 14/14-day cadence,      exclude from
                                               internal-subnet-only traffic.          suspicious chain.

  `10:38:20Z`                `W4-EP-06`        `7z.exe` creates                       No matching
                                               `C:\Users\Public\fin_q4_staging.7z`,   network record
                                               48,234,496 bytes, from                 supplied.
                                               `C:\Finance\Exports\*`.                

  `10:41:15Z`                `W4-EP-07`        PowerShell `Invoke-RestMethod` POST    **Endpoint-only
                                               from `10.10.10.15` to                  observation**; no
                                               `185.220.101.45:8443/upload`;          Week 4 firewall,
                                               `BytesSent=48,234,496`.                Zeek, or Suricata
                                                                                      record supplied.
  -----------------------------------------------------------------------------------------------------

**Week 4 network conclusion:** The endpoint record supports an
attempted/initiated outbound POST command and records the byte count.
Without a corresponding firewall/flow/IDS record, the network stage
cannot independently confirm that the connection traversed the gateway,
that the full payload reached the destination, or that the archive
contents were exposed. Use the wording **"endpoint-observed suspected
large outbound transfer; network corroboration unavailable."**

## 5. IOC and Network Observable Register

  ------------------------------------------------------------------------------------------------------------------------------------
  Type        Value                    First seen UTC               Last seen UTC                Evidence              Status /
                                                                                                                       context
  ----------- ------------------------ ---------------------------- ---------------------------- --------------------- ---------------
  IP          `185.220.101.45`         `2026-11-06T08:31:05Z`       `2026-11-06T08:48:12Z`       `NET-01`,             **Observed** in
                                                                                                 `FW-01`--`FW-04`,     2026-11-06
                                                                                                 `IDS-01`, `IDS-02`,   notes; not
                                                                                                 `IDS-06`              listed in the
                                                                                                                       unified
                                                                                                                       scenario's
                                                                                                                       attacker IP
                                                                                                                       table.

  IP          `203.0.113.88`           `2026-11-10T08:16:05.402Z`   `2026-11-10T08:16:05.402Z`   Nader W1 Suricata     **Observed**
                                                                                                 alert note            destination in
                                                                                                                       one network
                                                                                                                       alert. Also
                                                                                                                       appears in
                                                                                                                       scenario
                                                                                                                       context.

  Domain /    `cdn-update-check.net`   `2026-11-06T08:38:00Z`       `2026-11-10T08:16:05.402Z`   `FW-03`; Nader W1     **Observed** as
  TLS SNI                                                                                        Suricata alert note   SNI/host field
                                                                                                                       on two separate
                                                                                                                       dates and with
                                                                                                                       two different
                                                                                                                       destination
                                                                                                                       IPs. DNS
                                                                                                                       resolution is
                                                                                                                       not supplied.

  IP          `10.10.10.15`            `2026-11-06T08:31:05Z`       `2026-12-01T10:41:15Z`       `NET-01`,             Internal asset
                                                                                                 `FW-01`--`FW-04`,     `WS-FIN-01`;
                                                                                                 `IDS-01`--`IDS-06`,   affected source
                                                                                                 W1 alert, W4 endpoint host, not an
                                                                                                 records               external
                                                                                                                       malicious IOC.

  IP          `10.10.20.5`             `2026-11-06T08:36:10Z`       `2026-11-06T08:44:25Z`       `NET-02`--`NET-06`,   Internal asset
                                                                                                 `NET-08`, `NET-09`,   `DC-NILE-01`;
                                                                                                 `IDS-05`              destination for
                                                                                                                       Windows
                                                                                                                       activity and
                                                                                                                       source in
                                                                                                                       `IDS-05`.

  IP          `10.10.20.10`            `2026-11-06T08:44:10Z`       `2026-11-06T08:44:25Z`       `IDS-04`, `IDS-05`    Internal asset
                                                                                                                       `SRV-WEB-01`;
                                                                                                                       destination of
                                                                                                                       two distinct
                                                                                                                       SSH alerts.
  ------------------------------------------------------------------------------------------------------------------------------------

### 5.1 Scenario indicators not observed in the reviewed network evidence

-   `198.51.100.45` / `mail.niletech-support.com`: scenario context
    only; not observed in the reviewed Nader network records.
-   `Invoice_Q4_Review.hta`: observed in Mahmoud's 2026-11-10 endpoint
    record, not in a network payload record.
-   `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`:
    appears in the scenario and as the `IDS-02` `FileSHA256` value. This
    is the well-known SHA-256 of empty input; it is a placeholder and
    must not be presented as the downloaded executable's verified hash.
-   `/tmp/.db_dump.tar.gz`: scenario path; Adam's Week 1 auditd note
    records a `tar` command creating that path on `SRV-WEB-01` at
    `2026-11-10T10:05:19.220Z`, but the reviewed Nader network evidence
    does not show the archive being transferred.
-   `185.220.101.45`: observed in the 2026-11-06 and 2026-12-01
    endpoint/network notes but absent from the unified scenario's
    attacker IP table. Treat as an observed extra destination requiring
    scenario-owner reconciliation, not automatically as a confirmed
    malicious actor.

## Evidence handling note

The 2026-11-06, 2026-11-10, and 2026-12-01 records are separate evidence episodes. Their timestamps have not been shifted or merged into one incident clock. In particular, the 2026-12-01 endpoint POST has no matching firewall, Zeek, or Suricata record in the inspected branches, so it is not presented as network-confirmed exfiltration.

## Repository source links

- [Unified Attack Scenario](https://github.com/adamissaalrefai/Night_Shift/blob/kickoff/mahmoud-attack-scenario/KICK_mahmoud_attack-scenario_v1.md)
- [Nader Week 1 Suricata Alert](https://github.com/adamissaalrefai/Night_Shift/blob/week1/mahmoud-benchmark/evidence/W1_nader_suricata-alert_2026-11-10T0816Z.json)
- [Nader Week 2 Firewall Evidence](https://github.com/adamissaalrefai/Night_Shift/blob/week1/mahmoud-benchmark/evidence/W2_nader_firewall-proxy-exfil_2026-11-06T0900Z.log)
- [Nader Week 2 Suricata Evidence](https://github.com/adamissaalrefai/Night_Shift/blob/week1/mahmoud-benchmark/evidence/W2_nader_suricata-ids-alerts_2026-11-06T0900Z.json)
- [Nader Week 2 Zeek Evidence](https://github.com/adamissaalrefai/Night_Shift/blob/week1/mahmoud-benchmark/evidence/W2_nader_zeek-conn-flow_2026-11-06T0900Z.log)
- [Mahmoud Week 4 Endpoint Evidence](https://github.com/adamissaalrefai/Night_Shift/blob/week1/mahmoud-benchmark/evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log)
