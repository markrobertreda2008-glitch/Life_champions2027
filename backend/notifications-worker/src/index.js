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

function clockInZone(now = new Date(), timeZone = "Africa/Cairo") {
  let parts;
  try {
    parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(now);
  } catch {
    return clockInZone(now, "Africa/Cairo");
  }
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return {
    date: values.year + "-" + values.month + "-" + values.day,
    hour: Number(values.hour),
    minute: Number(values.minute),
  };
}

function cairoClock(now = new Date()) {
  return clockInZone(now, "Africa/Cairo");
}

function readingDayNumber(date) {
  const current = Date.parse(date + "T00:00:00Z");
  const start = Date.parse("2027-01-01T00:00:00Z");
  const day = Math.floor((current - start) / 86400000) + 1;
  return day >= 1 && day <= 365 ? day : null;
}

async function fetchPrayerTimes(latitude, longitude, date, method, cache) {
  const key = [Number(latitude).toFixed(3), Number(longitude).toFixed(3), date, method].join("|");
  if (cache.has(key)) return cache.get(key);
  const formattedDate = date.split("-").reverse().join("-");
  const url = new URL("https://api.aladhan.com/v1/timings/" + formattedDate);
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("method", String(method || 5));
  let payload;
  const cacheKey = new Request(url.toString(), { method: "GET" });
  if (typeof caches !== "undefined" && caches.default) {
    const cached = await caches.default.match(cacheKey);
    if (cached) payload = await cached.json();
  }
  if (!payload) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Prayer times service unavailable (" + response.status + ")");
    const body = await response.text();
    payload = JSON.parse(body);
    if (typeof caches !== "undefined" && caches.default) {
      const cachedResponse = new Response(body, { headers: { "content-type": "application/json", "cache-control": "public, max-age=86400" } });
      await caches.default.put(cacheKey, cachedResponse);
    }
  }
  const timings = payload?.data?.timings;
  if (!timings) throw new Error("Prayer times response is invalid");
  const result = {
    Fajr: timings.Fajr,
    Dhuhr: timings.Dhuhr,
    Asr: timings.Asr,
    Maghrib: timings.Maghrib,
    Isha: timings.Isha,
  };
  cache.set(key, result);
  return result;
}

function timeToMinutes(value) {
  const match = String(value || "").match(/^(\d{1,2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

function isWithinMinuteWindow(current, target, windowMinutes = 5) {
  return target !== null && target !== undefined && current >= target && current < target + windowMinutes;
}

async function runScheduled(env, now = new Date()) {
  const accessToken = await getGoogleAccessToken(env);
  const pushDocuments = await listPushSubscriptions(accessToken);
  const prayerCache = new Map();
  const stateCache = new Map();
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

    const timeZone = typeof push.timezone === "string" && push.timezone ? push.timezone : "Africa/Cairo";
    const clock = clockInZone(now, timeZone);
    const minuteOfDay = clock.hour * 60 + clock.minute;
    const jobs = [];
    const isMorningTime = isWithinMinuteWindow(minuteOfDay, 9 * 60);
    const isDailyReminderTime = isWithinMinuteWindow(minuteOfDay, 23 * 60 + 55);
    const readingReminderMinute = timeToMinutes(push.readingReminderTime);
    const isReadingReminderTime = push.readingReminderEnabled === true && isWithinMinuteWindow(minuteOfDay, readingReminderMinute);

    if (isMorningTime && push.lastMorningDate !== clock.date) {
      jobs.push({
        field: "lastMorningDate",
        title: "صباح جديد في LIFE CHAMPIONSHIP ☀️",
        body: "ابدأ يومك بخطوة صغيرة. افتح التطبيق وحدد هدفك لليوم.",
        tag: "life-morning",
      });
    }

    let userState;
    const needsState = (isDailyReminderTime && push.lastMidnightDate !== clock.date)
      || (isReadingReminderTime && push.lastReadingReminderDate !== clock.date);
    if (needsState) {
      if (!stateCache.has(uid)) stateCache.set(uid, await readUserState(uid, accessToken));
      userState = stateCache.get(uid);
    }

    if (isDailyReminderTime && push.lastMidnightDate !== clock.date) {
      if (userState && !userState.records?.[clock.date]) {
        jobs.push({
          field: "lastMidnightDate",
          title: "تذكير تقييم اليوم 🌙",
          body: "لسه ما سجلتش تقييم النهارده. افتح التطبيق وسجّل يومك قبل ما يخلص.",
          tag: "life-daily-evaluation",
        });
      } else {
        await updatePushSchedule(uid, accessToken, "lastMidnightDate", clock.date);
      }
    }

    if (isReadingReminderTime && push.lastReadingReminderDate !== clock.date) {
      const day = readingDayNumber(clock.date);
      const readingDone = userState?.profile?.religion === 'muslim' ? userState?.quranReadingDone?.[day] : userState?.readingDone?.[day];
      if (userState && day && !readingDone) {
        jobs.push({
          field: "lastReadingReminderDate",
          title: "وقت القراءة اليومية 📖",
          body: "خصص دقائق لقراءة وردك اليومي في خطة القراءة.",
          tag: "life-reading-reminder",
        });
      } else {
        await updatePushSchedule(uid, accessToken, "lastReadingReminderDate", clock.date);
      }
    }

    if (push.prayerNotificationsEnabled === true && Number.isFinite(Number(push.latitude)) && Number.isFinite(Number(push.longitude))) {
      try {
        const timings = await fetchPrayerTimes(push.latitude, push.longitude, clock.date, push.prayerMethod || 5, prayerCache);
        const prayerLabels = {
          Fajr: ["صلاة الفجر", "حان وقت صلاة الفجر."],
          Dhuhr: ["صلاة الظهر", "حان وقت صلاة الظهر."],
          Asr: ["صلاة العصر", "حان وقت صلاة العصر."],
          Maghrib: ["صلاة المغرب", "حان وقت صلاة المغرب."],
          Isha: ["صلاة العشاء", "حان وقت صلاة العشاء."],
        };
        for (const prayer of Object.keys(prayerLabels)) {
          const field = "lastPrayer" + prayer + "Date";
          if (push[field] === clock.date || !isWithinMinuteWindow(minuteOfDay, timeToMinutes(timings[prayer]))) continue;
          jobs.push({
            field,
            title: "مواقيت الصلاة · " + prayerLabels[prayer][0] + " 🕌",
            body: prayerLabels[prayer][1],
            tag: "life-prayer-" + prayer.toLowerCase(),
          });
        }
      } catch (error) {
        console.warn("Prayer time lookup failed for one subscription:", error?.message || "unknown error");
      }
    }

    for (const job of jobs) {
      const result = await sendPush(push.token, job.title, job.body, job.tag, accessToken);
      if (result.expired) {
        const url = new URL(FIRESTORE_ROOT + "/users/" + uid + "/appData/push");
        url.searchParams.set("updateMask.fieldPaths", "enabled");
        await fetch(url, {
          method: "PATCH",
          headers: { authorization: "Bearer " + accessToken, "content-type": "application/json" },
          body: JSON.stringify({ fields: { enabled: { booleanValue: false } } }),
        });
        break;
      }
      await updatePushSchedule(uid, accessToken, job.field, clock.date);
      sent++;
    }
  }
  return { checked, sent };
}

export default {
  async fetch(request, env = {}) {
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
      return json({ status: "ok", notifications: env.FIREBASE_SERVICE_ACCOUNT_JSON ? "configured" : "not_configured", timezone: "Africa/Cairo" });
    }
    return json({ error: "Not found" }, 404);
  },
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(runScheduled(env).catch(error => {
      console.error("Scheduled notification run failed:", error?.message || "unknown error");
    }));
  },
};

export { cairoClock, clockInZone, readingDayNumber, runScheduled };
