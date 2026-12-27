const APP_ORIGIN = "https://markrobertreda2008-glitch.github.io";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    if (origin && origin !== APP_ORIGIN + "/Life_champions2027") {
      return json({ error: "Origin not allowed" }, 403);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": APP_ORIGIN + "/Life_champions2027",
          "access-control-allow-methods": "GET, POST, OPTIONS",
          "access-control-allow-headers": "authorization, content-type",
          "vary": "Origin",
        },
      });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return json({ status: "ok", payments: "disabled" });
    }

    // Payment routes intentionally remain unavailable until authentication,
    // Paymob webhook verification, and server-side entitlement storage are tested.
    if (url.pathname === "/api/payments/create" ||
        url.pathname === "/api/paymob/webhook") {
      return json({ error: "Payment integration is not enabled." }, 503);
    }

    return json({ error: "Not found" }, 404);
  },
};
