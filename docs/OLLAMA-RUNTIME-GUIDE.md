# Local Ollama Runtime Guide

This guide describes an explicitly authorized local architecture. Ollama must not be exposed to the public internet.

## Supported development topology

`Student browser -> SecureAI Lab Next.js server -> localhost Ollama`

Remote Vercel deployments cannot directly reach a student's `localhost`. Run Next.js locally for Ollama-backed requests.

## Windows

1. Install Ollama from the official Ollama installation package.
2. Start Ollama.
3. Download an authorized small model:

```powershell
ollama pull llama3.2:3b
```

4. Verify:

```powershell
Invoke-RestMethod http://127.0.0.1:11434/api/tags
```

5. Set only on the Next.js server:

```dotenv
OLLAMA_BASE_URL=http://127.0.0.1:11434
```

## macOS

1. Install Ollama.
2. Start Ollama.
3. Run `ollama pull llama3.2:3b`.
4. Verify `http://127.0.0.1:11434/api/tags`.
5. Set `OLLAMA_BASE_URL=http://127.0.0.1:11434` in `.env.local`.

## Linux

1. Install Ollama using the official Linux package or service instructions.
2. Start the Ollama service.
3. Run `ollama pull llama3.2:3b`.
4. Verify `curl http://127.0.0.1:11434/api/tags`.
5. Set `OLLAMA_BASE_URL=http://127.0.0.1:11434` in `.env.local`.

## Secure configuration

- Bind Ollama to loopback unless a documented, authorized local network architecture requires another binding.
- The runtime check accepts only `http://localhost:11434`, `http://127.0.0.1:11434` or `http://[::1]:11434`; redirects are rejected.
- Do not publish an unauthenticated Ollama port.
- Do not add unrestricted server-side URL configuration.
- Keep API keys server-only.
- Use the runtime setup wizard to confirm availability.

## Model and embedding commands

Download only models authorized for the course environment. Example model pull commands must be reviewed before use.

```text
ollama pull llama3.2:3b
ollama pull nomic-embed-text
```

Generation and embedding support depends on the selected Ollama model and the local application adapter. Live connectivity has not been verified until an actual response is returned.
