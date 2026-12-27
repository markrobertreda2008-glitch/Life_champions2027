const APP_ORIGIN = "https://markrobertreda2008-glitch.github.io";
const APP_URL = APP_ORIGIN + "/Life_champions2027/";
const PROJECT_ID = "life-chmapions-2027";
const FIRESTORE_ROOT = "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID + "/databases/(default)/documents";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const FCM_URL = "https://fcm.googleapis.com/v1/projects/" + PROJECT_ID + "/messages:send";
const SCOPES = "https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "access-control-allow-origin": APP_ORIGIN,
      "vary": "Origin",
    },
  });
}

function b64url(input) {
  const bytes = input instanceof Uint8Array ? input : new TextEncoder().encode(input);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function pemToBytes(pem) {
  const body = pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, "");
  const binary = atob(body);
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}

async function getGoogleAccessToken(env) {
  if (!env.FIREBASE_SERVICE_ACCOUNT_JSON) throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON secret");
  const account = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON);
  if (!account.client_email || !account.private_key) throw new Error("Service account JSON is missing required fields");
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({
    iss: account.client_email,
    scope: SCOPES,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  }));
  const unsigned = header + "." + claim;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToBytes(account.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned)));
  const assertion = unsigned + "." + b64url(signature);
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  const data = await response.json();
  if (!response.ok || !data.access_token) throw new Error("Google OAuth failed (" + response.status + ")");
  return data.access_token;
}

function valueOf(field) {
  if (!field) return undefined;
  if ("stringValue" in field) return field.stringValue;
  if ("booleanValue" in field) return field.booleanValue;
  if ("integerValue" in field) return Number(field.integerValue);
  if ("timestampValue" in field) return field.timestampValue;
  if ("mapValue" in field) return Object.fromEntries(Object.entries(field.mapValue.fields || {}).map(([k, v]) => [k, valueOf(v)]));
  if ("arrayValue" in field) return (field.arrayValue.values || []).map(valueOf);
  return undefined;
}

function fieldsOf(document) {
  return Object.fromEntries(Object.entries(document?.fields || {}).map(([key, value]) => [key, valueOf(value)]));
}

async function firestoreRequest(path, accessToken) {
  const response = await fetch(FIRESTORE_ROOT + "/" + path, {
    headers: { authorization: "Bearer " + accessToken },
  });
  if (response.status === 404) return null;
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Firestore request failed (" + response.status + ")");
  return body;
}

async function listPushSubscriptions(accessToken) {
  const response = await fetch(FIRESTORE_ROOT + ":runQuery", {
    method: "POST",
    headers: {
      authorization: "Bearer " + accessToken,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "appData", allDescendants: true }],
        where: {
          fieldFilter: {
            field: { fieldPath: "enabled" },
            op: "EQUAL",
            value: { booleanValue: true },
          },
        },
      },
    }),
  });
  if (!response.ok) throw new Error("Could not query push subscriptions (" + response.status + ")");
  const rows = await response.json();
  return rows.map(row => row.document).filter(Boolean);
}

async function readUserState(uid, accessToken) {
  const metaDoc = await firestoreRequest("users/" + uid + "/appData/meta", accessToken);
  if (!metaDoc) return null;
  const meta = fieldsOf(metaDoc);
  if (!meta.rev || !Number.isInteger(Number(meta.n)) || Number(meta.n) < 1 || Number(meta.n) > 20) return null;
  const chunks = await Promise.all(Array.from({ length: Number(meta.n) }, (_, index) =>
    firestoreRequest("users/" + uid + "/appData/" + encodeURIComponent(meta.rev + "_" + index), accessToken)
  ));
  if (chunks.some(chunk => !chunk)) return null;
  const raw = chunks.map(chunk => fieldsOf(chunk).s || "").join("");
  try { return JSON.parse(raw); } catch { return null; }
}

async function updatePushSchedule(uid, accessToken, field, date) {
  const url = new URL(FIRESTORE_ROOT + "/users/" + uid + "/appData/push");
  url.searchParams.set("updateMask.fieldPaths", field);
  const response = await fetch(url, {
    method: "PATCH",
    headers: { authorization: "Bearer " + accessToken, "content-type": "application/json" },
    body: JSON.stringify({ fields: { [field]: { stringValue: date } } }),
  });
  if (!response.ok) throw new Error("Could not update notification schedule (" + response.status + ")");
}

async function sendPush(token, title, body, tag, accessToken) {
  const response = await fetch(FCM_URL, {
    method: "POST",
    headers: { authorization: "Bearer " + accessToken, "content-type": "application/json" },
    body: JSON.stringify({
      message: {
        token,
        data: { title, body, tag, url: APP_URL },
        webpush: { headers: { TTL: "3600" } },
      },
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = JSON.stringify(result);
    if (response.status === 404 || detail.includes("UNREGISTERED")) {
      return { sent: false, expired: true };
    }
    throw new Error("FCM send failed (" + response.status + ")");
  }
  return { sent: true, expired: false };
}

function cairoClock(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return {
    date: values.year + "-" + values.month + "-" + values.day,
    hour: Number(values.hour),
    minute: Number(values.minute),
  };
}

async function runScheduled(env, now = new Date()) {
  const clock = cairoClock(now);
  const isMorning = clock.hour === 9 && clock.minute === 0;
  const isDailyReminder = clock.hour === 23 && clock.minute === 55;
  if (!isMorning && !isDailyReminder) return { checked: 0, sent: 0 };

  const accessToken = await getGoogleAccessToken(env);
  const pushDocuments = await listPushSubscriptions(accessToken);
  let checked = 0;
  let sent = 0;

  for (const pushDocument of pushDocuments) {
    const pathParts = (pushDocument.name || "").split("/");
    const usersIndex = pathParts.indexOf("users");
    const uid = usersIndex >= 0 ? pathParts[usersIndex + 1] : "";
    if (!uid || pathParts[pathParts.length - 1] !== "push") continue;
    const push = fieldsOf(pushDocument);
    if (push.enabled !== true || typeof push.token !== "string" || !push.token) continue;
    checked++;

    const alreadySent = isMorning ? push.lastMorningDate === clock.date : push.lastMidnightDate === clock.date;
    if (alreadySent) continue;

    if (isDailyReminder) {
      const state = await readUserState(uid, accessToken);
      if (state?.records?.[clock.date]) {
        await updatePushSchedule(uid, accessToken, "lastMidnightDate", clock.date);
        continue;
      }
    }

    const message = isMorning
      ? ["صباح جديد في LIFE CHAMPIONSHIP ☀️", "ابدأ يومك بخطوة صغيرة. افتح التطبيق وحدد هدفك لليوم."]
      : ["تذكير تقييم اليوم 🌙", "لسه ما سجلتش تقييم النهارده. افتح التطبيق وسجّل يومك قبل ما يخلص."];
    const result = await sendPush(push.token, message[0], message[1], isMorning ? "life-morning" : "life-daily-evaluation", accessToken);

    if (result.expired) {
      const url = new URL(FIRESTORE_ROOT + "/users/" + uid + "/appData/push");
      url.searchParams.set("updateMask.fieldPaths", "enabled");
      await fetch(url, {
        method: "PATCH",
        headers: { authorization: "Bearer " + accessToken, "content-type": "application/json" },
        body: JSON.stringify({ fields: { enabled: { booleanValue: false } } }),
      });
      continue;
    }
    await updatePushSchedule(uid, accessToken, isMorning ? "lastMorningDate" : "lastMidnightDate", clock.date);
    sent++;
  }
  return { checked, sent };
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    if (origin && origin !== APP_ORIGIN) return json({ error: "Origin not allowed" }, 403);
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": APP_ORIGIN,
          "access-control-allow-methods": "GET, OPTIONS",
          "access-control-allow-headers": "content-type",
          "vary": "Origin",
        },
      });
    }
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ status: "ok", notifications: "scheduled", timezone: "Africa/Cairo" });
    }
    return json({ error: "Not found" }, 404);
  },
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(runScheduled(env).catch(error => {
      console.error("Scheduled notification run failed:", error?.message || "unknown error");
    }));
  },
};

export { cairoClock, runScheduled };
