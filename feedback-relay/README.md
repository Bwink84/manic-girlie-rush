# Feedback relay

The in-game Feedback button posts to this small Cloudflare Worker. The Worker holds the
GitHub key and appends each message to `feedback.txt` in this repo. The key never ships
inside the game.

Until the Worker is set up, feedback is saved on the player's device and sent automatically
once `FEEDBACK_URL` (top of the feedback code in `src/game.html`) points at the Worker.

Setup (one time):
1. GitHub → Settings → Developer settings → Fine-grained tokens → Generate.
   Repository access: only this repo. Permissions: Contents = Read and write.
2. Cloudflare dashboard → Workers & Pages → Create → Worker. Paste `worker.js`, deploy.
3. Worker → Settings → Variables: add secret `GH_TOKEN` (the token) and text `GH_REPO`
   (`owner/repo`).
4. Put the Worker URL in `FEEDBACK_URL` and rebuild.

Feedback commits say `[skip ci]`, so they don't trigger builds.
