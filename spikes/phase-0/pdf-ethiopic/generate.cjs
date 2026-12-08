/* Phase 0 PDF/Ethiopic spike.
 * Renders local HTML with local Noto Sans Ethiopic through Chromium.
 * No external network, no remote fonts, no customer data.
 *
 * Run:
 *   NODE_PATH=/home/paradox/.local/share/mise/installs/npm-playwright/latest/node_modules \
 *   node generate.cjs
 */

const { chromium } = require("playwright");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const OUT = path.join(ROOT, "out");
const FONT_DIR = "/usr/share/fonts/noto";
const CHROMIUM = "/usr/bin/chromium";

fs.mkdirSync(OUT, { recursive: true });

const routes = {
  "/report-32cam.html": {
    file: path.join(ROOT, "report-32cam.html"),
    type: "text/html; charset=utf-8",
  },
  "/sample-4page.html": {
    file: path.join(ROOT, "sample-4page.html"),
    type: "text/html; charset=utf-8",
  },
  "/report.css": {
    file: path.join(ROOT, "report.css"),
    type: "text/css; charset=utf-8",
  },
  "/fonts/NotoSansEthiopic-Regular.ttf": {
    file: path.join(FONT_DIR, "NotoSansEthiopic-Regular.ttf"),
    type: "font/ttf",
  },
  "/fonts/NotoSansEthiopic-Bold.ttf": {
    file: path.join(FONT_DIR, "NotoSansEthiopic-Bold.ttf"),
    type: "font/ttf",
  },
};

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  const route = routes[url];
  if (!route) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("not found");
    return;
  }
  res.writeHead(200, {
    "Content-Type": route.type,
    "Cache-Control": "no-store",
  });
  fs.createReadStream(route.file).pipe(res);
});

const headerTemplate = `
<div style="width:100%;padding:0 16mm;font-family:'Noto Sans Ethiopic','Noto Sans',Arial,sans-serif;font-size:8px;color:#525252;display:flex;justify-content:space-between;">
  <span>Job CCT-1042 · Handover / የማስረከቢያ ሪፖርት</span>
  <span>Template sp-0.1 · Sample</span>
</div>`;

const footerTemplate = `
<div style="width:100%;padding:0 16mm;font-family:'Noto Sans Ethiopic','Noto Sans',Arial,sans-serif;font-size:8px;color:#525252;display:flex;justify-content:space-between;">
  <span>Sample — not a real job · ናሙና — እውነተኛ ሥራ አይደለም</span>
  <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span> · ገጽ <span class="pageNumber"></span> ከ <span class="totalPages"></span></span>
</div>`;

function audit(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const overflow = [];
    for (const el of document.querySelectorAll("body *")) {
      if (el.scrollWidth > el.clientWidth + 2) {
        overflow.push({
          tag: el.tagName,
          cls: typeof el.className === "string" ? el.className : "",
          text: (el.textContent || "").trim().slice(0, 48),
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
        });
      }
    }
    return {
      docScrollWidth: doc.scrollWidth,
      docClientWidth: doc.clientWidth,
      overflow: overflow.slice(0, 25),
      ethiopicFonts: [...document.fonts]
        .filter((f) => f.family.includes("Ethiopic"))
        .map((f) => ({ family: f.family, weight: f.weight, status: f.status })),
    };
  });
}

async function render(browser, base, htmlPath, outName, options = {}) {
  const page = await browser.newPage({
    viewport: { width: 673, height: 1000 },
  });
  await page.emulateMedia({ media: "print" });
  await page.goto(base + htmlPath, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  if (options.scale200) {
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await page.evaluate(() => {
      document.body.classList.add("scale-200");
      for (const table of document.querySelectorAll("table")) {
        const headers = [...table.querySelectorAll("thead th")].map((th) =>
          th.textContent.trim(),
        );
        table.classList.add("stack-200");
        for (const row of table.querySelectorAll("tbody tr")) {
          [...row.children].forEach((cell, index) => {
            if (cell.tagName === "TD" && cell.colSpan === 1 && headers[index]) {
              cell.setAttribute("data-label", headers[index]);
            }
          });
        }
      }
    });
    await page.evaluate(() => document.fonts.ready);
  }

  const auditResult = await audit(page);

  const started = Date.now();
  await page.pdf({
    path: path.join(OUT, outName),
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate,
    footerTemplate,
    tagged: true,
    outline: true,
    margin: { top: "24mm", bottom: "20mm", left: "16mm", right: "16mm" },
    preferCSSPageSize: false,
  });
  const ms = Date.now() - started;
  await page.close();
  return { outName, ms, audit: auditResult };
}

async function main() {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  const browser = await chromium.launch({
    executablePath: CHROMIUM,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  const results = [];
  results.push(await render(browser, base, "/report-32cam.html", "handover-32cam.pdf"));
  results.push(await render(browser, base, "/report-32cam.html", "handover-32cam-run2.pdf"));
  results.push(
    await render(browser, base, "/report-32cam.html", "handover-32cam-200.pdf", {
      scale200: true,
    }),
  );
  results.push(await render(browser, base, "/sample-4page.html", "sample-4page.pdf"));

  for (let i = 1; i <= 5; i += 1) {
    results.push(
      await render(browser, base, "/report-32cam.html", `timing-run${i}.pdf`),
    );
  }

  await browser.close();
  server.close();

  fs.writeFileSync(
    path.join(OUT, "results.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2),
  );

  for (const result of results) {
    console.log(
      `${result.outName}: ${result.ms} ms, overflow=${result.audit.overflow.length}, ` +
        `doc=${result.audit.docScrollWidth}/${result.audit.docClientWidth}, ` +
        `ethiopic=${result.audit.ethiopicFonts.map((f) => `${f.weight}:${f.status}`).join(",")}`,
    );
  }
}

main().catch((error) => {
  server.close();
  console.error(error);
  process.exit(1);
});
