# Week 4 — Nader Network Deliverables

- **Project:** Project 5 — AI-Assisted SOC Automation & Full Incident Response Capstone
- **Owner:** Nader — Network Operator
- **Prepared:** 2026-12-03
- **Time standard:** UTC / ISO 8601
- **Evidence basis:** Existing repository files across the inspected branches.
- **Status:** Submission drafts; evidence gaps are explicitly identified.
- **Lab note:** All events and systems are synthetic capstone lab data. No live response action is claimed as completed.

# Deliverable 2 — Forensic Evidence Summary

- **Document ID:** `W4_nader_forensic-evidence-summary_v1.md`

## Purpose

Interpret the repository evidence without treating scenario details as observed facts. This summary distinguishes confirmed observations, supported inferences, unknowns, evidence conflicts, and recommended follow-up actions.

## 1. Executive Summary

The repository contains network evidence for two earlier lab episodes
and one endpoint-led Week 4 episode. The strongest cross-source network
evidence is the **2026-11-06** episode: firewall notes, Suricata alert
notes, Zeek-normalized flow notes, and Windows PowerShell/logon notes
correlate a download from `185.220.101.45`, internal service probing,
WinRM/SMB activity, and a large outbound HTTPS POST. A separate
**2026-11-10** network alert records an outbound TLS connection from
`WS-FIN-01` (`10.10.10.15`) to `203.0.113.88:443`, temporally close to
the Week 1 Sysmon `mshta.exe` execution. For the **2026-12-01 Week 4
endpoint simulation**, Mahmoud records a 48,234,496-byte POST from
`10.10.10.15` to `185.220.101.45:8443`, but no matching Week 4 firewall,
Zeek, or Suricata sensor record is present in the inspected repository
branches.

Accordingly, the 2026-12-01 transfer is an **endpoint-observed suspected
outbound transfer**, not network-corroborated exfiltration. No supplied
evidence proves that the archive contents were inspected, that data was
successfully received by the destination, or that customer data was
lost. Dates and attacker infrastructure differ across the scenario and
evidence sets; the records are kept as separate episodes and timestamps
are not shifted.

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

## 6. Conflicts, Limitations, and Forensic Gaps

  ---------------------------------------------------------------------------------
  ID                Issue                    Why it matters    Required handling
  ----------------- ------------------------ ----------------- --------------------
  F-01              Three evidence dates:    The records       Keep each episode
                    2026-11-06, 2026-11-10,  cannot be merged  separate unless
                    and 2026-12-01.          into one incident project owners
                                             clock without     formally approve a
                                             changing          documented
                                             timestamps.       reconciliation.

  F-02              Attacker infrastructure  Attribution and   Record the actual
                    differs: scenario lists  correlation can   observed address per
                    `198.51.100.45` and      be wrong if       source and ask the
                    `203.0.113.88`;          addresses are     scenario/report
                    2026-11-06 evidence uses silently          owner to resolve the
                    `185.220.101.45`;        substituted.      discrepancy.
                    2026-11-10 uses                            
                    `203.0.113.88`.                            

  F-03              `cdn-update-check.net`   Hostname/IP       Do not infer DNS
                    is associated with       relationship      resolution or common
                    `185.220.101.45` in      changes across    ownership; obtain
                    `FW-03` and              evidence sets.    DNS and packet/TLS
                    `203.0.113.88` in the                      telemetry.
                    2026-11-10 alert note.                     

  F-04              `IDS-04` source is       The alerts do not Keep them as
                    `10.10.10.15`, while     establish one     separate alert
                    `IDS-05` source is       continuous        observations pending
                    `10.10.20.5`.            brute-force       raw
                                             attempt followed  SSH/authentication
                                             by a success from logs.
                                             the same source.  

  F-05              `FW-03` has one          One flow does not Obtain all flow
                    summarized TLS flow and  prove periodic    records over the
                    an `Interval: 60s`       beaconing.        relevant interval
                    annotation.                                before claiming
                                                               beacon periodicity.

  F-06              `IDS-02` contains the    The hash cannot   Acquire the sample
                    empty-input SHA-256.     identify the      in the lab and
                                             downloaded        calculate SHA-256
                                             executable.       from the actual
                                                               file.

  F-07              No native PCAP, Zeek     No packet-level   Preserve and export
                    `conn.log`, Suricata     validation, DNS   native sensor data
                    `eve.json`, or DNS query timeline, payload with collection
                    log is supplied for the  inspection, or    metadata and hashes.
                    Week 4 date.             independent       
                                             network           
                                             confirmation is   
                                             possible for      
                                             `W4-EP-07`.       

  F-08              The 2026-12-01 archive   Transfer size     Preserve the archive
                    was not inspected and no does not prove    in the lab,
                    archive hash was         archive contents  calculate its hash,
                    calculated in the        or customer-data  and inspect it under
                    endpoint simulation.     loss.             the approved
                                                               forensic process.

  F-09              No record shows          Recommendations   Report actions as
                    containment, firewall    must not be       proposed/pending
                    blocking, eradication,   reported as       unless a dated
                    or recovery.             completed         execution record is
                                             actions.          supplied.
  ---------------------------------------------------------------------------------

## 7. Forensic Assessment

### 7.1 Confirmed from supplied records

-   On 2026-11-06, the network evidence notes record HTTP downloads from
    `185.220.101.45` to `WS-FIN-01`, internal probes, WinRM/SMB
    connections, and a large outbound HTTPS POST.
-   On 2026-11-10, a network alert note records a TLS connection from
    `WS-FIN-01` to `203.0.113.88:443`, temporally associated with the
    endpoint's `mshta.exe` activity.
-   On 2026-12-01, Mahmoud's endpoint record documents a POST command
    and byte count to `185.220.101.45:8443`; there is no matching
    network sensor record in the inspected branches.

### 7.2 Suspected / inferred

-   The 2026-11-06 download, internal probing, remote administration,
    and outbound POST are consistent with suspicious activity involving
    `WS-FIN-01`.
-   The 2026-11-06 outbound POST is a **suspected exfiltration event**
    because the archive contents were not inspected and receipt by the
    destination is not independently proven.
-   The 2026-12-01 endpoint sequence is consistent with archive staging
    followed by an attempted/initiated outbound transfer. Network
    confirmation and archive contents remain unknown.

### 7.3 Not established

-   Confirmed customer financial-data loss.
-   Successful receipt or use of the 2026-12-01 archive by the external
    destination.
-   The actual contents or verified cryptographic hash of either
    archive.
-   Periodic C2 beaconing based solely on the single `FW-03` interval
    annotation.
-   A single SSH brute-force chain linking `IDS-04` and `IDS-05`.
-   The identity, control, or malicious reputation of the external
    destination based on live threat intelligence.
-   Any completed containment, eradication, or recovery action.

## 8. Recommended Network Actions and Evidence Preservation

Priority order is a recommendation only; no action below is claimed as
executed.

  ----------------------------------------------------------------------------------
  Priority          Action                    Owner             Completion evidence
                                                                required
  ----------------- ------------------------- ----------------- --------------------
  P1                Preserve native firewall  Nader             Original export,
                    logs and Zeek/Suricata                      sensor identity,
                    telemetry for the                           collection time,
                    2026-12-01 window                           timezone, SHA-256,
                    `10:00Z`--`10:45Z`,                         and record IDs.
                    including the flow to                       
                    `185.220.101.45:8443`.                      

  P1                Confirm whether the       Nader             Firewall session/log
                    2026-12-01 POST traversed                   record correlated by
                    `FW-NILE-GW`, whether it                    5-tuple and time.
                    was allowed/blocked, and                    
                    the observed byte                           
                    counters in both                            
                    directions.                                 

  P1                Preserve and hash the     Mahmoud, with     Acquisition record,
                    staged archive and        Nader for network SHA-256,
                    relevant endpoint         correlation       chain-of-custody
                    evidence before analysis;                   entry, analysis
                    do not infer contents                       result.
                    from filename or size.                      

  P2                Obtain native DNS query   Nader             DNS query/response
                    logs and resolver answers                   records with
                    for                                         timestamps and
                    `cdn-update-check.net`,                     resolver identity.
                    `185.220.101.45`, and                       
                    `203.0.113.88` for each                     
                    separate episode.                           

  P2                Obtain full flow records  Nader             Complete
                    around `FW-03` to test                      time-bounded flow
                    whether 60-second                           set; do not rely on
                    periodic connections                        the single
                    actually occurred.                          annotation.

  P2                Resolve the different     Nader and Adam    Original IDS records
                    source IPs in `IDS-04`                      plus matching
                    and `IDS-05` using raw                      SSH/authentication
                    Suricata events and                         lines.
                    server-side SSH                             
                    authentication logs.                        

  P3                Reconcile the scenario's  Nader, Mahmoud,   Written scenario
                    attacker IPs with the     Adam; Nada for    decision; original
                    observed `185.220.101.45` final report      timestamps and
                    destination and the                         addresses retained.
                    `cdn-update-check.net`                      
                    hostname.                                   
  ----------------------------------------------------------------------------------

Any blocking, isolation, or other network configuration change must
follow the project's human-approval gate and be recorded against the
exact target and change. This report does not authorize or claim
execution of such actions.

## 9. Handoff to the Week 4 Integrated Report

### 9.1 Handoff to Mahmoud

-   Endpoint event `W4-EP-07` records `10.10.10.15` →
    `185.220.101.45:8443`, `48,234,496` bytes sent at
    `2026-12-01T10:41:15Z`.
-   Nader's reviewed repository evidence does not contain a matching
    2026-12-01 network sensor record.
-   Keep the endpoint event labelled **suspected large outbound
    transfer; network corroboration unavailable** until firewall/flow
    evidence is supplied.

### 9.2 Handoff to Mina

-   Keep the 2026-11-06, 2026-11-10, and 2026-12-01 evidence sets on
    separate timelines.
-   Update the timeline's Nader network-stage placeholder only with the
    corresponding date-specific evidence.
-   Keep `IDS-04` and `IDS-05` separate because their source IPs differ.
-   Cross-review of Mina's timeline remains a separate reviewer action;
    this document does not represent that sign-off as completed.

### 9.3 Handoff to Nada

-   This file supplies the Network Stage and Forensic Evidence Summary
    section.
-   Use only the confirmed/suspected/unknown distinctions in the
    executive report.
-   Do not describe the 2026-12-01 transfer as network-corroborated or
    customer-data loss.
-   Keep the evidence limitations and unresolved date/IP discrepancies
    visible in the final report.

### 9.4 Handoff to Adam

-   The 2026-11-06 `IDS-04`/`IDS-05` SSH alerts require correlation
    against raw SSH authentication logs; the source IPs differ.
-   The 2026-11-10 network alert is temporally correlated with the
    endpoint `mshta.exe` event.
-   No 2026-12-01 web/network evidence for the Adam stage was identified
    in the inspected branches.

## 10. Sign-off

  Role                              Name    Status                             Date (UTC)
  --------------------------------- ------- ---------------------------------- ------------
  Author --- Network Operator       Nader   **Prepared v1.0**                  2026-12-03
  Timeline cross-review             Nader   Pending separate review/sign-off   
  Reporting lead / final assembly   Nada    Pending                            
  Independent evidence validation   Mina    Pending                            

------------------------------------------------------------------------

## Repository source links

- [Nader Week 2 Network Analysis](https://github.com/adamissaalrefai/Night_Shift/blob/Nader/week2/W2_nader_network-analysis_v1.md)
- [Mina Week 4 Incident Timeline](https://github.com/adamissaalrefai/Night_Shift/blob/mina-week1/week4/W4_mina_incident-timeline_v1.md)
- [Mina Week 4 Lessons Learned](https://github.com/adamissaalrefai/Night_Shift/blob/mina-week1/week4/W4_mina_lessons-learned_v1.md)
- [Mahmoud Week 4 Endpoint Evidence](https://github.com/adamissaalrefai/Night_Shift/blob/week1/mahmoud-benchmark/evidence/W4_mahmoud_endpoint-sim-events_2026-12-01T1045Z.log)
