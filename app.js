const { t } = toolboxLocale;
const categoryNames = {
  all: ["全部工具", "All tools"], favorite: ["我的收藏", "Favorites"], recent: ["最近访问", "Recently used"],
  ai: ["AI 助手", "AI Assistants"], skills: ["AI Skills", "AI Skills"], developer: ["开发工具", "Developer Tools"],
  design: ["设计创作", "Design"], office: ["办公协作", "Productivity"], utility: ["实用工具", "Utilities"]
};
const categoryStyles = {
  ai: ["sparkles", "#6f4fb3", "#f0ebfa"], developer: ["terminal-square", "#176b5b", "#e5f3ef"],
  skills: ["blocks", "#8b5a14", "#fff2d6"],
  design: ["pen-tool", "#b14d5a", "#fae9eb"], office: ["briefcase-business", "#3868a6", "#e8f0fa"],
  utility: ["wrench", "#a5651f", "#f8eee2"]
};

const defaultTools = [
  { id: "serial-plotter", name: "串口波形绘图", nameEn: "Serial Plotter", url: "serial-plotter/", urlEn: "en/serial-plotter/", description: "实时绘制串口数值并导出 CSV，也可运行演示", descriptionEn: "Plot live serial data, try a demo, and export CSV.", category: "developer", internal: true },
  { id: "modbus-rtu-parser", name: "Modbus RTU 报文解析", nameEn: "Modbus RTU Frame Parser", url: "modbus-rtu-parser/", urlEn: "en/modbus-rtu-parser/", description: "解析 03/04 请求、应答与异常帧，并核对 CRC", descriptionEn: "Decode 03/04 requests, responses, and exceptions, and check CRC.", category: "developer", internal: true },
  { id: "json-formatter", name: "JSON 格式化", nameEn: "JSON Formatter", url: "tools.html#json", description: "格式化、压缩和校验 JSON", descriptionEn: "Format, minify, and validate JSON.", category: "developer", internal: true },
  { id: "qr-code", name: "二维码生成", nameEn: "QR Code Generator", url: "tools.html#qr", description: "将文本或网址生成二维码并下载 PNG", descriptionEn: "Turn text or a URL into a downloadable QR code.", category: "utility", internal: true },
  { id: "image-compress", name: "图片压缩", nameEn: "Image Compressor", url: "tools.html#image", description: "调整画质和尺寸，导出 JPEG 或 WebP", descriptionEn: "Resize an image and export it as JPEG or WebP.", category: "design", internal: true },
  { id: "pdf-pages", name: "PDF 合并与拆分", nameEn: "Merge & Split PDF", url: "tools.html#pdf", description: "按顺序合并 PDF，或提取指定页面", descriptionEn: "Merge PDFs in order or extract selected pages.", category: "office", internal: true },
  { id: "serial", name: "串口调试", url: "serial-console/", urlEn: "en/serial-console/", description: "在浏览器中连接串口设备并收发数据", nameEn: "Serial Console", descriptionEn: "Connect to a serial device and send or receive data in your browser.", category: "developer", internal: true },
  { id: "modbus-crc16", name: "Modbus CRC16 计算", nameEn: "Modbus CRC16 Calculator", url: "modbus-crc16/", urlEn: "en/modbus-crc16/", description: "计算 Modbus RTU 校验值和完整 HEX 报文", descriptionEn: "Calculate the Modbus RTU checksum and build a complete hex frame.", category: "developer", internal: true },
  { id: "hex-to-base64", name: "HEX 转 Base64", nameEn: "Hex to Base64", url: "hex-to-base64/", urlEn: "en/hex-to-base64/", description: "在十六进制字节、Base64 与 UTF-8 之间转换", descriptionEn: "Convert between hexadecimal bytes, Base64, and UTF-8.", category: "developer", internal: true },
  { id: "codec", name: "数据转换", url: "codec.html", description: "Base64、HEX、Modbus CRC16 与时间戳转换", nameEn: "Data Converter", descriptionEn: "Convert Base64, hex, and timestamps, or calculate Modbus CRC16.", category: "utility", internal: true },
  { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com", description: "写作、分析、编程与创意工作的 AI 助手", descriptionEn: "AI assistant for writing, analysis, programming, and creative work.", category: "ai" },
  { id: "claude", name: "Claude", url: "https://claude.ai", description: "长文档阅读、推理和内容协作", descriptionEn: "AI assistant for long documents, reasoning, and writing.", category: "ai" },
  { id: "easyeda-agent", name: "嘉立创EasyEDA Agent", url: "https://github.com/zhoushoujianwork/easyeda-agent", description: "EDA / 硬件设计：用 AI 自动化绘制与检查原理图、PCB", nameEn: "EasyEDA Agent", descriptionEn: "Automate schematic drawing, PCB design, and checks with AI.", category: "skills" },
  { id: "anthropic-skills", name: "Anthropic Skills", url: "https://github.com/anthropics/skills", description: "官方集合：文档、设计、开发与企业工作流 Skill 示例", descriptionEn: "Official skill examples for documents, design, development, and business workflows.", category: "skills" },
  { id: "awesome-copilot", name: "GitHub Awesome Copilot", url: "https://github.com/github/awesome-copilot", description: "社区集合：Copilot Agents、Skills、指令与插件", descriptionEn: "Community collection of Copilot agents, skills, instructions, and plugins.", category: "skills" },
  { id: "vercel-agent-skills", name: "Vercel Agent Skills", url: "https://github.com/vercel-labs/agent-skills", description: "前端开发：React、Next.js、网页设计与部署最佳实践", descriptionEn: "Best practices for React, Next.js, web design, and deployment.", category: "skills" },
  { id: "superpowers", name: "Superpowers", url: "https://github.com/obra/superpowers", description: "软件工程：规划、测试、调试、评审与交付工作流", descriptionEn: "Workflows for planning, testing, debugging, review, and delivery.", category: "skills" },
  { id: "agent-skills-collection", name: "Agent Skills 中文集合", url: "https://github.com/xcodethink/agent-skills-collection", description: "中英双语：覆盖 15 类开发流程的 200+ 精选 Skills", nameEn: "Agent Skills in Chinese", descriptionEn: "A bilingual collection of over 200 skills across 15 development categories.", category: "skills" },
  { id: "embedded-skills", name: "Embedded Skills", url: "https://github.com/rovinax/embedded-skills", description: "嵌入式固件：C 规范、驱动、RTOS、ISR 与工程架构", descriptionEn: "Firmware architecture, C conventions, drivers, RTOS, and interrupts.", category: "skills" },
  { id: "embedded-dev-skill", name: "嵌入式开发 Skill", url: "https://github.com/lhbsaa/embedded-dev-skill", description: "ESP32、STM32、RP2040、nRF52 开发调试与协议实现", nameEn: "Embedded Development Skill", descriptionEn: "Develop and debug ESP32, STM32, RP2040, and nRF52 firmware.", category: "skills" },
  { id: "embedded-project-setup", name: "STM32 工程 Skill", url: "https://github.com/Victory-7291/project-scaffold-setup-skills", description: "STM32 / Cortex-M：CMake、交叉编译、烧录与调试脚手架", nameEn: "STM32 Project Skill", descriptionEn: "CMake, cross-compilation, flashing, and debugging for STM32 / Cortex-M.", category: "skills" },
  { id: "kicad-agent", name: "KiCad 原理图 Agent", url: "https://github.com/Seahan1/kicad-agent", description: "硬件设计：创建、审查并验证 KiCad 原理图与封装", nameEn: "KiCad Schematic Agent", descriptionEn: "Create, review, and validate KiCad schematics and footprints.", category: "skills" },
  { id: "kicad-mcp-pro", name: "KiCad MCP Pro", url: "https://github.com/oaslananka/kicad-mcp-pro", description: "PCB 设计：布局布线、ERC/DRC、BOM、DFM 与生产审查", descriptionEn: "PCB routing, ERC/DRC, BOM, DFM, and manufacturing review.", category: "skills" },
  { id: "esp32-development", name: "ESP32 Development Skill", url: "https://github.com/magnus919/agent-skills/tree/main/esp32-development", description: "ESP32：构建、烧录、外设、联网、低功耗、OTA 与故障恢复", descriptionEn: "Build, flash, network, debug, and update ESP32 systems.", category: "skills" },
  { id: "esp32-ai-agent-skill", name: "ESP32 AI Agent Skill", url: "https://github.com/ezrover/ESP32-AI-Agent-Skill", description: "ESP-IDF / PlatformIO：芯片选型、GPIO 校验、原理图与 PCB", descriptionEn: "ESP-IDF and PlatformIO, chip selection, GPIO checks, schematics, and PCBs.", category: "skills" },
  { id: "esparagus", name: "ESP32 烧录诊断 Skill", url: "https://github.com/DatanoiseTV/esparagus", description: "ESP32：固件烧录、结构化日志、崩溃识别与自动诊断", nameEn: "ESP32 Flash Diagnostics", descriptionEn: "ESP32 flashing, structured logs, and crash diagnostics.", category: "skills" },
  { id: "esp-dl", name: "乐鑫 ESP-DL Skill", url: "https://github.com/espressif/esp-dl", description: "ESP32 AI：开发和验证 ESP-DL 推理算子与量化实现", nameEn: "Espressif ESP-DL Skill", descriptionEn: "Develop and test ESP-DL inference operators and quantization.", category: "skills" },
  { id: "github", name: "GitHub", url: "https://github.com", description: "代码托管、项目协作与自动化", descriptionEn: "Host code, collaborate on projects, and automate workflows.", category: "developer" },
  { id: "codepen", name: "CodePen", url: "https://codepen.io", description: "快速编写和分享前端代码片段", descriptionEn: "Write and share frontend code snippets.", category: "developer" },
  { id: "figma", name: "Figma", url: "https://www.figma.com", description: "界面设计、原型制作与团队协作", descriptionEn: "Interface design, prototyping, and collaboration.", category: "design" },
  { id: "canva", name: "Canva", url: "https://www.canva.com", description: "快速制作海报、简报和社交图片", descriptionEn: "Create posters, presentations, and social images.", category: "design" },
  { id: "notion", name: "Notion", url: "https://www.notion.so", description: "文档、知识库与项目管理", descriptionEn: "Documents, knowledge bases, and project management.", category: "office" },
  { id: "excalidraw", name: "Excalidraw", url: "https://excalidraw.com", description: "手绘风格的在线白板与流程图", descriptionEn: "Hand-drawn whiteboards and diagrams.", category: "office" },
  { id: "tinypng", name: "TinyPNG", url: "https://tinypng.com", description: "在线压缩 PNG、JPEG 与 WebP 图片", descriptionEn: "Compress PNG, JPEG, and WebP images online.", category: "utility" },
  { id: "cloudconvert", name: "CloudConvert", url: "https://cloudconvert.com", description: "文档、图片、音视频格式转换", descriptionEn: "Convert documents, images, audio, and video.", category: "utility" },
  { id: "regex101", name: "Regex101", url: "https://regex101.com", description: "编写、测试并解释正则表达式", descriptionEn: "Write, test, and explain regular expressions.", category: "developer" },
  { id: "removebg", name: "Remove.bg", url: "https://www.remove.bg", description: "自动移除图片背景并导出透明图", descriptionEn: "Remove image backgrounds and export transparent images.", category: "design" }
];

const state = {
  tools: [...defaultTools, ...readJson("toolbox-custom", [])], favorites: new Set(readJson("toolbox-favorites", [])),
  recent: readJson("toolbox-recent", []), visits: Number(localStorage.getItem("toolbox-visits") || 0), category: "all", search: "", view: localStorage.getItem("toolbox-view") || "grid"
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
function readJson(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, char => entities[char]);
}
function toolHref(tool) {
  if (tool.internal) return t(tool.url, tool.urlEn || tool.url);
  try {
    const url = new URL(tool.url);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {}
  return null;
}
function refreshIcons() { if (window.lucide) window.lucide.createIcons({ attrs: { "aria-hidden": "true" } }); }

function filteredTools() {
  let tools = state.tools;
  if (state.category === "favorite") tools = tools.filter(tool => state.favorites.has(tool.id));
  else if (state.category === "recent") tools = state.recent.map(id => tools.find(tool => tool.id === id)).filter(Boolean);
  else if (state.category !== "all") tools = tools.filter(tool => tool.category === state.category);
  const query = state.search.trim().toLowerCase();
  return query ? tools.filter(tool => [
    tool.name, tool.nameEn, tool.description, tool.descriptionEn, ...(categoryNames[tool.category] || [])
  ].join(" ").toLowerCase().includes(query)) : tools;
}

function render() {
  const tools = filteredTools();
  const grid = $("#toolGrid");
  grid.className = `tool-grid ${state.view === "list" ? "list" : ""}`;
  grid.innerHTML = tools.map(tool => {
    const [icon, color, bg] = categoryStyles[tool.category] || categoryStyles.utility;
    const name = t(tool.name, tool.nameEn || tool.name);
    const description = t(tool.description, tool.descriptionEn || tool.description);
    const href = toolHref(tool);
    return `<article class="tool-card">
      <div class="tool-card-top"><span class="tool-icon" style="--icon-color:${color};--icon-bg:${bg}"><i data-lucide="${icon}"></i></span>
      <div class="tool-title"><h3 title="${escapeHtml(name)}">${escapeHtml(name)}</h3><span>${t(...(categoryNames[tool.category] || categoryNames.utility))}</span></div>
      <button class="favorite-button ${state.favorites.has(tool.id) ? "active" : ""}" data-favorite="${escapeHtml(tool.id)}" aria-label="${state.favorites.has(tool.id) ? t("取消收藏", "Remove favorite") : t("收藏", "Add to favorites")}"><i data-lucide="star"></i></button></div>
      <p>${escapeHtml(description)}</p>
      ${href ? `<a class="tool-link" href="${escapeHtml(href)}" ${tool.internal ? "" : 'target="_blank" rel="noopener noreferrer"'} data-visit="${escapeHtml(tool.id)}"><span>${t("打开工具", "Open tool")}</span><i data-lucide="arrow-up-right"></i></a>` : ""}
    </article>`;
  }).join("");
  $("#emptyState").hidden = tools.length > 0;
  $("#sectionTitle").textContent = state.search ? t("搜索结果", "Search results") : t(...categoryNames[state.category]);
  $("#resultLabel").textContent = state.search
    ? t(`找到 ${tools.length} 个匹配项`, `${tools.length} ${tools.length === 1 ? "match" : "matches"}`)
    : t(`${tools.length} 个可用入口`, `${tools.length} ${tools.length === 1 ? "tool" : "tools"} available`);
  $("#dateLabel").textContent = new Intl.DateTimeFormat(toolboxLocale.language, {
    month: "long", day: "numeric", weekday: "long"
  }).format(new Date());
  $("#allCount").textContent = state.tools.length;
  $("#favoriteCount").textContent = state.favorites.size;
  $("#toolStat").textContent = state.tools.length;
  $("#visitStat").textContent = state.visits;
  $$(".view-switch button").forEach(button => button.classList.toggle("active", button.dataset.view === state.view));
  refreshIcons();
}

function toast(message) { const el = $("#toast"); el.textContent = message; el.classList.add("visible"); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("visible"), 1800); }
function closeMenu() { $("#sidebar").classList.remove("open"); $("#overlay").hidden = true; }

document.addEventListener("click", event => {
  const favorite = event.target.closest("[data-favorite]");
  if (favorite) {
    const id = favorite.dataset.favorite;
    state.favorites.has(id) ? state.favorites.delete(id) : state.favorites.add(id);
    localStorage.setItem("toolbox-favorites", JSON.stringify([...state.favorites])); render(); return;
  }
  const visit = event.target.closest("[data-visit]");
  if (visit) {
    state.recent = [visit.dataset.visit, ...state.recent.filter(id => id !== visit.dataset.visit)].slice(0, 8);
    state.visits += 1; localStorage.setItem("toolbox-recent", JSON.stringify(state.recent)); localStorage.setItem("toolbox-visits", state.visits); render();
  }
});

$$(".nav-item[data-category]").forEach(button => button.addEventListener("click", () => {
  state.category = button.dataset.category; $$(".nav-item[data-category]").forEach(item => item.classList.toggle("active", item === button)); closeMenu(); render();
}));
$("#searchInput").addEventListener("input", event => { state.search = event.target.value; render(); });
document.addEventListener("keydown", event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); $("#searchInput").focus(); } });
$$(".view-switch button").forEach(button => button.addEventListener("click", () => { state.view = button.dataset.view; localStorage.setItem("toolbox-view", state.view); render(); }));
$("#addButton").addEventListener("click", () => $("#toolDialog").showModal());
$$("[data-close-dialog]").forEach(button => button.addEventListener("click", () => $("#toolDialog").close()));
$("#toolForm").addEventListener("submit", event => {
  event.preventDefault(); const form = new FormData(event.currentTarget);
  const custom = readJson("toolbox-custom", []); const tool = { id: `custom-${Date.now()}`, name: form.get("name").trim(), url: form.get("url").trim(), description: form.get("description").trim(), category: form.get("category") };
  if (!toolHref(tool)) return toast(t("请输入 HTTP 或 HTTPS 网址", "Enter an HTTP or HTTPS URL"));
  custom.push(tool); state.tools.push(tool); localStorage.setItem("toolbox-custom", JSON.stringify(custom)); event.currentTarget.reset(); $("#toolDialog").close(); render(); toast(t("工具已添加", "Tool added"));
});
$("#menuButton").addEventListener("click", () => { $("#sidebar").classList.add("open"); $("#overlay").hidden = false; });
$("#overlay").addEventListener("click", closeMenu);
$("#exportButton").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ customTools: readJson("toolbox-custom", []), favorites: [...state.favorites] }, null, 2)], { type: "application/json" });
  const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "toolbox-config.json"; link.click(); URL.revokeObjectURL(link.href); toast(t("配置已导出", "Settings exported"));
});

document.addEventListener("toolbox-language-change", () => {
  $("#toast").classList.remove("visible");
  render();
});
render();
