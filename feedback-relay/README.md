# Feedback relay

The in-game Feedback button posts to this small Cloudflare Worker. The Worker holds the
GitHub key and appends each message to `feedback.txt` in a separate PRIVATE repo
(e.g. `manic-girlie-rush-feedback`), so player messages are never public. The key never
ships inside the game. Only the date, game day, location and message text are stored:
no IP addresses or device info.

Until the Worker is set up, feedback is saved on the player's device and sent automatically
once `FEEDBACK_URL` (top of the feedback code in `src/game.html`) points at the Worker.

Setup (one time):
0. Create a private GitHub repo for feedback, e.g. `manic-girlie-rush-feedback`.
1. GitHub → Settings → Developer settings → Fine-grained tokens → Generate.
   Repository access: only the private feedback repo. Permissions: Contents = Read and write.
2. Cloudflare dashboard → Workers & Pages → Create → Worker. Paste `worker.js`, deploy.
3. Worker → Settings → Variables: add secret `GH_TOKEN` (the token) and text `GH_REPO`
   (`owner/manic-girlie-rush-feedback`).
4. Put the Worker URL in `FEEDBACK_URL` and rebuild.

Feedback commits say `[skip ci]`, so they don't trigger builds.
