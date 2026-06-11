import { Hono } from "hono";
import { serveStatic } from "@hono/node-server/serve-static";
import { createRequestHandler } from "@react-router/cloudflare";

const app = new Hono();

// Serve static assets in local dev
app.use("/assets/*", serveStatic({ root: "./build/client" }));
app.use("/favicon.ico", serveStatic({ root: "./build/client" }));

// All other requests go to React Router
app.all("*", async (c) => {
  const handler = createRequestHandler(
    // @ts-expect-error - virtual module resolved at build time
    () => import("virtual:react-router/server-build"),
    import.meta.env?.MODE ?? "production"
  );
  return handler(c.req.raw, {
    cloudflare: { env: c.env },
  });
});

export default app;