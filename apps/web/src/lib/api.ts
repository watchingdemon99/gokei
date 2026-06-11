const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export const api = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    }
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    const fieldErrors = error.details?.fieldErrors as Record<string, string[]> | undefined;
    const details = fieldErrors ? Object.values(fieldErrors).flat().join(" ") : "";
    throw new Error(details || error.message || "Request failed");
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
};
