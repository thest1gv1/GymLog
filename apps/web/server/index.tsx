import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Hono } from "hono";
import type { ViteDevServer } from "vite";

interface Bindings {
  vite: ViteDevServer;
}

type EntryServer = typeof import("../src/entry-server.tsx");

const templatePath = fileURLToPath(new URL("../index.html", import.meta.url));

const app = new Hono<{ Bindings: Bindings }>();

app.get("*", async (c) => {
  const url = new URL(c.req.url).pathname;

  const template = await readFile(templatePath, "utf-8");

  const transformedTemplate = await c.env.vite.transformIndexHtml(
    url,
    template,
  );

  const entryServer = (await c.env.vite.ssrLoadModule(
    "/src/entry-server.tsx",
  )) as EntryServer;

  const appHtml = entryServer.render(url);

  const html = transformedTemplate.replace("<!--ssr-outlet-->", appHtml);

  return c.html(html);
});

export default app;
