import { createHash } from "node:crypto";

// Identifiers, not secrets. See README, "The film".
const BUCKET = "pointfreetopology-film";
const SIGNER = "film-signer@pointfreetopology-film.iam.gserviceaccount.com";
const PROVIDER =
  "//iam.googleapis.com/projects/57889632996/locations/global/workloadIdentityPools/vercel/providers/vercel";
const HOST = "storage.googleapis.com";

/** Long enough to watch the film with a good few breaks. */
const LINK_SECONDS = 12 * 60 * 60;

async function postJson<T>(url: string, body: unknown, token?: string): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}: ${await res.text()}`);
  return res.json();
}

/** Trades Vercel's OIDC token for a Google one, so no Google key is stored. */
export async function googleToken(vercelToken: string) {
  const { access_token } = await postJson<{ access_token: string }>(
    "https://sts.googleapis.com/v1/token",
    {
      grantType: "urn:ietf:params:oauth:grant-type:token-exchange",
      audience: PROVIDER,
      scope: "https://www.googleapis.com/auth/cloud-platform",
      requestedTokenType: "urn:ietf:params:oauth:token-type:access_token",
      subjectTokenType: "urn:ietf:params:oauth:token-type:jwt",
      subjectToken: vercelToken,
    },
  );
  return access_token;
}

/** A V4 signed URL for an object in the private film bucket. */
export async function signFilmUrl(object: string, token: string, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const scope = `${stamp.slice(0, 8)}/auto/storage/goog4_request`;
  const path = `/${BUCKET}/${object.split("/").map(encodeURIComponent).join("/")}`;
  // Already in the sorted order that signing requires.
  const query = Object.entries({
    "X-Goog-Algorithm": "GOOG4-RSA-SHA256",
    "X-Goog-Credential": `${SIGNER}/${scope}`,
    "X-Goog-Date": stamp,
    "X-Goog-Expires": String(LINK_SECONDS),
    "X-Goog-SignedHeaders": "host",
  })
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join("&");
  const canonical = ["GET", path, query, `host:${HOST}`, "", "host", "UNSIGNED-PAYLOAD"].join("\n");
  const toSign = [
    "GOOG4-RSA-SHA256",
    stamp,
    scope,
    createHash("sha256").update(canonical).digest("hex"),
  ].join("\n");
  const { signedBlob } = await postJson<{ signedBlob: string }>(
    `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${SIGNER}:signBlob`,
    { payload: Buffer.from(toSign).toString("base64") },
    token,
  );
  const signature = Buffer.from(signedBlob, "base64").toString("hex");
  return `https://${HOST}${path}?${query}&X-Goog-Signature=${signature}`;
}
