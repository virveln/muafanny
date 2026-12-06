import { PassThrough } from "node:stream";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import React, { StrictMode } from "react";
import { renderToPipeableStream } from "react-dom/server";
import { MantineProvider } from "@mantine/core";
import { DatesProvider } from "@mantine/dates";
import { Notifications } from "@mantine/notifications";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const outputDirectory = resolve(projectRoot, "dist");
const routeDefinitions = [
  ["/", "home"],
  ["/tjanster/", "services"],
  ["/portfolio/", "portfolio"],
  ["/om/", "about"],
  ["/kontakt/", "contact"],
  ["/tjanster-detaljer/", "serviceDetails"],
  ["/integritetspolicy/", "privacyPolicy"],
];
const h = React.createElement;

const vite = await createServer({
  root: projectRoot,
  configFile: resolve(projectRoot, "vite.config.ts"),
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const [{ AppRouteContent }, { seo }] = await Promise.all([
    vite.ssrLoadModule("/src/App.tsx"),
    vite.ssrLoadModule("/src/data/seo.ts"),
  ]);
  const template = await readFile(resolve(outputDirectory, "index.html"), "utf8");

  for (const [route, seoKey] of routeDefinitions) {
    const metadata = seo[seoKey];
    if (!metadata) throw new Error(`Missing SEO metadata for ${route}`);

    const markup = await renderRoute(route, AppRouteContent);
    let page = template.replace(
      '<div id="root"></div>',
      `<div id="root" data-prerendered="true">${markup}</div>`,
    );
    page = page.replace(
      /<!-- route-seo:start -->[\s\S]*?<!-- route-seo:end -->/,
      renderMetadata(metadata),
    );

    const outputPath = route === "/"
      ? resolve(outputDirectory, "index.html")
      : resolve(outputDirectory, route.slice(1), "index.html");
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, page);
    console.info(`Prerendered ${route}`);
  }
} finally {
  await vite.close();
}

function renderRoute(route, AppRouteContent) {
  return new Promise((resolveMarkup, reject) => {
    let markup = "";
    let renderError;
    let abortRender = () => {};
    const destination = new PassThrough();
    destination.setEncoding("utf8");
    destination.on("data", (chunk) => {
      markup += chunk;
    });
    destination.on("error", reject);
    destination.on("end", () => {
      clearTimeout(timeout);
      if (renderError) reject(renderError);
      else resolveMarkup(markup);
    });

    const timeout = setTimeout(() => {
      abortRender();
      reject(new Error(`Timed out prerendering ${route}`));
    }, 30000);

    const app = h(
      StrictMode,
      null,
      h(
        MantineProvider,
        null,
        h(
          DatesProvider,
          { settings: { locale: "sv", firstDayOfWeek: 1, weekendDays: [0, 6] } },
          h(
            MemoryRouter,
            { initialEntries: [route] },
            h(Notifications, { position: "top-right", zIndex: 1000 }),
            h(AppRouteContent),
          ),
        ),
      ),
    );

    const stream = renderToPipeableStream(app, {
      onAllReady: () => stream.pipe(destination),
      onShellError: (error) => {
        clearTimeout(timeout);
        reject(error);
      },
      onError: (error) => {
        renderError ??= error;
      },
    });
    abortRender = stream.abort;
  });
}

function renderMetadata(data) {
  const escape = (value) => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  const meta = (name, content) => `<meta name="${name}" content="${escape(content)}" />`;
  const property = (name, content) => `<meta property="${name}" content="${escape(content)}" />`;

  return [
    meta("description", data.description),
    meta("robots", data.robots ?? "index, follow"),
    property("og:type", data.ogType),
    property("og:title", data.ogTitle),
    property("og:description", data.ogDescription),
    property("og:image", data.ogImage),
    property("og:url", data.canonical),
    property("og:locale", "sv_SE"),
    `<link rel="canonical" href="${escape(data.canonical)}" />`,
    `<title>${escape(data.title)}</title>`,
  ].join("\n    ");
}