const { t } = toolboxLocale;
const elements = Object.fromEntries([
  "connectButton", "selectPortButton", "connectionState", "baudRate", "dataBits", "stopBits", "parity", "flowControl",
  "dtr", "rts", "breakSignal", "receiveTimeout", "rxBytes", "txBytes", "receiveMode", "timestamp", "autoScroll", "exportLog", "clearLog", "terminalOutput",
  "aliasField", "portAlias", "sendInterval", "repeatButton",
  "sendForm", "sendInput", "sendMode", "lineEnding", "sendButton", "unsupported", "serialToast"
].map(id => [id, document.getElementById(id)]));

let port = null;
let lastPort = null;
const settings = [elements.baudRate, elements.dataBits, elements.stopBits, elements.parity, elements.flowControl];
const portLabels = new WeakMap();
let nextPortNumber = 1;
let repeatJob = null;
let pendingWrite = null;
let pendingBreak = null;
let disconnecting = false;
let reader = null;
let keepReading = false;
let receiveMode = "text";
let sendMode = "text";
let rxCount = 0;
let txCount = 0;
let decoder = new TextDecoder();
let receiveTextBuffer = "";
let receiveHexBuffer = [];
let receiveFlushTimer = null;
let receiveBatchStartedAt = 0;
const maxLogLines = 5000;
const maxReceiveLatency = 200;

function refreshIcons() { if (window.lucide) window.lucide.createIcons({ attrs: { "aria-hidden": "true" } }); }
function toast(message) { elements.serialToast.textContent = message; elements.serialToast.classList.add("visible"); clearTimeout(toast.timer); toast.timer = setTimeout(() => elements.serialToast.classList.remove("visible"), 1800); }
function formatBytes(bytes) { return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`; }
function now() { return new Intl.DateTimeFormat("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit", fractionalSecondDigits: 3, hour12: false }).format(new Date()); }
function hex(bytes) { return [...bytes].map(byte => byte.toString(16).padStart(2, "0").toUpperCase()).join(" "); }

function appendLine(type, content, english = content) {
  const line = document.createElement("div");
  if (type === "system" || type === "error") {
    line.className = type === "error" ? "error-line" : "system-line";
    line.dataset.zhLog = content;
    line.dataset.enLog = english;
    line.textContent = t(content, english);
  } else {
    line.className = "terminal-line";
    if (elements.timestamp.checked) { const time = document.createElement("span"); time.className = "terminal-time"; time.textContent = now(); line.append(time); }
    const direction = document.createElement("span"); direction.className = `terminal-direction ${type}`; direction.textContent = type === "tx" ? "TX" : "RX";
    const data = document.createElement("span"); data.textContent = content; line.append(direction, data);
  }
  elements.terminalOutput.append(line);
  while (elements.terminalOutput.childElementCount > maxLogLines) elements.terminalOutput.firstElementChild.remove();
  if (elements.autoScroll.checked) elements.terminalOutput.scrollTop = elements.terminalOutput.scrollHeight;
}

function flushReceiveBuffer() {
  if (receiveFlushTimer) clearTimeout(receiveFlushTimer);
  receiveFlushTimer = null;
  receiveBatchStartedAt = 0;
  const content = receiveMode === "hex" ? hex(receiveHexBuffer) : receiveTextBuffer;
  receiveTextBuffer = "";
  receiveHexBuffer = [];
  if (content) appendLine("rx", content);
}

function resetReceiveBuffer() {
  if (receiveFlushTimer) clearTimeout(receiveFlushTimer);
  receiveFlushTimer = null;
  receiveBatchStartedAt = 0;
  receiveTextBuffer = "";
  receiveHexBuffer = [];
}

function queueReceived(value) {
  if (!receiveBatchStartedAt) receiveBatchStartedAt = performance.now();
  if (receiveMode === "hex") receiveHexBuffer.push(...value);
  else receiveTextBuffer += decoder.decode(value, { stream: true });
  if (receiveFlushTimer) clearTimeout(receiveFlushTimer);
  const timeout = Number(elements.receiveTimeout.value);
  if (timeout === 0 || performance.now() - receiveBatchStartedAt >= maxReceiveLatency) flushReceiveBuffer();
  else receiveFlushTimer = setTimeout(flushReceiveBuffer, timeout);
}

function describePort(english = document.documentElement.lang === "en") {
  const { number, alias } = portLabels.get(lastPort);
  const info = lastPort.getInfo?.() || {};
  const usbId = value => value.toString(16).toUpperCase().padStart(4, "0");
  const parts = [alias, english ? `Session port #${number}` : `本页串口 #${number}`];
  if (info.usbVendorId != null && info.usbProductId != null) {
    parts.push(`USB ${usbId(info.usbVendorId)}:${usbId(info.usbProductId)}`);
  } else if (info.bluetoothServiceClassId) {
    parts.push("Bluetooth");
  }
  return parts.filter(Boolean).join(" · ");
}

function renderConnectionStatus() {
  const connected = elements.connectionState.classList.contains("connected");
  const state = connected ? t("已连接", "Connected") : t("未连接", "Disconnected");
  const status = lastPort ? state + " · " + describePort() : state;
  elements.connectionState.classList.toggle("has-port", Boolean(lastPort));
  const action = connected ? t("断开", "Disconnect") : t("连接", "Connect");
  elements.connectButton.querySelector("span").textContent = action;
  elements.connectButton.setAttribute("aria-label", action);
  elements.connectButton.classList.toggle("is-connected", connected);
  elements.connectionState.querySelector("b").textContent = status;
  elements.connectionState.title = status;
}

function renderSendControls() {
  const connected = keepReading && !disconnecting;
  const repeating = Boolean(repeatJob);
  const canSend = connected && !elements.breakSignal.checked && !pendingBreak;
  elements.breakSignal.disabled = !connected || Boolean(pendingBreak);
  elements.repeatButton.textContent = repeating ? t("停止发送", "Stop") : t("定时发送", "Repeat");
  elements.repeatButton.setAttribute("aria-pressed", String(repeating));
  elements.repeatButton.disabled = !canSend || (!repeating && Boolean(pendingWrite));
  elements.sendInterval.disabled = repeating;
  elements.sendInput.disabled = !connected;
  elements.sendInput.readOnly = repeating;
  elements.sendButton.disabled = !canSend || repeating || Boolean(pendingWrite);
  elements.lineEnding.disabled = repeating || sendMode === "hex";
  for (const button of elements.sendMode.querySelectorAll("button")) button.disabled = repeating;
}

function setConnected(connected) {
  elements.connectionState.classList.toggle("connected", connected);
  renderConnectionStatus();
  elements.connectButton.disabled = !lastPort;
  elements.selectPortButton.disabled = connected;
  elements.aliasField.hidden = !connected;
  renderSendControls();
  settings.forEach(input => input.disabled = connected);
}

async function connect(choosePort) {
  elements.connectButton.disabled = true;
  elements.selectPortButton.disabled = true;
  settings.forEach(input => input.disabled = true);
  try {
    resetReceiveBuffer();
    decoder = new TextDecoder();
    const selected = choosePort ? await navigator.serial.requestPort() : lastPort;
    lastPort = selected;
    if (!portLabels.has(selected)) portLabels.set(selected, { number: nextPortNumber++, alias: "" });
    const baud = elements.baudRate.value;
    await selected.open({ baudRate: Number(baud), dataBits: Number(elements.dataBits.value), stopBits: Number(elements.stopBits.value), parity: elements.parity.value, flowControl: elements.flowControl.value });
    if (selected !== lastPort) {
      await selected.close();
      setConnected(false);
      return;
    }
    port = selected;
    elements.portAlias.value = portLabels.get(port).alias;
    keepReading = true;
    setConnected(true);
    await updateSignals();
    if (!keepReading || selected !== port) return;
    appendLine("system", `串口已连接 · ${describePort(false)} · ${baud} baud`, `Serial connected · ${describePort(true)} · ${baud} baud`);
    readLoop();
  } catch (error) {
    port = null;
    setConnected(false);
    if (error.name !== "NotFoundError") appendLine("error", `连接失败：${error.message}`, `Connection failed: ${error.message}`);
  }
}

async function readLoop() {
  while (port?.readable && keepReading) {
    reader = port.readable.getReader();
    try {
      while (keepReading) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) { rxCount += value.byteLength; elements.rxBytes.textContent = formatBytes(rxCount); queueReceived(value); }
      }
    } catch (error) { if (keepReading) appendLine("error", `读取失败：${error.message}`, `Read failed: ${error.message}`); }
    finally { reader.releaseLock(); reader = null; }
  }
}

async function disconnect() {
  if (!port || disconnecting) return;
  disconnecting = true;
  keepReading = false;
  elements.connectButton.disabled = true;
  stopRepeat();
  if (pendingWrite) await pendingWrite;
  if (pendingBreak) await pendingBreak;
  if (elements.breakSignal.checked && lastPort) await applyBreak(false);
  elements.breakSignal.checked = false;
  if (reader) { try { await reader.cancel(); } catch {} }
  if (port) { try { await port.close(); } catch {} }
  if (receiveMode === "text") receiveTextBuffer += decoder.decode();
  flushReceiveBuffer();
  disconnecting = false;
  port = null; setConnected(false); appendLine("system", "串口已断开", "Serial disconnected");
}

async function applyBreak(enabled) {
  try {
    if (pendingWrite) await pendingWrite;
    if (enabled && disconnecting) {
      elements.breakSignal.checked = false;
      return;
    }
    await port.setSignals({ break: enabled });
    appendLine("system", enabled ? "BREAK 已开启" : "BREAK 已关闭", enabled ? "BREAK on" : "BREAK off");
  } catch (error) {
    elements.breakSignal.checked = !enabled;
    appendLine("error", `BREAK 设置失败：${error.message}`, `Could not set BREAK: ${error.message}`);
  }
}

elements.breakSignal.addEventListener("change", async () => {
  stopRepeat();
  pendingBreak = applyBreak(elements.breakSignal.checked);
  renderSendControls();
  await pendingBreak;
  pendingBreak = null;
  renderSendControls();
});

async function updateSignals() {
  if (!port) return;
  try { await port.setSignals({ dataTerminalReady: elements.dtr.checked, requestToSend: elements.rts.checked }); }
  catch (error) { toast(t(`控制信号设置失败：${error.message}`, `Could not set control signals: ${error.message}`)); }
}

function parseHex(value) {
  const clean = value.replace(/0x/gi, "").replace(/[\s,]+/g, "").trim();
  if (!clean || clean.length % 2 || /[^0-9a-f]/i.test(clean)) return null;
  return new Uint8Array(clean.match(/.{2}/g).map(byte => parseInt(byte, 16)));
}

function prepareMessage() {
  const input = elements.sendInput.value;
  if (!input) {
    elements.sendInput.focus();
    toast(t("请输入要发送的数据", "Enter data to send"));
    return null;
  }
  if (sendMode === "hex") {
    const data = parseHex(input);
    if (!data) {
      appendLine("error", "HEX 数据必须由完整的十六进制字节组成", "Hex input must contain complete hexadecimal bytes");
      return null;
    }
    return { data, display: hex(data) };
  }
  const endings = { none: "", lf: "\n", cr: "\r", crlf: "\r\n" };
  return { data: new TextEncoder().encode(input + endings[elements.lineEnding.value]), display: input };
}

async function writeMessage({ data, display }) {
  try {
    if (!port?.writable) throw new Error(t("串口不可写", "Port is not writable"));
    const writer = port.writable.getWriter();
    try { await writer.write(data); } finally { writer.releaseLock(); }
    txCount += data.byteLength;
    elements.txBytes.textContent = formatBytes(txCount);
    appendLine("tx", display);
    return true;
  } catch (error) {
    appendLine("error", `发送失败：${error.message}`, `Send failed: ${error.message}`);
    return false;
  }
}

async function transmit(message) {
  pendingWrite = writeMessage(message);
  renderSendControls();
  const success = await pendingWrite;
  pendingWrite = null;
  renderSendControls();
  return success;
}

async function send(event) {
  event.preventDefault();
  if (elements.sendButton.disabled) return;
  const input = elements.sendInput.value;
  const message = prepareMessage();
  if (message && await transmit(message) && elements.sendInput.value === input) elements.sendInput.value = "";
}

function stopRepeat() {
  if (repeatJob) clearTimeout(repeatJob.timer);
  repeatJob = null;
  renderSendControls();
}

async function repeatSend(job) {
  const started = performance.now();
  const success = await transmit(job.message);
  if (repeatJob !== job) return;
  if (!success) return stopRepeat();
  const delay = Math.max(0, job.interval - (performance.now() - started));
  job.timer = setTimeout(() => repeatSend(job), delay);
}

elements.repeatButton.addEventListener("click", () => {
  if (repeatJob) return stopRepeat();
  if (!elements.sendInterval.reportValidity()) return;
  const message = prepareMessage();
  if (!message) return;
  repeatJob = { message, interval: elements.sendInterval.valueAsNumber };
  repeatSend(repeatJob);
});

elements.portAlias.addEventListener("input", () => {
  if (!port) return;
  portLabels.get(port).alias = elements.portAlias.value.trim();
  renderConnectionStatus();
});

function bindSegmented(container, callback) {
  container.querySelectorAll("button").forEach(button => button.addEventListener("click", () => {
    container.querySelectorAll("button").forEach(item => item.classList.toggle("active", item === button)); callback(button.dataset.mode);
  }));
}

elements.connectButton.addEventListener("click", () => port ? disconnect() : connect(false));
elements.selectPortButton.addEventListener("click", () => connect(true));
elements.sendForm.addEventListener("submit", send);
elements.sendInput.addEventListener("keydown", event => { if (event.ctrlKey && event.key === "Enter") elements.sendForm.requestSubmit(); });
[elements.dtr, elements.rts].forEach(input => input.addEventListener("change", updateSignals));
bindSegmented(elements.receiveMode, mode => { flushReceiveBuffer(); receiveMode = mode; decoder = new TextDecoder(); });
bindSegmented(elements.sendMode, mode => { sendMode = mode; elements.lineEnding.disabled = mode === "hex"; });
elements.receiveTimeout.value = localStorage.getItem("serial-receive-timeout") || "20";
elements.receiveTimeout.addEventListener("change", () => {
  localStorage.setItem("serial-receive-timeout", elements.receiveTimeout.value);
  if (receiveFlushTimer) {
    clearTimeout(receiveFlushTimer);
    const timeout = Number(elements.receiveTimeout.value);
    if (timeout === 0) flushReceiveBuffer();
    else receiveFlushTimer = setTimeout(flushReceiveBuffer, timeout);
  }
});
elements.clearLog.addEventListener("click", () => { resetReceiveBuffer(); elements.terminalOutput.innerHTML = ""; appendLine("system", "日志已清空", "Log cleared"); });
elements.exportLog.addEventListener("click", () => {
  const blob = new Blob([elements.terminalOutput.innerText], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = `serial-${new Date().toISOString().replace(/[:.]/g, "-")}.log`; link.click(); URL.revokeObjectURL(link.href);
});
window.addEventListener("beforeunload", () => { if (port) disconnect(); });
if ("serial" in navigator) {
  navigator.serial.addEventListener("disconnect", event => {
    if (event.target !== lastPort) return;
    lastPort = null;
    if (port) disconnect();
    else {
      elements.connectButton.disabled = true;
      renderConnectionStatus();
    }
  });
} else elements.unsupported.hidden = false;
setConnected(false);
window.addEventListener("load", refreshIcons);
document.addEventListener("toolbox-language-change", () => {
  renderConnectionStatus();
  renderSendControls();
  elements.serialToast.classList.remove("visible");
  for (const line of elements.terminalOutput.querySelectorAll("[data-en-log]")) {
    line.textContent = t(line.dataset.zhLog, line.dataset.enLog);
  }
});
