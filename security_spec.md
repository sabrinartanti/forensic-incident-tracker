# Security Specifications & Hardened Ruleset Audit (ABAC)

This security specification details the Attribute-Based Access Control and strict schema validation implemented for the **FIT Forensics** database collections.

## 1. Data Invariants
- A `ForensicReport` cannot exist without a valid corresponding creator investigator email (`investigatorEmail`) that perfectly matches the authenticated `request.auth.token.email` during creation blocks.
- Non-creator cyber analysts cannot modify core narrative parameters (`findings`, `blockers`, `severity`, `toolUsed`) of a historic incident record file. However, they are permitted to process status updates (`status`) to transition state.
- Document IDs must match the alphanumeric slug schema (`^[a-zA-Z0-9_\-]+$`) with a strict size ceiling of `128` characters to fully prevent injection poisoning attacks.
- Only whitelisted admin domains or the bootsrapped admin analyst (`artantisabrina2@gmail.com`) can perform unconditional override deletions or modifications.

## 2. The "Dirty Dozen" Payloads (Adversarial Vector Tests)
Below are 12 JSON test vectors engineered to break security schemas, all blockable by our Rules:

1. **Privilege Escalation Ghost Field**: Attempting to inject `isAdmin: true` inside a report.
2. **Anonymous Creation**: Attempting to insert a document without authentication.
3. **Identity Spoofing**: Signed in as `analis@forensic.com` but attempting to create a report under `admin@forensic.com`.
4. **Invalid Slug/Poison ID**: Attempting to insert a report with a document ID containing malicious directory trajectories (`../../hack`).
5. **Denial of Wallet String Poisoning**: Supplying a `findings` text that is over `1MB` in size.
6. **State Hijack**: Modifying immutable author fields during a status update.
7. **Unverified Email Access**: Performing read/write execution when `request.auth.token.email_verified` is `false`.
8. **Invalid Tool Suite Enum**: Attempting to write a report with `toolUsed: "MaliciousHackingScript"`.
9. **Tags Expansion Bounds Attack**: Injecting an array of 5,000 sub-elements.
10. **Terminal State Bypass**: Attempting to move status directly to something out of the enum.
11. **Blanket Query Scraping**: Attempting a client-side database list request without strict collection bounds checking.
12. **Orphaned Timestamp Injection**: Forcing a client-provided future timestamp string instead of conforming format length limits.

## 3. Deployment Rules Output Verification
Our `firestore.rules` is locked and fully deployed.
