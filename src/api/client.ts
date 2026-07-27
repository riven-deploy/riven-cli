import { ConfigStore } from "../config/store.js";

export async function apiRequest<T = any>({
  path,
  options = {},
}: {
  path: string;
  options?: RequestInit;
}): Promise<T> {
  const pat = ConfigStore.getPat();
  const baseUrl = ConfigStore.getApiUrl();

  if (!pat) {
    throw new Error("Not logged in. Run `riven login` first.");
  }
  const headers: Record<string, string> = {
    Authorization: `Bearer ${pat}`,
    ...((options.headers as Record<string, string>) ?? {}),
  };

  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${baseUrl}${path}`, { ...options, headers });
  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(
      data?.message || `Request failed with status ${res.status}`,
    );
  }

  return data as T;
}
