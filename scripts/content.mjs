function guideFigure(image, width, height, language, caption) {
  const src = `/assets/guides/${image}.jpg`;
  return `<figure><a href="${src}"><img src="${src}" width="${width}" height="${height}" alt="${caption}" lang="${language}" loading="lazy" decoding="async"></a><figcaption>${caption}</figcaption></figure>`;
}

export const pages = [
  {
    slug: "serial-plotter",
    tool: "serial-plotter",
    title: ["串口波形绘图器", "Serial Plotter"],
    description: [
      "实时绘制 ESP32 等设备输出的数值，支持多通道、暂停和 CSV 导出。打开页面即可看演示。",
      "Plot live numeric readings from devices such as an ESP32. Compare channels, pause the chart, and export CSV. A demo starts on page load."
    ],
    html: [
      `<h2>串口输出格式</h2>
       <p>选择与固件一致的波特率，连接串口。每次采样输出一行，例如 <code>temp:26.4,humidity:58</code>。也可以直接输出 <code>26.4 58</code>，网页会按列命名通道。请用换行结束每行。</p>
       <p>支持最多 8 个通道。图表显示最近 300 行，CSV 导出当前保留的最多 10,000 行。暂停图表时仍继续采样。</p>
       <p><a href="https://docs.arduino.cc/software/ide-v2/tutorials/ide-v2-serial-plotter/">Arduino 串口绘图参考</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/API/SerialPort/readable">Web Serial 接收文档</a></p>`,
      `<h2>Serial output format</h2>
       <p>Match the firmware baud rate and connect the port. Send one sample per line, such as <code>temp:26.4,humidity:58</code>. Unlabeled values like <code>26.4 58</code> use channel names based on column order. End each sample with a newline.</p>
       <p>The plotter supports up to 8 channels and displays the latest 300 lines. CSV exports the currently retained readings, up to 10,000 lines. Pausing the chart keeps capture running.</p>
       <p><a href="https://docs.arduino.cc/software/ide-v2/tutorials/ide-v2-serial-plotter/">Arduino Serial Plotter reference</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/API/SerialPort/readable">Web Serial documentation</a></p>`
    ],
    related: ["serial-console", "esp32-serial-logs"]
  },
  {
    slug: "modbus-rtu-parser",
    tool: "modbus-rtu-parser",
    title: ["Modbus RTU 报文解析器", "Modbus RTU Frame Parser"],
    description: [
      "粘贴完整 HEX 报文，检查 CRC，并查看 03、04 读取请求、应答及异常帧的字段。",
      "Paste a complete hex frame to check its CRC and decode function 03 or 04 read requests, responses, and exceptions."
    ],
    html: [
      `<h2>使用方法</h2><p>输入一条完整 RTU 报文，包含末尾的两个 CRC 字节。应答中的寄存器按报文顺序显示。要对应实际地址，请结合请求帧的起始地址。</p>
       <p><a href="https://www.modbus.org/modbus-specifications">Modbus 协议规范</a></p>`,
      `<h2>How to use</h2><p>Enter one complete RTU frame, including its final two CRC bytes. Response registers are shown in wire order. Use the corresponding request’s starting address to identify the actual register addresses.</p>
       <p><a href="https://www.modbus.org/modbus-specifications">Modbus protocol specifications</a></p>`
    ],
    related: ["modbus-crc16", "modbus-rtu-crc-byte-order"]
  },
  {
    slug: "serial-console",
    tool: "serial",
    title: ["网页串口调试工具", "Web Serial Console"],
    description: [
      "在浏览器连接 ESP32、STM32 或 USB 串口设备，收发文本和 HEX，设置接收合并间隔并导出日志。",
      "Connect to an ESP32, STM32, or USB serial device in your browser. Send text or hex, group incoming data, and export logs."
    ],
    html: [
      `<h2>连接串口设备</h2>
       <p>在支持 Web Serial 的桌面浏览器中打开页面。把设备接到电脑，按固件配置选择波特率、数据位和校验方式，再点「选择串口」。ESP32 常用 <code>115200</code> 和 <code>8N1</code>，以你的固件设置为准。</p>
       <p>接收区可切换文本和 HEX。文本发送可选择 LF、CR 或 CRLF。需要留存时，点击接收区的「导出日志」。</p>`,
      `<h2>Connect a serial device</h2>
       <p>Open this page in a desktop browser with Web Serial support. Plug in your device, match the baud rate, data bits, and parity to its firmware, then select the serial port. ESP32 projects often use <code>115200</code> and <code>8N1</code>. Check your firmware settings.</p>
       <p>Switch between text and hex in the receive panel. For outgoing text, choose LF, CR, or CRLF. Use Export log to save the session.</p>`
    ],
    related: ["serial-plotter", "esp32-serial-logs", "modbus-crc16"]
  },
  {
    slug: "modbus-crc16",
    tool: "crc",
    title: ["Modbus CRC16 在线计算器", "Modbus CRC16 Calculator"],
    description: [
      "输入 Modbus RTU 报文的 HEX 字节，计算 CRC16，查看低字节在前的发送顺序并复制完整报文。",
      "Calculate CRC-16/MODBUS for hex bytes, see the low-byte-first wire order, and copy the complete RTU frame."
    ],
    html: [
      `<h2>示例报文</h2><p>输入 <code>01 03 00 00 00 0A</code>。CRC 寄存器值为 <code>0xCDC5</code>，发送顺序为 <code>C5 CD</code>。完整报文是 <code>01 03 00 00 00 0A C5 CD</code>。</p>
       <p>计算时输入设备地址、功能码和数据。已有的两个 CRC 字节应先去掉。十六进制输入可以用空格分隔。</p>`,
      `<h2>Example frame</h2><p>Enter <code>01 03 00 00 00 0A</code>. The CRC register reads <code>0xCDC5</code> and the wire order is <code>C5 CD</code>. The complete frame is <code>01 03 00 00 00 0A C5 CD</code>.</p>
       <p>Enter the device address, function code, and data. Remove the existing CRC bytes before recalculating. You can separate hex bytes with spaces.</p>`
    ],
    related: ["modbus-rtu-parser", "modbus-rtu-crc-byte-order", "serial-console"]
  },
  {
    slug: "hex-to-base64",
    tool: "base64",
    title: ["HEX 转 Base64 在线工具", "Hex to Base64 Converter"],
    description: [
      "将十六进制字节转换成 Base64，支持反向解码和 UTF-8。适用于串口报文、二进制数据和接口调试。",
      "Convert hexadecimal bytes to Base64 or decode Base64 to hex. Includes UTF-8 text support and byte counts."
    ],
    html: [
      `<h2>按字节转换</h2><p>输入 <code>01 02 FF</code> 会得到 <code>AQL/</code>。每两个十六进制字符代表一个字节。也可以输入 <code>0x01, 0x02, 0xFF</code>。</p>
       <p>点「交换格式」可把转换结果作为反向转换的输入。输入普通文字时，请选择「文本 UTF-8」。</p>`,
      `<h2>Convert raw bytes</h2><p>Enter <code>01 02 FF</code> to get <code>AQL/</code>. Each pair of hex digits represents one byte. Input such as <code>0x01, 0x02, 0xFF</code> works as well.</p>
       <p>Use Swap formats to feed the current result into the reverse conversion. For plain text, choose UTF-8 text as the input format.</p>`
    ],
    related: ["modbus-crc16", "serial-console"]
  },
  {
    slug: "dahua-intercom-installation",
    kind: "tutorial",
    cover: { src: "/assets/guides/doorvto-installed.jpg", width: 1062, height: 738 },
    title: ["大华楼宇对讲安装指南：doorVto 模块配网与验收", "Dahua Intercom Installation with doorVto"],
    description: [
      "面向已确认兼容的大华网络楼宇对讲。介绍 doorVto 模块的安装准备、家庭 Wi-Fi 上联、双网口隔离、DHCP 排查和现场验收。",
      "Install a doorVto module on a confirmed compatible Dahua IP intercom. Check power, configure the Wi-Fi uplink, isolate the networks, and verify operation."
    ],
    html: [
      `<h2>安装前核对室内机和门口机</h2>
       <p>doorVto 是适配大华网络楼宇对讲的第三方模块。先记录本户室内机（VTH）的完整型号和固件版本，由物业或安装人员核对门口机（VTO）型号、接口制式、供电和兼容性。不同型号可能使用以太网、专用二线接口或不同的供电方式，端口与电源规格以对应型号的手册和模块随箱资料为准。</p>
       <p>安装前拍照记录本户原接线，并现场确认原室内机的响铃、画面、通话和正常开锁功能，方便改造后逐项对照。公共设备与线路由物业或安装人员处理。<a href="https://dahuawiki.com/Video_Intercom/SIP_2.0/Stand_Alone_VTH_and_VTO_Setup">大华 VTO 与 VTH 配置参考</a> · <a href="https://www.dahuasecurity.com/products/Discontinued-Products/Video-Intercoms/VTO2202F-P-S2">大华型号与供电规格示例</a></p>
       ${guideFigure("doorvto-installed", 1062, 738, "zh-CN", "模块安装实拍。接线位置以设备和随箱标签为准。")}
       <h2>先配家庭 Wi-Fi，再接入本户线路</h2>
       <ol>
         <li>按随箱说明给模块供电。待管理热点出现后，用手机或电脑接入热点，再打开随箱资料提供的管理页面。</li>
         <li>按模块界面选择家庭 2.4 GHz Wi-Fi，保存后查看上联是否关联并获得 IPv4 地址。记录上联地址，方便从家庭网络侧管理。</li>
         <li>按随箱说明和安装方提供的本户参数完成配置，并核对双网口隔离。两只网口用于本户门禁线路透传，家庭网络经 Wi-Fi 上联。门禁侧维持原有地址规划，由各自网络管理地址分配。</li>
         <li>由安装人员断开本户相关设备供电，按原接线照片和随箱端口标签完成插接。检查连接牢靠、供电线束与金属件间的绝缘，再恢复供电。</li>
       </ol>
       ${guideFigure("doorvto-wifi", 1020, 502, "zh-CN", "在配网页搜索家庭 Wi-Fi。页面底部可进入高级无线设置。")}
       ${guideFigure("doorvto-isolation", 1176, 430, "zh-CN", "双网口隔离配置界面示例，画面为隔离已启用状态。")}
       <h2>长时间拿不到 IP，先查无线关联</h2>
       <p>打开配网页底部的「高级无线设置」，找到家庭 Wi-Fi 对应的客户端上联项。管理热点已启用时，仍应单独核对客户端的关联和 IPv4 状态。界面显示接口列表时，可到「网络 → 接口」交叉确认。</p>
       <ul>
         <li><strong>客户端未关联。</strong> 检查是否选中了正确的 2.4 GHz 网络，再核对密码、信号和加密方式。</li>
         <li><strong>已关联但没有 IPv4。</strong> 确认家庭路由器开启 DHCP，且地址池还有可用地址。</li>
         <li><strong>已有 IPv4，但配网页仍在等待。</strong> 先刷新状态，再从同一家庭网络核对管理页是否可达。需要联网的功能另行测试。</li>
       </ul>
       <p><a href="https://openwrt.org/docs/guide-user/network/network_configuration">OpenWrt 网络接口参考</a></p>
       <h2>通电后的验收顺序</h2>
       <ol>
         <li>从门口机呼叫本户，确认原室内机正常响铃、显示画面并能双向通话。</li>
         <li>由住户或安装人员通过原室内机执行一次正常开锁，在现场确认门锁动作。</li>
         <li>如已启用来访提醒，核对呼叫时间及对应门口机。重新上电后重复测试，确认模块和原室内机恢复正常。</li>
       </ol>
       <p>验收通过后再固定模块并合盖。若原机功能异常，先请安装人员恢复本户原接线并复测，再检查模块接线和参数。</p>`,
      `<h2>Check the indoor monitor and door station</h2>
       <p>doorVto is a third-party module for compatible Dahua IP intercoms. Record the exact model and firmware of the indoor monitor (VTH). Ask building management or the installer to verify the door station (VTO), interface, power requirements, and compatibility. Models can use Ethernet, dedicated two-wire interfaces, or different power arrangements. Check the manuals for the exact devices and the module’s installation instructions.</p>
       <p>Photograph the original wiring for your unit. Test ringing, video, two-way audio, and normal unlock before installation so you have a baseline. Leave shared equipment and wiring to building management or its installer. <a href="https://dahuawiki.com/Video_Intercom/SIP_2.0/Stand_Alone_VTH_and_VTO_Setup">Dahua VTO and VTH setup reference</a> · <a href="https://www.dahuasecurity.com/products/Discontinued-Products/Video-Intercoms/VTO2202F-P-S2">Dahua model and power specification example</a></p>
       ${guideFigure("doorvto-installed", 1062, 738, "en", "Installed module. Follow the labels on your device and wiring harness.")}
       <h2>Set up home Wi-Fi before connecting the intercom line</h2>
       <ol>
         <li>Power the module as directed. When its setup hotspot appears, join it from a phone or computer and open the management page listed in the supplied instructions.</li>
         <li>Select your home 2.4 GHz Wi-Fi network. Check that the wireless client associates and obtains an IPv4 address. Record the uplink address for management from the home network.</li>
         <li>Use the supplied instructions and the settings provided by your installer for your unit. Check dual-port isolation. The two wired ports pass through the unit’s intercom line. Home network access uses the Wi-Fi uplink. Keep address assignment for each network under its existing administrator.</li>
         <li>Have the installer disconnect power to the equipment serving your unit before connecting the module. Follow the original wiring photo and the labels provided with the module. Verify that connections are secure and the power harness is insulated from metalwork before restoring power.</li>
       </ol>
       ${guideFigure("doorvto-wifi", 1020, 502, "en", "Scan for your home Wi-Fi. Advanced Wireless Settings is at the bottom of the page.")}
       ${guideFigure("doorvto-isolation", 1176, 430, "en", "The dual-port isolation settings screen, with isolation enabled.")}
       <h2>Check wireless association if the module cannot get an IP address</h2>
       <p>Open Advanced Wireless Settings from the setup page and find the client uplink for your home Wi-Fi. Check its association and IPv4 status separately from the module’s setup hotspot. Cross-check the IPv4 address in Network → Interfaces if that view is available.</p>
       <ul>
         <li><strong>Client has not associated.</strong> Check the selected 2.4 GHz network, credentials, signal strength, and encryption settings.</li>
         <li><strong>Client has associated without an IPv4 address.</strong> Check that DHCP is enabled on the home router and that its address pool has space.</li>
         <li><strong>IPv4 is present, but setup still shows a pending connection.</strong> Refresh the status and check whether the management page is reachable from the same home network. Test internet-dependent features separately.</li>
       </ul>
       <p><a href="https://openwrt.org/docs/guide-user/network/network_configuration">OpenWrt network interface reference</a></p>
       <h2>Verify operation after powering up</h2>
       <ol>
         <li>Call your unit from the door station. Verify that the original indoor monitor rings, shows video, and supports two-way audio.</li>
         <li>Have the resident or installer use the original indoor monitor to unlock the door and verify the lock action in person.</li>
         <li>If visitor notifications are enabled, check the call time and the corresponding door station. Repeat the checks after a power cycle.</li>
       </ol>
       <p>Secure the module and close the enclosure after testing. If the original intercom stops working correctly, have the installer restore and retest the original wiring before troubleshooting the module.</p>`
    ]
  },
  {
    slug: "esp32-serial-logs",
    kind: "tutorial",
    title: ["ESP32 串口日志被拆成多段怎么办", "How to Fix Fragmented ESP32 Serial Logs"],
    description: [
      "区分 ESP32 串口日志分块、乱码和内容缺失，按现象排查浏览器接收合并间隔和波特率。",
      "Tell fragmented ESP32 serial logs apart from garbled or missing data, and adjust the browser console’s receive interval."
    ],
    html: [
      `<h2>先看拆开的片段能否拼回原文</h2>
       <p>如果相邻记录看起来像 <code>[BOOT] Wi</code> 和 <code>Fi ready</code>，拼起来还是完整的 <code>[BOOT] WiFi ready</code>，通常是浏览器把连续字节分成了几次读取。一次读取的边界可以落在单词或换行中间。</p>
       <pre><code>RX  [BOOT] Wi
RX  Fi ready
<mark>[BOOT] WiFi ready</mark></code></pre>
       <h2>从 20 ms 开始调接收合并间隔</h2>
       <ol><li>连接设备，在文本模式观察一段重复输出。</li><li>从默认的 <code>20 ms</code> 开始。分段仍多时试 <code>50 ms</code>，再视情况试 <code>100 ms</code>。</li><li>想观察每次读取的分块时选 <code>0 ms</code>。做二进制排查时切到 HEX。时间间隔用于合并显示。</li></ol>
       <h2>乱码和缺字分开查</h2>
       <p>字符大量变形时，先核对固件与工具的波特率、数据位、停止位和校验位。若片段拼起来仍缺字，先关闭其他占用同一端口的终端，再用固定长度的重复输出对照 HEX 和接收字节计数。</p>
       <p><a href="https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API">Web Serial API 文档</a></p>`,
      `<h2>Check whether adjacent chunks reconstruct the log</h2>
       <p>If two rows read <code>[BOOT] Wi</code> and <code>Fi ready</code>, together they still form <code>[BOOT] WiFi ready</code>. The browser can deliver a byte stream in chunks whose boundaries fall inside words or line endings.</p>
       <pre><code>RX  [BOOT] Wi
RX  Fi ready
<mark>[BOOT] WiFi ready</mark></code></pre>
       <h2>Start with a 20 ms receive merge interval</h2>
       <ol><li>Connect the board and watch a repeatable message in text mode.</li><li>Start at the default <code>20 ms</code>. If the display still splits the message, try <code>50 ms</code> and then <code>100 ms</code> if needed.</li><li>Choose <code>0 ms</code> to see individual reads and switch to hex for binary debugging. The interval only groups the display.</li></ol>
       <h2>Check garbled and missing bytes separately</h2>
       <p>If many characters are garbled, match the baud rate, data bits, stop bits, and parity to the firmware. If bytes are missing after reassembly, close competing serial terminals and compare repeated, fixed-length output against the hex display and received-byte count.</p>
       <p><a href="https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API">Web Serial API documentation</a></p>`
    ],
    related: ["serial-console", "hex-to-base64"]
  },
  {
    slug: "modbus-rtu-crc-byte-order",
    kind: "tutorial",
    title: ["Modbus RTU 的 CRC 为什么低字节先发", "Modbus RTU CRC Byte Order Explained"],
    description: [
      "用一条读取保持寄存器的报文说明 CRC 寄存器值、线路发送顺序和常见校验错误。",
      "Use a read-holding-registers frame to understand the CRC register value, wire order, and common checksum errors."
    ],
    html: [
      `<h2>同一个 CRC 有两种写法</h2>
       <p>对 <code>01 03 00 00 00 0A</code> 计算 CRC-16/MODBUS，寄存器值是 <code>0xCDC5</code>。Modbus RTU 规定 CRC 字段先发低字节，因此线路末尾是 <code>C5 CD</code>。</p>
       <pre><code>01 03 00 00 00 0A <mark>C5 CD</mark></code></pre>
       <h2>排查 CRC 校验失败</h2>
       <ol><li>把从站地址、功能码和数据放入计算器。已收到的 CRC 不参与这次重算。</li><li>使用 CRC-16/MODBUS，初始值 <code>0xFFFF</code>，按低位右移实现时使用 <code>0xA001</code>。</li><li>比对报文最后两个字节。串口工具请选择 HEX 发送，文本模式会把输入当成字符发送。</li></ol>
       <p><a href="https://www.modbus.org/docs/Modbus_over_serial_line_V1.pdf#page=14">Modbus 串行线路规范</a></p>`,
      `<h2>One CRC, two representations</h2>
       <p>CRC-16/MODBUS gives a register value of <code>0xCDC5</code> for <code>01 03 00 00 00 0A</code>. Modbus RTU sends the low byte of the CRC first, so the final bytes on the wire are <code>C5 CD</code>.</p>
       <pre><code>01 03 00 00 00 0A <mark>C5 CD</mark></code></pre>
       <h2>Diagnose a checksum mismatch</h2>
       <ol><li>Enter the device address, function code, and data into the calculator. Leave the received CRC out of this calculation.</li><li>Use CRC-16/MODBUS with init <code>0xFFFF</code> and <code>0xA001</code> for the reflected, right-shifting implementation.</li><li>Compare the final two bytes. To send this frame from a serial console, choose hex mode so the console sends bytes instead of text characters.</li></ol>
       <p><a href="https://www.modbus.org/docs/Modbus_over_serial_line_V1.pdf#page=14">Modbus serial line specification</a></p>`
    ],
    related: ["modbus-crc16", "serial-console"]
  },
  {
    slug: "privacy",
    title: ["隐私说明", "Privacy"],
    description: ["了解 Toolbox 如何在浏览器内处理数据及保存偏好。", "Learn how Toolbox handles data and stores preferences in your browser."],
    html: [
      `<h2>工具数据和串口权限</h2>
       <p>工具的输入、选择的文件和串口数据在浏览器内处理。网站代码不会将这些内容上传。串口访问需要你在浏览器弹窗内授权，使用后可断开串口或在浏览器的站点设置中撤销权限。</p>
       <h2>浏览器存储</h2>
       <p>语言、收藏、最近访问、自定义工具、访问计数和串口接收间隔保存在浏览器。这些设置可以通过清除本站的网站数据移除。工具主动导出的文件保存到你指定的位置。</p>
       <h2>页面请求</h2>
       <p>本站由 GitHub Pages 托管。部分工具页从 UNPKG 加载图标脚本，正常的资源请求可能向这些服务提供 IP 地址等网络信息。点击第三方链接后，适用相应服务的隐私政策。</p>
       <p><a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub 隐私声明</a> · <a href="https://github.com/hitCoding/toolbox/issues">联系项目维护者</a></p>`,
      `<h2>Tool data and serial access</h2>
       <p>Tool inputs, selected files, and serial data are processed in your browser. The site code does not upload them. Serial access requires permission in the browser. You can disconnect or revoke access in your browser’s site settings.</p>
       <h2>Browser storage</h2>
       <p>Language, favorites, recent visits, custom tools, visit counts, and the receive merge interval are stored in your browser. Clear the site’s browser data to remove them. Exports are saved where you choose.</p>
       <h2>Page requests</h2>
       <p>GitHub Pages hosts this site. Some pages load icons from UNPKG. Ordinary resource requests can provide those services with network information such as an IP address. External links are subject to their own services’ privacy policies.</p>
       <p><a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub privacy statement</a> · <a href="https://github.com/hitCoding/toolbox/issues">Contact the maintainers</a></p>`
    ]
  }
];
