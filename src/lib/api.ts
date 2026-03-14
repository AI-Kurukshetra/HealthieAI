"use client";

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    credentials: "include",
  });

  if (!response.ok) {
    const errorBody = await response
      .json()
      .catch(() => ({ error: "Request failed" }));
    throw new Error(errorBody.error ?? "Request failed");
  }

  const payload = (await response.json()) as { data: T };
  return payload.data;
}
