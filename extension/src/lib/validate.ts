// The same checks 21app makes (eryi/connect/normalize.py), so the form says what's wrong before
// anything is sent. 21app checks again and has the last word.

const LABEL = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/;
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** 'https://WWW.Example.com:8443/path' → 'www.example.com'; not a domain → null. */
export function normalizeOrigin(raw: string | null | undefined): string | null {
  const s = (raw ?? "").trim();
  if (!s) return null;
  let host: string;
  try {
    // URL lowercases the host and turns internationalized domains into punycode
    host = new URL(s.includes("://") ? s : `https://${s}`).hostname;
  } catch {
    return null;
  }
  host = host.replace(/\.$/, "").toLowerCase();
  if (!host || host.length > 253 || IPV4.test(host) || !host.includes(".")) return null;
  const labels = host.split(".");
  if (!labels.every((label) => LABEL.test(label))) return null;
  const tld = labels[labels.length - 1] ?? "";
  if (!/^[a-z]+$/.test(tld) && !tld.startsWith("xn--")) return null;
  return host;
}

export function normalizeEmail(raw: string | null | undefined): string | null {
  const s = (raw ?? "").trim().toLowerCase();
  return s.length <= 254 && EMAIL.test(s) ? s : null;
}

export function isFreeSubdomain(origin: string | null | undefined): boolean {
  const host = normalizeOrigin(origin);
  return Boolean(host && host.endsWith(".netlify.app"));
}

/** A Netlify project's primary domain: the custom domain if there is one, else its netlify.app address. */
export function primaryDomain(site: { custom_domain?: string | null; ssl_url?: string | null; url?: string | null }): string {
  if (site.custom_domain) return site.custom_domain.toLowerCase();
  for (const u of [site.ssl_url, site.url]) {
    if (!u) continue;
    try {
      return new URL(u).hostname;
    } catch {
      // try the next one
    }
  }
  return "";
}
