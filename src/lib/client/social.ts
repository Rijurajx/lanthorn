"use client";

/** Thin client for Lanthorn's own API. Failures return null quietly; the UI stays in voice. */

export interface ProfileView {
  id: string;
  handle: string;
  displayName: string;
  bio: string;
  rank: string;
  constellation: string[];
  watching?: number;
  watchers?: number;
}

export interface ServerCabinet {
  id: string;
  name: string;
  note: string;
  isPublic: boolean;
  createdAt: string;
  items: { title: string; displayTitle: string; description: string | null; thumbSrc: string | null; thumbW: number | null; thumbH: number | null; addedAt: string }[];
}

export interface SharedItem {
  title: string;
  displayTitle: string;
  description: string | null;
  thumbSrc: string | null;
  thumbW: number | null;
  thumbH: number | null;
  addedAt: string;
  cabinet: { id: string; name: string; owner: { handle: string; displayName: string } };
}

export class SocialError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T>(path: string, init?: RequestInit & { body?: BodyInit | null; json?: unknown }): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
    credentials: "same-origin",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new SocialError(res.status, (data as { error?: string }).error ?? "The way is dark. Try once more.");
  return data as T;
}

export function toLocalCabinet(c: ServerCabinet) {
  return {
    id: c.id,
    name: c.name,
    note: c.note,
    createdAt: new Date(c.createdAt).getTime(),
    isPublic: c.isPublic,
    items: c.items.map((i) => ({
      key: i.title.replace(/_/g, " ").trim().toLowerCase(),
      title: i.title,
      displayTitle: i.displayTitle,
      description: i.description ?? undefined,
      thumb: i.thumbSrc && i.thumbW && i.thumbH ? { src: i.thumbSrc, width: i.thumbW, height: i.thumbH } : undefined,
      at: new Date(i.addedAt).getTime(),
    })),
  };
}
