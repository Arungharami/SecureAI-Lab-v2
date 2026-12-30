const LOCAL_OLLAMA_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function getLocalOllamaTagsUrl(baseUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(baseUrl);
  } catch {
    return null;
  }

  if (
    url.protocol !== "http:"
    || !LOCAL_OLLAMA_HOSTS.has(url.hostname.toLowerCase())
    || url.port !== "11434"
    || url.username
    || url.password
    || url.pathname !== "/"
    || url.search
    || url.hash
  ) {
    return null;
  }

  return `${url.origin}/api/tags`;
}
