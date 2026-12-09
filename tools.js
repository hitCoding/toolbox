const { t } = toolboxLocale;
const $ = id => document.getElementById(id);
const messages = new Map();
const downloads = new Map();
const sizeFormat = () => new Intl.NumberFormat(toolboxLocale.language, {
  style: "unit", unit: "kilobyte", maximumFractionDigits: 1
});

function status(id, zh, en, error = false) {
  messages.set(id, [zh, en]);
  $(id).textContent = t(zh, en);
  $(id).classList.toggle("error", error);
}

function selectTool() {
  const tool = ["json", "qr", "image", "pdf"].find(id => location.hash === `#${id}`) || "json";
  document.querySelectorAll("[data-tool]").forEach(panel => { panel.hidden = panel.dataset.tool !== tool; });
  document.querySelectorAll(".lab-nav a").forEach(link => {
    if (link.hash === `#${tool}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function setDownload(id, blob, filename) {
  if (downloads.has(id)) URL.revokeObjectURL(downloads.get(id));
  const link = $(id);
  link.hidden = !blob;
  if (!blob) {
    downloads.delete(id);
    link.removeAttribute("href");
    return;
  }
  const url = URL.createObjectURL(blob);
  downloads.set(id, url);
  link.href = url;
  link.download = filename;
}

function formatJson(raw, pretty) {
  // Validate the complete input, then format tokens without changing numbers or duplicate keys.
  JSON.parse(raw);
  const tokens = raw.match(/"(?:[^"\\]|\\[\s\S])*"|[{}\[\],:]|[^\s{}\[\],:"]+/g);
  if (!pretty) return tokens.join("");

  let depth = 0;
  const newline = () => "\n" + "  ".repeat(depth);
  return tokens.map((token, index) => {
    if (token === "{" || token === "[") {
      depth++;
      const empty = tokens[index + 1] === (token === "{" ? "}" : "]");
      return empty ? token : token + newline();
    }
    if (token === "}" || token === "]") {
      depth--;
      const empty = tokens[index - 1] === (token === "}" ? "{" : "[");
      return empty ? token : newline() + token;
    }
    if (token === ",") return token + newline();
    if (token === ":") return ": ";
    return token;
  }).join("");
}

function runJson(action) {
  const raw = $("jsonInput").value;
  $("jsonOutput").value = "";
  $("jsonCopy").disabled = true;
  try {
    if (action === "validate") JSON.parse(raw);
    else {
      $("jsonOutput").value = formatJson(raw, action === "format");
      $("jsonCopy").disabled = false;
    }
    status("jsonStatus", "JSON 格式有效。", "Valid JSON.");
  } catch {
    status("jsonStatus", "JSON 格式无效，请检查引号、逗号或括号。", "Invalid JSON. Check quotes, commas, and brackets.", true);
  }
}

for (const action of ["Format", "Minify", "Validate"]) {
  $(`json${action}`).addEventListener("click", () => runJson(action.toLowerCase()));
}
$("jsonInput").addEventListener("input", () => {
  $("jsonOutput").value = "";
  $("jsonCopy").disabled = true;
  status("jsonStatus", "", "");
});
$("jsonCopy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("jsonOutput").value);
    status("jsonStatus", "已复制。", "Copied.");
  } catch {
    status("jsonStatus", "无法访问剪贴板，可以手动复制结果。", "Clipboard unavailable. Copy the result manually.", true);
  }
});

function onSubmit(id, run) {
  const form = $(id);
  const button = form.querySelector(".primary-button");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    try { await run(); }
    finally { button.disabled = false; }
  });
}

onSubmit("qrForm", async () => {
  const value = $("qrInput").value;
  const canvas = $("qrCanvas");
  canvas.hidden = $("qrDownload").hidden = true;
  const bytes = new TextEncoder().encode(value);
  if (bytes.length > 2331) {
    status("qrStatus", "内容太长，请缩短文本或网址。", "The content is too long. Shorten the text or URL.", true);
    return;
  }
  try {
    const { default: qrcode } = await import("./assets/vendor/qrcode-generator-2.0.4.mjs");
    qrcode.stringToBytes = text => new TextEncoder().encode(text);
    const qr = qrcode(0, "M");
    qr.addData(value, "Byte");
    qr.make();
    const size = qr.getModuleCount();
    const scale = Math.floor(768 / (size + 8));
    canvas.width = canvas.height = (size + 8) * scale;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (qr.isDark(row, col)) ctx.fillRect((col + 4) * scale, (row + 4) * scale, scale, scale);
      }
    }
    canvas.hidden = $("qrDownload").hidden = false;
    status("qrStatus", "", "");
  } catch {
    status("qrStatus", "二维码生成失败，请缩短内容后重试。", "Could not generate a QR code. Try shorter content.", true);
  }
});
$("qrDownload").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "toolbox-qr.png";
  link.href = $("qrCanvas").toDataURL("image/png");
  link.click();
});

onSubmit("imageForm", async () => {
  const file = $("imageFile").files[0];
  const type = $("imageType").value;
  const maxWidth = Number($("imageWidth").value);
  const quality = Number($("imageQuality").value) / 100;
  setDownload("imageDownload", null);
  status("imageStatus", "正在处理图片…", "Processing image…");
  let bitmap;
  try {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error();
    bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(bitmap.width, maxWidth || bitmap.width);
    canvas.height = Math.max(1, Math.round(bitmap.height * canvas.width / bitmap.width));
    const ctx = canvas.getContext("2d", { alpha: type !== "image/jpeg" });
    if (type === "image/jpeg") {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, type, quality));
    if (!blob || blob.type !== type) throw new Error();
    const ext = type === "image/jpeg" ? "jpg" : "webp";
    setDownload("imageDownload", blob, `${file.name.replace(/\.[^.]+$/, "")}-compressed.${ext}`);
    const formatter = sizeFormat();
    const sizes = `${formatter.format(file.size / 1000)} → ${formatter.format(blob.size / 1000)} · ${canvas.width} × ${canvas.height}`;
    status("imageStatus", sizes + (blob.size >= file.size ? " · 输出未变小，可调低画质或宽度。" : ""),
      sizes + (blob.size >= file.size ? " · Output is larger or equal. Try lower quality or width." : ""));
  } catch {
    status("imageStatus", "无法处理此图片，请检查文件或尝试较小尺寸。", "Could not process this image. Check the file or try a smaller width.", true);
  } finally { bitmap?.close(); }
});

let pdfFiles = [];
function renderPdfList() {
  const list = $("pdfList");
  const merging = $("pdfMode").value === "merge";
  list.replaceChildren();
  pdfFiles.forEach((file, index) => {
    const item = document.createElement("li");
    item.append(file.name);
    if (merging && pdfFiles.length > 1) {
      for (const step of [-1, 1]) {
        const button = document.createElement("button");
        const next = index + step;
        button.type = "button";
        button.textContent = step < 0 ? "↑" : "↓";
        button.setAttribute("aria-label", step < 0 ? t("上移文件", "Move file up") : t("下移文件", "Move file down"));
        button.disabled = next < 0 || next >= pdfFiles.length;
        button.addEventListener("click", () => {
          [pdfFiles[index], pdfFiles[next]] = [pdfFiles[next], pdfFiles[index]];
          renderPdfList();
        });
        item.append(button);
      }
    }
    list.append(item);
  });
  list.hidden = !pdfFiles.length;
}

function updatePdfMode() {
  const extract = $("pdfMode").value === "extract";
  $("pdfRangeLabel").hidden = !extract;
  $("pdfRange").required = extract;
  $("pdfOrder").hidden = extract;
  renderPdfList();
}

function selectedPages(value, count) {
  const indices = new Set();
  for (const part of value.split(/[,，]/)) {
    const match = part.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if (!match) return null;
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || start > end || end > count) return null;
    for (let page = start; page <= end; page++) indices.add(page - 1);
  }
  return [...indices];
}

$("pdfMode").addEventListener("change", updatePdfMode);
$("pdfFiles").addEventListener("change", () => {
  pdfFiles = Array.from($("pdfFiles").files);
  renderPdfList();
});
updatePdfMode();

onSubmit("pdfForm", async () => {
  const extract = $("pdfMode").value === "extract";
  const files = [...pdfFiles];
  const range = $("pdfRange").value;
  setDownload("pdfDownload", null);
  if (extract ? files.length !== 1 : files.length < 2) {
    if (extract) status("pdfStatus", "提取页面时请选择一个 PDF。", "Select one PDF to extract pages.", true);
    else status("pdfStatus", "请至少选择两个 PDF。", "Select at least two PDFs to merge.", true);
    return;
  }
  status("pdfStatus", "正在处理 PDF…", "Processing PDFs…");
  try {
    const { PDFDocument } = await import("./assets/vendor/pdf-lib-1.17.1.mjs");
    const result = await PDFDocument.create();
    for (const file of files) {
      const source = await PDFDocument.load(await file.arrayBuffer());
      const count = source.getPageCount();
      const indices = extract ? selectedPages(range, count) : source.getPageIndices();
      if (!indices) {
        status("pdfStatus", `请输入 1–${count} 范围内的页码。`, `Enter page numbers between 1 and ${count}.`, true);
        return;
      }
      for (const page of await result.copyPages(source, indices)) result.addPage(page);
    }
    if (!result.getPageCount()) throw new Error();
    const blob = new Blob([await result.save()], { type: "application/pdf" });
    setDownload("pdfDownload", blob, extract ? "toolbox-extracted.pdf" : "toolbox-merged.pdf");
    status("pdfStatus", `已生成 PDF，共 ${result.getPageCount()} 页。`, `PDF ready · ${result.getPageCount()} pages.`);
  } catch {
    status("pdfStatus", "无法处理 PDF，请检查文件是否有效且未加密。", "Could not process the PDF. Check that it is valid and unencrypted.", true);
  }
});

window.addEventListener("hashchange", selectTool);
document.addEventListener("toolbox-language-change", () => {
  for (const [id, labels] of messages) $(id).textContent = t(...labels);
  renderPdfList();
});
selectTool();
