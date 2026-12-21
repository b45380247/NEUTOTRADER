export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.DERIV_PAT;
  const appId = process.env.DERIV_APP_ID || process.env.VITE_DERIV_APP_ID;
  if (!token || !appId) {
    return res.status(503).json({
      error: "Deriv connection is not configured. Add DERIV_PAT and DERIV_APP_ID in Vercel Environment Variables."
    });
  }

  try {
    const upstream = await fetch("https://api.derivws.com/trading/v1/options/accounts", {
      method: "GET",
      headers: {
        "Authorization": "Bearer " + token,
        "Deriv-App-ID": appId,
        "Accept": "application/json"
      }
    });
    const body = await upstream.json();
    return res.status(upstream.status).json(body);
  } catch (error) {
    return res.status(502).json({ error: "Could not reach Deriv account service." });
  }
}
