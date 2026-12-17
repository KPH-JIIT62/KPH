// Builds the Express app. Everything it needs is passed IN (env, pool, verifyToken) instead of
// being imported, so tests can plug in a fake token verifier and a test database.
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const { authenticate } = require("./middleware/authenticate");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const { createUserService } = require("./services/userService");
const { createUsersController } = require("./controllers/usersController");
const { createUsersRouter } = require("./routes/users");
const { createContestService } = require("./services/contestService");
const { createContestsController } = require("./controllers/contestsController");
const { createContestsRouter } = require("./routes/contests");
const { createSessionService } = require("./services/sessionService");
const { createSessionsController } = require("./controllers/sessionsController");
const { createSessionsRouter } = require("./routes/sessions");
const { createAdminService } = require("./services/adminService");
const { createAdminController } = require("./controllers/adminController");
const { createAdminRouter } = require("./routes/admin");
const { createFeedbackService } = require("./services/feedbackService");
const { createFeedbackController } = require("./controllers/feedbackController");
const { createFeedbackRouter } = require("./routes/feedback");
const { requireAdmin } = require("./middleware/requireAdmin");
const { createCodefiedRouter } = require("./routes/codefied");

// `now` is only for tests: they pass a fixed clock to check the July 20 academic-year rollover.
function createApp({ env, pool, verifyToken, now }) {
  const userService = createUserService(pool, { now });
  const app = express();

  app.use(helmet()); // sensible security headers
  app.use(
    cors({
      // CORS tells the BROWSER which websites may call this API. Other origins get no CORS headers and are blocked.
      origin: (origin, callback) => callback(null, !origin || env.corsOrigins.includes(origin)),
      methods: ["GET", "PUT", "POST", "PATCH", "DELETE"],
      allowedHeaders: ["Authorization", "Content-Type"],
      maxAge: 600,
    }),
  );
  app.use(express.json({ limit: "50mb" })); // turns JSON bodies into req.body; supports leaderboard and gallery uploads
  app.use("/images/events", express.static(path.resolve(__dirname, "../../public/images/events")));

  app.get("/api/health", (req, res) => res.json({ ok: true, service: "kph-api", version: "1.0.2", relay: "GMAIL_APPS_SCRIPT" })); // public

  const adminService = createAdminService(pool, { now });

  // Public Team Showcase API (loads Meet the Team data dynamically)
  app.get("/api/team", async (req, res, next) => {
    try {
      const year = typeof req.query.year === "string" ? req.query.year.trim() : null;
      res.json(await adminService.getTeamShowcase({ academicYear: year }));
    } catch (err) {
      next(err);
    }
  });

  const requireLogin = authenticate({ verifyToken, userService, allowedEmailDomain: env.allowedEmailDomain });
  app.use("/api/codefied", requireLogin, createCodefiedRouter(pool));
  app.use("/api/users", requireLogin, createUsersRouter(createUsersController(userService)));
  const contestService = createContestService(pool, userService, { now });
  app.get("/api/public/contests", async (req, res, next) => {
    try { res.json({ contests: await contestService.listPublic() }); } catch (err) { next(err); }
  });
  app.use("/api/contests", requireLogin, createContestsRouter(createContestsController(contestService, userService)));

  const sessionService = createSessionService(pool, userService, { now });
  app.get("/api/public/sessions", async (req, res, next) => {
    try { res.json({ sessions: await sessionService.listPublic() }); } catch (err) { next(err); }
  });
  app.use("/api/sessions", requireLogin, createSessionsRouter(createSessionsController(sessionService)));

  const feedbackService = createFeedbackService(pool, { now });
  app.use("/api/feedback", requireLogin, createFeedbackRouter(createFeedbackController(feedbackService)));

  app.use("/api/admin", requireLogin, requireAdmin, createAdminRouter(createAdminController(adminService)));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
