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

  const accountId = String(req.body?.accountId || "").trim();
  if (!/^DOT[A-Za-z0-9]+$/.test(accountId)) {
    return res.status(400).json({ error: "Invalid Options account ID." });
  }

  try {
    const upstream = await fetch(
      "https://api.derivws.com/trading/v1/options/accounts/" + encodeURIComponent(accountId) + "/otp",
      {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + token,
          "Deriv-App-ID": appId,
          "Accept": "application/json"
        }
      }
    );
    const body = await upstream.json();
    return res.status(upstream.status).json(body);
  } catch (error) {
    return res.status(502).json({ error: "Could not request a secure Deriv connection." });
  }
}
