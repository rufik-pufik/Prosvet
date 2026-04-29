const BOOT_CACHE_KEY = "atlas-sfera.boot";

export async function apiJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers ?? {})
    },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (!response.ok) {
    throw new Error(`${url} responded with ${response.status}`);
  }

  return response.json();
}

export async function getBootPayload() {
  const cached = sessionStorage.getItem(BOOT_CACHE_KEY);

  if (cached) {
    try {
      return JSON.parse(cached);
    } catch {
      sessionStorage.removeItem(BOOT_CACHE_KEY);
    }
  }

  const payload = await apiJson("/core/boot");
  sessionStorage.setItem(BOOT_CACHE_KEY, JSON.stringify(payload));
  return payload;
}

export async function getDemoPilotId() {
  const payload = await getBootPayload();
  return payload.demoPilot?.id ?? "pilot-aurora";
}
