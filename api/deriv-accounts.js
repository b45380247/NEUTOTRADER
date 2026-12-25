export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = String(req.body?.token || "").trim();
  const appId = String(req.body?.appId || process.env.DERIV_APP_ID || process.env.VITE_DERIV_APP_ID || "").trim();
  if (!token || token.length > 4096) {
    return res.status(400).json({ error: "Paste a valid Deriv API token in NEUTOTRADER first." });
  }
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(appId)) {
    return res.status(400).json({ error: "Enter your Deriv App ID in the NEUTOTRADER authorization form." });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const upstream = await fetch("https://api.derivws.com/trading/v1/options/accounts", {
      method: "GET",
      headers: {
        "Authorization": "Bearer " + token,
        "Deriv-App-ID": appId,
        "Accept": "application/json"
      },
      signal: controller.signal
    });
    const raw = await upstream.text();
    let body;
    try { body = raw ? JSON.parse(raw) : {}; }
    catch (_) {
      return res.status(502).json({
        error: "Deriv responded, but its reply was not valid JSON.",
        derivStatus: upstream.status,
        responseType: upstream.headers.get("content-type") || "unknown"
      });
    }
    return res.status(upstream.status).json(body);
  } catch (error) {
    const timedOut = error?.name === "AbortError";
    return res.status(502).json({
      error: timedOut
        ? "Deriv account service timed out after 12 seconds."
        : "NEUTOTRADER could not open a connection to Deriv account service.",
      diagnostic: timedOut ? "UPSTREAM_TIMEOUT" : (error?.cause?.code || error?.code || error?.name || "NETWORK_ERROR")
    });
  } finally {
    clearTimeout(timeout);
  }
}
