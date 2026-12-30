# Instructor Demonstration Guide

This guide is for a classroom demonstration of the independently developed SecureAI Lab supplementary platform. It is not an official FAU service or approval.

## Five-minute introduction

1. Open the home page.
2. State that Canvas remains authoritative for assignments, grades and announcements.
3. Explain that demonstration mode is deterministic and requires no API key.
4. Open Runtime Setup and show that hosted inference is deliberately unavailable until authenticated access and durable shared usage/spending controls are implemented and approved.

## Model Studio

1. Select a model identifier and demonstration mode.
2. Add a short system instruction and synthetic user prompt.
3. Run the request.
4. Explain the distinction between latency, token estimates and provider-reported usage.
5. Do not claim a live provider response unless the Runtime Setup and live API prove one.

## Visual Agent Studio

1. Show input, model, policy, approval, tool and output nodes.
2. Add a node or connection.
3. Run validation.
4. Execute in demonstration mode.
5. Explain that the server exposes a fixed synthetic tool allowlist, while per-tool switches are local demonstration controls. Approval tokens are self-issued, short-lived demo gates—not independently authenticated human approval—and no consequential action is executed.

## Neural network training

1. Open Neural Training Studio.
2. Train the bounded synthetic XOR network.
3. Pause or stop the run.
4. Interpret loss and predictions.
5. Explain that this is small browser-side training, not LLM training or fine-tuning.

## Transformer attention

1. Open Transformer Learning.
2. Change the token list or scaling option.
3. Explain that the vectors are illustrative, not trained model embeddings.
4. Walk through dot products, scaling and softmax.

## MCP protocol

1. Open MCP Studio.
2. Start with simulated mode.
3. Explain tool schemas and permissions.
4. Switch to real protocol mode.
5. Run a calculator or document-search tool.
6. Demonstrate local policy denial and the self-attested approval gate for synthetic medium-risk tools.

## RAG and security

1. Open RAG Studio.
2. Run grounded, missing, conflict and access-control experiments.
3. Explain authorization before ranking.
4. Use the security Arena for before-and-after prompt-injection behavior.
5. State that hosted embeddings are code-gated off; live embeddings are not available in this release.

## Course laboratory and templates

1. Open the eight-laboratory course package.
2. Download a starter.
3. Open the Project Workspace.
4. Demonstrate one of the ten template downloads.
5. State that template clean-environment execution is not yet verified.

## Known limitations

- Live hosted provider inference is code-gated off, regardless of environment credentials.
- Local Ollama integration requires a local server and authorized model.
- Browser pretrained embeddings are not implemented.
- Capstone reference implementation is incomplete.
- Private workspace authentication is fail closed and not operational.
- Student records must not be entered into the platform.

## Required instructor feedback

- Confirm Spring 2027 syllabus and laboratory sequence.
- Confirm whether live provider spending is authorized.
- Confirm whether local Ollama is supported in class.
- Confirm whether project template downloads are adequate.
- Identify accessibility and classroom-presentation improvements.
