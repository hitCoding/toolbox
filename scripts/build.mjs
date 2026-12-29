import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pages } from "./content.mjs";

const out = resolve("_site");
const origin = "https://tool.dotskill.site";
const version = "20261209-seo";
const languages = ["zh-CN", "en"];
const pathFor = (slug, lang) => `/${lang === "en" ? "en/" : ""}${slug}/`;
const escape = value => value.replace(/[&<>"]/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"
})[char]);
const scripts = await Promise.all(["serial.html", "codec.html"].map(file => readFile(file, "utf8")));
const [serial, codec] = scripts;
const standaloneTools = new Map(await Promise.all(["serial-plotter", "modbus-rtu-parser"].map(async name =>
  [name, await readFile(`scripts/${name}.html`, "utf8")]
)));

const tutorials = pages.filter(page => page.kind === "tutorial");
const tutorialIndex = {
  slug: "tutorials",
  title: ["教程", "Tutorials"],
  description: [
    "电子物料管理、开源项目、串口调试与嵌入式开发的实用教程。",
    "Practical guides to electronic parts management, open-source projects, serial debugging, and embedded development."
  ]
};

function tutorialList(lang, index) {
  const items = tutorials.map(tutorial => `
        <li>
          <article class="tutorial-card${tutorial.cover ? " tutorial-card-with-cover" : ""}">
            ${tutorial.cover ? `<img class="tutorial-cover" src="${tutorial.cover.src}" width="${tutorial.cover.width}" height="${tutorial.cover.height}" alt="" decoding="async">` : ""}
            <div class="tutorial-card-body">
              <h2><a href="${pathFor(tutorial.slug, lang)}">${escape(tutorial.title[index])}</a></h2>
              <p>${escape(tutorial.description[index])}</p>
              <span class="tutorial-read" aria-hidden="true">${index ? "Read guide" : "阅读教程"} <span>→</span></span>
            </div>
          </article>
        </li>`).join("");
  return `<ul class="tutorial-list">${items}
      </ul>`;
}

function renderGuide(html, index) {
  const headings = [];
  const body = html.replace(/<h2>([^<]+)<\/h2>/g, (_, label) => {
    const id = `section-${headings.length + 1}`;
    headings.push({ id, label });
    return `<h2 id="${id}">${label}</h2>`;
  });
  return `<div class="guide-layout">
        <nav class="guide-contents" aria-labelledby="guide-contents-title">
          <h2 id="guide-contents-title">${index ? "On this page" : "本文目录"}</h2>
          <ol>${headings.map(({ id, label }) => `<li><a href="#${id}">${label}</a></li>`).join("")}</ol>
        </nav>
        <article class="search-content guide-content">${body}</article>
      </div>`;
}

function localize(html, lang) {
  if (lang !== "en") return html;
  // The source templates annotate leaf text and individual attributes.
  return html
    .replace(/<([\w-]+)([^<>]*?) data-en="([^"]*)"([^<>]*)>[^<]*<\/\1>/g, "<$1$2$4>$3</$1>")
    .replace(/\b(aria-label|placeholder|title)="[^"]*" data-en-\1="([^"]*)"/g, '$1="$2"');
}

function toolMarkup(page, lang) {
  if (standaloneTools.has(page.tool)) return localize(standaloneTools.get(page.tool), lang);
  if (page.tool === "serial") {
    const body = serial.match(/<body[^>]*>([\s\S]*)<\/body>/)[1];
    return localize(body
      .replace(/<a class="serial-brand"[\s\S]*?<\/a>/, "")
      .replace(/<span class="header-divider"><\/span>\s*<h1[\s\S]*?<\/h1>/, "")
      .replace(/<button type="button" class="language-switch"[\s\S]*?<\/button>/, "")
      .replace("<main class=", `<section aria-label="${lang === "en" ? "Serial terminal" : "串口终端"}" class=`)
      .replace("</main>", "</section>"), lang);
  }
  if (!page.tool) return "";
  const pane = [...codec.matchAll(/<section class="tool-pane[^"]*" id="([\w]+)Pane">[\s\S]*?<\/section>/g)]
    .find(match => match[1] === page.tool);
  if (!pane) throw new Error(`Missing tool markup for ${page.slug}`);
  const section = pane[0].replace(/class="tool-pane[^"]*"/, 'class="tool-pane active"');
  return `<div class="search-tool">${localize(section, lang)}</div><div class="toast" id="codecToast" role="status" aria-live="polite"></div>`;
}

function pageMarkup(page, lang, index) {
  const otherLang = languages[1 - index];
  const title = page.title[index];
  const description = page.description[index];
  const url = origin + pathFor(page.slug, lang);
  const alternate = pathFor(page.slug, otherLang);
  const standalone = standaloneTools.has(page.tool);
  const toolVersion = page.tool === "serial" ? 5 : 2;
  const tool = standalone || page.tool === "serial" ? page.tool : page.tool ? "codec" : "";
  const related = (page.related || []).map(slug => {
    const item = pages.find(entry => entry.slug === slug);
    return `<li><a href="${pathFor(slug, lang)}">${escape(item.title[index])}</a></li>`;
  }).join(" ");
  const article = page.tool ? "section" : "article";
  const isGuide = page.kind === "tutorial";
  const isTutorialIndex = page === tutorialIndex;
  const isReadingPage = isGuide || isTutorialIndex;
  const content = isTutorialIndex ? tutorialList(lang, index)
    : isGuide ? renderGuide(page.html[index], index)
    : `<${article} class="search-content">${page.html[index]}</${article}>`;
  return `<!doctype html>
<html lang="${lang}" data-page-language="${lang}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escape(title)} · Toolbox</title>
    <meta name="description" content="${escape(description)}">
    <link rel="canonical" href="${url}">
    <link rel="alternate" hreflang="zh-CN" href="${origin + pathFor(page.slug, "zh-CN")}">
    <link rel="alternate" hreflang="en" href="${origin + pathFor(page.slug, "en")}">
    <link rel="alternate" hreflang="x-default" href="${origin + pathFor(page.slug, "zh-CN")}">
    <meta property="og:title" content="${escape(title)}">
    <meta property="og:description" content="${escape(description)}">
    <meta property="og:type" content="${isGuide ? "article" : "website"}">
    <meta property="og:url" content="${url}">
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="/styles.css?v=20261209-2">
    ${tool ? `<link rel="stylesheet" href="/${standalone ? "instrument" : tool}.css?v=${toolVersion}">` : ""}
    <link rel="stylesheet" href="/search-pages.css?v=20261212-reading">
    ${tool && !standalone ? '<script src="https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js" defer></script>' : ""}
    <script src="/i18n.js?v=${version}" defer></script>
    ${tool ? `<script src="/${tool}.js?v=${toolVersion}" ${tool === "serial" ? "defer" : 'type="module"'}></script>` : ""}
  </head>
  <body class="search-page${tool === "serial" ? " serial-landing" : ""}${isReadingPage ? " reading-page" : ""}">
    <header class="search-header">
      <nav class="search-nav" aria-label="${index ? "Site navigation" : "站点导航"}">
        <a class="search-brand" href="/">Toolbox</a>
        <a href="${pathFor("tutorials", lang)}"${isTutorialIndex ? ' aria-current="page"' : ""}>${tutorialIndex.title[index]}</a>
      </nav>
      <a class="language-switch" data-language-switch href="${alternate}" hreflang="${otherLang}" aria-label="${index ? "Switch to Chinese" : "切换到英文"}">
        <span class="language-globe" aria-hidden="true"></span>
        <span class="language-options" aria-hidden="true"><span data-language="zh-CN" lang="zh-CN">中文</span><span data-language="en" lang="en">EN</span></span>
      </a>
    </header>
    <main class="search-main${isReadingPage ? " reading-main" : ""}">
      <div class="search-intro">
        ${isGuide ? `<a class="guide-back" href="${pathFor("tutorials", lang)}">← ${index ? "All tutorials" : "全部教程"}</a>` : ""}
        <h1>${escape(title)}</h1><p>${escape(description)}</p>
        ${tool === "serial" ? `<p><a href="/serial.html">${index ? "Open full-screen console" : "打开全屏串口工具"}</a></p>` : ""}
      </div>
      ${toolMarkup(page, lang)}
      ${content}
      ${isGuide ? '<!-- AdSense manual placement: below the guide text and away from tool controls. -->' : ""}
      ${related ? `<nav class="search-related" aria-label="${index ? "Related pages" : "相关页面"}"><h2>${index ? "Related pages" : "相关页面"}</h2><ul>${related}</ul></nav>` : ""}
    </main>
    <footer class="search-footer"><a href="/">Toolbox</a> · <a href="${pathFor("privacy", lang)}">${index ? "Privacy" : "隐私说明"}</a></footer>
  </body>
</html>
`;
}

await mkdir(out, { recursive: true });
const files = await readdir(".", { withFileTypes: true });
for (const file of files) {
  if (file.name === "assets" || (file.isFile() && /\.(html|css|js|txt)$/.test(file.name))) {
    await cp(file.name, resolve(out, file.name), { recursive: true });
  }
}

const canonicalUrls = ["/", "/tools.html", "/codec.html"];
for (const page of [...pages, tutorialIndex]) {
  for (const [index, lang] of languages.entries()) {
    const path = pathFor(page.slug, lang);
    const folder = resolve(out, `.${path}`);
    await mkdir(folder, { recursive: true });
    await writeFile(resolve(folder, "index.html"), pageMarkup(page, lang, index));
    canonicalUrls.push(path);
  }
}
const entries = canonicalUrls.map(path => `  <url><loc>${origin + path}</loc></url>`).join("\n");
await writeFile(resolve(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`);
await writeFile(resolve(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
console.log(`Generated ${canonicalUrls.length} sitemap URLs in _site.`);
