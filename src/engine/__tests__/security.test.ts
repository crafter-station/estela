import { describe, expect, test } from "bun:test";
import {
  escapeHtml,
  safeBottleImageSrc,
  safeHttpsUrl,
  waLink,
} from "../escape";

describe("escapeHtml", () => {
  test("escapa los cinco caracteres peligrosos", () => {
    expect(escapeHtml(`<a href="x">Tom & Jerry's</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;",
    );
  });

  test("no toca texto sin caracteres especiales", () => {
    expect(escapeHtml("Chance Eau Tendre — 50 ml")).toBe(
      "Chance Eau Tendre — 50 ml",
    );
    expect(escapeHtml("")).toBe("");
  });

  test("no vuelve a escapar entidades existentes", () => {
    expect(escapeHtml("&amp;")).toBe("&amp;amp;");
  });

  test("escapa intentos de inyeccion", () => {
    expect(escapeHtml("<img src=x onerror=alert(1)>")).not.toContain("<");
    expect(escapeHtml("<script>alert(1)</script>")).toBe(
      "&lt;script&gt;alert(1)&lt;/script&gt;",
    );
  });
});

describe("safeHttpsUrl", () => {
  test("acepta solo https absolutas", () => {
    expect(safeHttpsUrl("https://www.sentua.com/")).toBe(
      "https://www.sentua.com/",
    );
    expect(safeHttpsUrl("  https://casaflores.pe/  ")).toBe(
      "https://casaflores.pe/",
    );
  });

  test("rechaza http, otros esquemas y basura", () => {
    expect(safeHttpsUrl("http://example.com/")).toBeNull();
    expect(safeHttpsUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpsUrl("data:text/html,<b>x</b>")).toBeNull();
    expect(safeHttpsUrl("example.com")).toBeNull();
    expect(safeHttpsUrl("")).toBeNull();
    expect(safeHttpsUrl(null)).toBeNull();
    expect(safeHttpsUrl(undefined)).toBeNull();
  });

  test("rechaza credenciales embebidas y hosts sin punto", () => {
    expect(safeHttpsUrl("https://user:pass@example.com/")).toBeNull();
    expect(safeHttpsUrl("https://localhost/")).toBeNull();
  });
});

describe("waLink", () => {
  test("normaliza numeros validos", () => {
    expect(waLink("+51 900 000 001")).toBe("https://wa.me/51900000001");
    expect(waLink("51900000001")).toBe("https://wa.me/51900000001");
    expect(waLink(" (519) 000-0001 ")).toBe("https://wa.me/5190000001");
  });

  test("rechaza numeros invalidos", () => {
    expect(waLink("123")).toBeNull();
    expect(waLink("1234567890123456")).toBeNull();
    expect(waLink("sin numeros")).toBeNull();
    expect(waLink("")).toBeNull();
    expect(waLink(null)).toBeNull();
    expect(waLink(undefined)).toBeNull();
  });

  test("rechaza texto con digitos mezclados", () => {
    expect(waLink("51900000001abc")).toBeNull();
    expect(waLink("tel 51900000001")).toBeNull();
    expect(waLink("+51 900 000 001<script>")).toBeNull();
    expect(waLink("51900000001\nhttps://evil.example")).toBeNull();
    expect(waLink("51900.000.001")).toBeNull();
  });
});

describe("safeBottleImageSrc", () => {
  test("acepta assets locales y urls https de internet", () => {
    expect(safeBottleImageSrc("/bottles/delina.webp")).toBe(
      "/bottles/delina.webp",
    );
    expect(safeBottleImageSrc("/local/bottles/custom-scent.jpg")).toBe(
      "/local/bottles/custom-scent.jpg",
    );
    expect(
      safeBottleImageSrc("https://cdn.example.com/perfumes/custom.png"),
    ).toBe("https://cdn.example.com/perfumes/custom.png");
  });

  test("rechaza esquemas peligrosos y traversal", () => {
    expect(safeBottleImageSrc("javascript:alert(1)")).toBeNull();
    expect(safeBottleImageSrc("data:image/svg+xml,<svg/>")).toBeNull();
    expect(safeBottleImageSrc("http://cdn.example.com/a.jpg")).toBeNull();
    expect(safeBottleImageSrc("/bottles/../etc/passwd.png")).toBeNull();
    expect(safeBottleImageSrc("")).toBeNull();
  });
});
