const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(str: string): string {
  return str.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

export function safeHttpsUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  if (!parsed.hostname?.includes(".")) return null;
  if (parsed.username || parsed.password) return null;
  return parsed.toString();
}

const PHONE_SHAPE = /^\+?[\d\s\-()]{8,22}$/;

export function waLink(phone?: string | null): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  if (!PHONE_SHAPE.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  return `https://wa.me/${digits}`;
}

const LOCAL_BOTTLE_PATH =
  /^\/(?:local\/)?bottles\/[a-z0-9-]+\.(?:webp|png|jpe?g)$/;

export function safeBottleImageSrc(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (LOCAL_BOTTLE_PATH.test(trimmed)) return trimmed;
  return safeHttpsUrl(trimmed);
}
