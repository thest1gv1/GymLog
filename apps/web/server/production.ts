import { readFile } from "node:fs/promises";
import { serveStatic } from "hono/bun";
import { Hono } from "hono";
import { render } from "../src/entry-server.tsx";

const app = new Hono();

const template = await readFile(
  new URL("../client/index.html", import.meta.url),
  "utf-8",
);

app.use("/assets/*", serveStatic({ root: "./dist/client" }));
app.use("/favicon.svg", serveStatic({ root: "./dist/client" }));

app.get("*", (c) => {
  const url = new URL(c.req.url).pathname;
  const appHtml = render(url);
  const html = template.replace("<!--ssr-outlet-->", appHtml);

  return c.html(html);
});

export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch,
};
