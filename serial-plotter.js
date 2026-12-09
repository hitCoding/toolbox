const { t } = toolboxLocale;
const $ = id => document.getElementById(id);
const canvas = $("plotCanvas");
const ctx = canvas.getContext("2d");
const legend = $("plotLegend");
const colors = ["#5eead4", "#fbbf24", "#93c5fd", "#f9a8d4", "#c4b5fd", "#bef264", "#fdba74", "#e5e7eb"];
const names = new Set();
const samples = [];
const chartSize = 300;
const captureLimit = 10000;
let chart = [];
let paused = false;
let animationRequested = false;
let demo = null;
let demoStep = 0;
let epoch = performance.now();
let port = null;
let reader = null;
let connecting = false;
let closing = false;

const numberPattern = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
const fieldPattern = /^(?:([\p{L}_][\p{L}\p{N}_.-]{0,31}):)?(.+)$/u;

function parseLine(line) {
  const parts = line.trim().split(/[\s,]+/);
  if (parts.length > colors.length) return null;
  const fields = new Map();
  for (const [index, part] of parts.entries()) {
    const match = part.match(fieldPattern);
    if (!match || !numberPattern.test(match[2])) return null;
    const value = Number(match[2]);
    const name = match[1] || `CH${index + 1}`;
    if (!Number.isFinite(value) || fields.has(name)) return null;
    fields.set(name, value);
  }
  return fields;
}

function capture(fields) {
  if (!fields) return;
  let recorded = false;
  for (const name of fields.keys()) {
    if (names.has(name) || names.size < colors.length) {
      names.add(name);
      recorded = true;
    } else fields.delete(name);
  }
  if (!recorded) return;
  samples.push({ seconds: (performance.now() - epoch) / 1000, fields });
  if (samples.length > captureLimit) samples.splice(0, 1000);
  scheduleRender();
}

function scheduleRender() {
  if (animationRequested) return;
  animationRequested = true;
  requestAnimationFrame(() => {
    animationRequested = false;
    render();
  });
}

function render() {
  if (!paused) chart = samples.slice(-chartSize);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.font = "11px ui-monospace, monospace";
  ctx.textBaseline = "middle";
  $("plotExport").disabled = !samples.length;
  const channels = [...names];
  const latest = new Map();
  let low = Infinity, high = -Infinity;
  for (const sample of chart) {
    for (const [name, value] of sample.fields) {
      latest.set(name, value);
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
  }
  legend.replaceChildren();
  for (const [index, name] of channels.entries()) {
    if (!latest.has(name)) continue;
    const item = document.createElement("li");
    item.style.setProperty("--series-color", colors[index]);
    item.textContent = `${name}: ${displayNumber(latest.get(name))}`;
    legend.append(item);
  }
  if (!latest.size) {
    ctx.fillStyle = "#d0dae3";
    ctx.textAlign = "center";
    ctx.fillText(t("等待数值数据", "Waiting for numeric data"), width / 2, height / 2);
    return;
  }

  const scale = Math.max(Math.abs(low), Math.abs(high)) || 1;
  let bottom = low / scale, top = high / scale;
  if (top === bottom) { bottom -= .1; top += .1; }
  const left = 68, right = width - 16;
  const yTop = 14, yBottom = height - 30;
  const start = chart[0].seconds, end = chart.at(-1).seconds;
  const duration = Math.max(end - start, .001);
  const x = sample => left + (sample.seconds - start) / duration * (right - left);
  const y = value => yBottom - (value - bottom) / (top - bottom) * (yBottom - yTop);
  ctx.fillStyle = "#adbfce";
  ctx.strokeStyle = "#394957";
  ctx.lineWidth = 1;
  ctx.textAlign = "right";
  for (let tick = 0; tick <= 4; tick++) {
    const value = bottom + (top - bottom) * tick / 4;
    const row = y(value);
    ctx.beginPath();
    ctx.moveTo(left, row);
    ctx.lineTo(right, row);
    ctx.stroke();
    const labelValue = Math.max(-Number.MAX_VALUE, Math.min(Number.MAX_VALUE, value * scale));
    ctx.fillText(displayNumber(labelValue), left - 7, row);
  }
  ctx.textAlign = "left";
  ctx.fillText(`${start.toFixed(1)} s`, left, height - 11);
  ctx.textAlign = "right";
  ctx.fillText(`${(start + duration).toFixed(1)} s`, right, height - 11);
  for (const [index, name] of channels.entries()) {
    ctx.strokeStyle = ctx.fillStyle = colors[index];
    ctx.lineWidth = 2;
    ctx.beginPath();
    let lastPoint = null;
    for (const sample of chart) {
      if (!sample.fields.has(name)) continue;
      const point = [x(sample), y(sample.fields.get(name) / scale)];
      if (lastPoint) ctx.lineTo(...point);
      else ctx.moveTo(...point);
      lastPoint = point;
    }
    ctx.stroke();
    if (lastPoint) {
      ctx.beginPath();
      ctx.arc(...lastPoint, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function displayNumber(value) {
  return Number(value.toPrecision(5)).toString();
}

function clearCapture() {
  samples.length = 0;
  names.clear();
  chart = [];
  epoch = performance.now();
  scheduleRender();
}

function updateControls(message, error = false) {
  const status = $("plotStatus");
  status.textContent = message;
  status.dataset.tone = error ? "error" : "neutral";
  $("plotConnect").disabled = !navigator.serial || connecting || closing;
  $("plotConnect").textContent = port ? t("断开串口", "Disconnect serial") : t("连接串口", "Connect serial");
  $("plotDemo").disabled = Boolean(port || connecting);
  $("plotDemo").textContent = demo ? t("停止演示", "Stop demo") : t("播放演示", "Start demo");
  $("plotBaud").disabled = Boolean(port || connecting);
  $("plotPause").textContent = paused ? t("继续图表", "Resume chart") : t("暂停图表", "Pause chart");
}

function idleStatus() {
  if (!navigator.serial) return t("浏览器支持演示。连接设备需要支持 Web Serial 的桌面浏览器。", "Demo is available. To connect a device, use a desktop browser with Web Serial.");
  return t("等待连接串口或播放演示。", "Connect a serial device or start the demo.");
}

function stopDemo() {
  clearInterval(demo);
  demo = null;
}

function startDemo() {
  clearCapture();
  demoStep = 0;
  const tick = () => {
    demoStep += .14;
    const temp = 27 + 2 * Math.sin(demoStep);
    const humidity = 58 + 4 * Math.cos(demoStep * .7);
    capture(new Map([["temp", temp], ["humidity", humidity]]));
  };
  for (let i = 0; i < 42; i++) {
    demoStep += .14;
    samples.push({
      seconds: i * .12,
      fields: new Map([["temp", 27 + 2 * Math.sin(demoStep)], ["humidity", 58 + 4 * Math.cos(demoStep * .7)]])
    });
  }
  names.add("temp");
  names.add("humidity");
  epoch -= 42 * .12 * 1000;
  demo = setInterval(tick, 120);
  updateControls(t("演示中 · 温度和湿度", "Demo · Temperature and humidity"));
}

async function readSerial(activePort) {
  const decoder = new TextDecoder();
  let pending = "";
  let droppingLine = false;
  let message = idleStatus();
  let failed = false;
  try {
    reader = activePort.readable.getReader();
    while (!closing) {
      const { value, done } = await reader.read();
      if (done) break;
      const lines = (pending + decoder.decode(value, { stream: true })).split(/[\r\n]/);
      pending = lines.pop();
      for (const line of lines) {
        if (!droppingLine && line.length <= 1024) capture(parseLine(line));
        droppingLine = false;
      }
      if (pending.length > 1024) { pending = ""; droppingLine = true; }
    }
  } catch {
    if (!closing) {
      failed = true;
      message = t("串口读取已停止。检查设备连接后可以重新连接。", "Serial reading stopped. Check the device connection and reconnect.");
    }
  } finally {
    reader?.releaseLock();
    reader = null;
    try { await activePort.close(); } catch {}
    port = null;
    closing = false;
    updateControls(message, failed);
  }
}

async function toggleConnection() {
  if (port) {
    closing = true;
    updateControls(t("正在断开串口…", "Disconnecting…"));
    try { await reader?.cancel(); } catch {}
    return;
  }
  connecting = true;
  updateControls(t("请选择串口…", "Select a serial port…"));
  try {
    const selected = await navigator.serial.requestPort();
    await selected.open({ baudRate: Number($("plotBaud").value) });
    stopDemo();
    clearCapture();
    port = selected;
    connecting = false;
    updateControls(t("已连接 · 等待以换行结束的数值数据", "Connected · Waiting for newline-terminated numeric data"));
    await readSerial(selected);
  } catch (error) {
    connecting = false;
    if (error.name === "NotFoundError") {
      updateControls(demo ? t("演示中 · 温度和湿度", "Demo · Temperature and humidity") : idleStatus());
    } else {
      updateControls(t("连接失败，请检查串口是否被其他程序占用。", "Could not open the port. Check whether another program is using it."), true);
    }
  }
}

$("plotConnect").addEventListener("click", toggleConnection);
$("plotDemo").addEventListener("click", () => {
  if (!demo) return startDemo();
  stopDemo();
  updateControls(idleStatus());
});
$("plotPause").addEventListener("click", () => {
  paused = !paused;
  $("plotPause").setAttribute("aria-pressed", String(paused));
  $("plotPause").textContent = paused ? t("继续图表", "Resume chart") : t("暂停图表", "Pause chart");
  scheduleRender();
});
$("plotClear").addEventListener("click", clearCapture);
$("plotExport").addEventListener("click", () => {
  const channels = [...names];
  const rows = samples.map(sample => [
    sample.seconds.toFixed(3), ...channels.map(name => sample.fields.get(name) ?? "")
  ].join(","));
  const url = URL.createObjectURL(new Blob([["time_s", ...channels].join(","), "\n", rows.join("\n"), "\n"], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "serial-plot.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
new ResizeObserver(scheduleRender).observe(canvas);
startDemo();
