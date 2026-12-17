const { Router } = require("express");
const { HttpError } = require("../utils/HttpError");
const { requireAdmin } = require("../middleware/requireAdmin");

function createCodefiedRouter(pool) {
  const router = Router();

  router.get("/", async (req, res) => {
    const { rows } = await pool.query(
      "SELECT 1 FROM codefied_registrations WHERE user_id = $1",
      [req.user.id],
    );
    const registered = rows.length > 0;
    if (!registered) return res.json({ registered: false, announcements: [] });
    const announcements = await pool.query(
      `SELECT a.id, a.title, a.body, a.link_url AS "linkUrl", a.created_at AS "createdAt", u.display_name AS "authorName"
         FROM codefied_announcements a JOIN users u ON u.id = a.created_by
        ORDER BY a.created_at DESC LIMIT 100`,
    );
    return res.json({ registered: true, announcements: announcements.rows });
  });

  router.post("/register", async (req, res) => {
    const handle = typeof req.body?.codeforcesHandle === "string" ? req.body.codeforcesHandle.trim() : "";
    if (!handle || !/^[A-Za-z0-9_.-]{3,24}$/.test(handle)) {
      throw new HttpError(400, "VALIDATION_ERROR", "Enter a valid Codeforces user ID.", { codeforcesHandle: "Enter a valid Codeforces user ID." });
    }
    const { rows } = await pool.query(
      `INSERT INTO codefied_registrations (user_id, codeforces_handle)
       SELECT id, $2 FROM users WHERE id = $1 AND profile_completed_at IS NOT NULL
       ON CONFLICT (user_id) DO NOTHING RETURNING user_id`,
      [req.user.id, handle],
    );
    if (!rows.length) {
      const existing = await pool.query("SELECT 1 FROM codefied_registrations WHERE user_id = $1", [req.user.id]);
      if (!existing.rows.length) throw new HttpError(409, "PROFILE_INCOMPLETE", "Complete your profile before registering.");
    }
    res.json({ registered: true });
  });

  router.post("/announcements", requireAdmin, async (req, res) => {
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
    const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
    const linkUrl = typeof req.body?.linkUrl === "string" ? req.body.linkUrl.trim() : "";
    if (!title || title.length > 120 || !body || body.length > 5000) {
      throw new HttpError(400, "VALIDATION_ERROR", "Add a title (up to 120 characters) and message (up to 5000 characters).");
    }
    if (linkUrl && (!/^https:\/\//i.test(linkUrl) || linkUrl.length > 2000)) {
      throw new HttpError(400, "VALIDATION_ERROR", "Links must start with https://.", { linkUrl: "Enter an https:// link." });
    }
    const { rows } = await pool.query(
      `INSERT INTO codefied_announcements (title, body, link_url, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, body, link_url AS "linkUrl", created_at AS "createdAt"`,
      [title, body, linkUrl || null, req.user.id],
    );
    res.status(201).json({ announcement: { ...rows[0], authorName: req.user.display_name } });
  });
  return router;
}

module.exports = { createCodefiedRouter };
