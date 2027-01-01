/*
 * The site's visual check captures its own layouts in Slash Day and Slash Night on desktop and phone.
 * UISlash captures its component stories upstream. Run after `bunx moon run site:build`.
 * The upload's server and token come from the environment, never from here (README, "Visual check").
 */

const PORT = 4332;
const BASE = `http://127.0.0.1:${PORT}`;

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 393, height: 852 };

export default {
  baseUrl: BASE,
  start: {
    command: `bun run astro preview --host 127.0.0.1 --port ${PORT} --ignore-lock`,
    readyUrl: `${BASE}/`,
  },
  routes: [
    "/",
    "/developers",
    "/how-it-works",
    "/taskslash", // The shared tool home template.
    "/omnislash", // The tool home with a comparison, text after the try-it blocks and no hero code.
    "/pixelslash",
    "/pixelslash/compare",
    "/pixelslash/docs",
    "/pixelslash/docs/getting-started", // The shared docs article template.
    "/pixelslash/how-it-works",
    "/pixelslash/pricing",
    "/pixelslash/self-host", // The prose layout shared with Security.
    "/uislash",
    "/uislash/button", // The site's component docs shell, including search and story embeds.
    "/uislash/docs-layout", // The component docs with a full-page example.
    "/uislash/app-shell", // The component docs with a Functions section.
    "/404", // Capture needs a 200; smoke verifies the actual 404 response.
  ],
  variants: [
    { name: "desktop-light", viewport: DESKTOP, theme: "light", browser: "chromium" },
    { name: "desktop-dark", viewport: DESKTOP, theme: "dark", browser: "chromium" },
    { name: "phone-light", viewport: PHONE, theme: "light", browser: "chromium" },
    { name: "phone-dark", viewport: PHONE, theme: "dark", browser: "chromium" },
  ],
  upload: { baseBranch: "main", project: "slashslash-site" },
};
