import { crc16Modbus } from "./assets/modbus-crc.mjs";

const { t } = toolboxLocale;
const input = document.querySelector("#frameInput");
const status = document.querySelector("#frameStatus");
const fields = document.querySelector("#frameFields");
const registers = document.querySelector("#frameRegisters");
const values = document.querySelector("#frameValues");

const hex = (value, width = 2) => value.toString(16).toUpperCase().padStart(width, "0");
const word = (bytes, at) => bytes[at] * 256 + bytes[at + 1];
const wire = value => `${hex(value & 255)} ${hex(value >> 8)}`;
const exceptionNames = {
  1: ["非法功能", "Illegal function"],
  2: ["非法数据地址", "Illegal data address"],
  3: ["非法数据值", "Illegal data value"],
  4: ["设备故障", "Device failure"]
};

function addField(label, value) {
  const name = document.createElement("dt");
  const data = document.createElement("dd");
  name.textContent = label;
  data.textContent = value;
  fields.append(name, data);
  fields.hidden = false;
}

function report(tone, text) {
  status.dataset.tone = tone;
  status.textContent = text;
}

function decodeFrame() {
  fields.replaceChildren();
  fields.hidden = registers.hidden = true;
  values.replaceChildren();
  const source = input.value.trim().replace(/(^|[\s,;])0x(?=[\da-f]{2}(?:[\s,;]|$))/gi, "$1");
  const clean = source.replace(/[\s,;]+/g, "");
  if (!/^(?:[\da-f]{2})+$/i.test(clean)) {
    return report("error", t("请输入由完整 HEX 字节组成的报文。", "Enter a frame made of complete hexadecimal bytes."));
  }
  const bytes = Uint8Array.from(clean.match(/../g), pair => Number.parseInt(pair, 16));
  if (bytes.length < 4 || bytes.length > 256) {
    return report("error", t("RTU 报文应包含 4–256 字节。", "An RTU frame must contain 4–256 bytes."));
  }
  const address = bytes[0];
  const fc = bytes[1];
  const base = fc & 0x7f;
  const isException = fc >= 0x80;
  const expected = crc16Modbus(bytes.subarray(0, -2));
  const received = bytes.at(-2) + 256 * bytes.at(-1);
  addField(t("设备地址", "Device address"), `${address} (0x${hex(address)})`);
  addField(t("功能码", "Function code"), `0x${hex(fc)}`);
  addField(t("报文 CRC（线路顺序）", "Frame CRC (wire order)"), wire(received));
  addField(t("计算 CRC（线路顺序）", "Computed CRC (wire order)"), wire(expected));
  const crcMessage = received === expected ? t("CRC 正确。", "CRC matches.") : t("CRC 不匹配。", "CRC does not match.");
  const invalid = message => report("error", `${crcMessage} ${message}`);

  if (base !== 3 && base !== 4) {
    return report(received === expected ? "neutral" : "error",
      `${crcMessage} ${t("字段解析支持功能码 03、04 及其异常帧。", "Field decoding supports functions 03 and 04 and their exception frames.")}`);
  }
  if (address < 1 || address > 247) {
    return invalid(t("读取寄存器的设备地址应在 1–247 之间。", "The device address for a read must be between 1 and 247."));
  }
  if (isException) {
    if (bytes.length !== 5) return invalid(t("异常帧应为 5 字节。", "An exception frame must be 5 bytes."));
    const code = bytes[2];
    const name = exceptionNames[code];
    addField(t("报文类型", "Frame type"), t("异常应答", "Exception response"));
    addField(t("异常码", "Exception code"), `0x${hex(code)}${name ? ` · ${t(...name)}` : ""}`);
  } else if (bytes.length === 8) {
    const start = word(bytes, 2);
    const quantity = word(bytes, 4);
    if (quantity < 1 || quantity > 125 || start + quantity > 65536) {
      return invalid(t("寄存器数量需为 1–125，且范围不能超过 0xFFFF。", "Request 1–125 registers within the 0x0000–0xFFFF address range."));
    }
    addField(t("报文类型", "Frame type"), t("读取请求", "Read request"));
    addField(t("起始地址（零基）", "Starting address (zero-based)"), `${start} (0x${hex(start, 4)})`);
    addField(t("寄存器数量", "Register count"), quantity);
  } else {
    const count = bytes[2];
    if (count < 2 || count > 250 || count % 2 || bytes.length !== count + 5) {
      return invalid(t("应答字节数与报文长度不一致，或寄存器数据长度无效。", "The response byte count does not match the frame or is invalid for register data."));
    }
    addField(t("报文类型", "Frame type"), t("读取应答", "Read response"));
    addField(t("寄存器数量", "Register count"), count / 2);
    for (let i = 0; i < count / 2; i++) {
      const value = word(bytes, 3 + i * 2);
      const row = values.insertRow();
      for (const cell of [i + 1, `0x${hex(value, 4)}`, value, value < 32768 ? value : value - 65536]) {
        row.insertCell().textContent = cell;
      }
    }
    registers.hidden = false;
  }
  report(received === expected ? "success" : "error", crcMessage);
}

document.querySelector("#frameForm").addEventListener("submit", event => {
  event.preventDefault();
  decodeFrame();
});
input.addEventListener("input", () => {
  fields.hidden = registers.hidden = true;
  report("neutral", "");
});
for (const button of document.querySelectorAll("[data-frame]")) {
  button.addEventListener("click", () => {
    input.value = button.dataset.frame;
    decodeFrame();
  });
}
decodeFrame();
