export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const appId = String(process.env.DERIV_APP_ID || process.env.VITE_DERIV_APP_ID || "").trim();
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(appId)) {
    return res.status(503).json({ error: "Deriv App ID is not configured in Vercel Production." });
  }
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({ appId });
}
