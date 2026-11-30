// Live status for the homepage readout: which commit is serving, from where.
// Reads Vercel's system environment variables; nothing secret is exposed.

module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", "*");
  const sha = process.env.VERCEL_GIT_COMMIT_SHA || "";
  res.status(200).json({
    ok: true,
    build: sha ? sha.slice(0, 7) : null,
    branch: process.env.VERCEL_GIT_COMMIT_REF || null,
    env: process.env.VERCEL_ENV || "local",
    region: process.env.VERCEL_REGION || null,
    served_at: new Date().toISOString(),
  });
};
