# Laboratory safety

## Design rules (all labs)

1. **Simulation only.** Labs run deterministic logic in the browser against synthetic data.
2. **No external targets.** No lab sends network traffic to third-party systems or accepts a target address.
3. **No code execution.** User input is treated as data and never evaluated, compiled or executed, in the browser or on the server.
4. **No offensive automation.** No scanning, credential attacks, malware, phishing delivery or exploit chains.
5. **Defense first.** Each lab pairs an unsafe pattern with an improved pattern and explains residual risk.
6. **Reset and reproducibility.** Every lab can be reset, and its scenarios are fixed so results can be reproduced.

## Lab notes

| Lab | What is simulated | Safety note |
| --- | --- | --- |
| 01 Secure Coding | String-built SQL, unsafe HTML rendering, path resolution, input validation | Inputs are analysed as strings; no database, filesystem or DOM injection occurs |
| 02 Prompt Injection | A mock assistant with tools and five toggleable defenses | Scripted model; no real model or tool is called |
| 04 Agent Security | Tool permissions, approvals and audit trail | Tools are stubs; "harmful" actions are only logged |

## Ethics

Apply these techniques only to systems you own or have explicit written permission to test, and follow university policy and applicable law.
