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
    slug: "parts-workbench-guide",
    kind: "tutorial",
    title: ["电子物料管理教程：用料格整理库存与项目 BOM", "Electronic Parts Management with Parts Workbench"],
    description: [
      "从本地安装料格开始，建立收纳盒与器件档案，导入立创订单、验收入库，再用嘉立创 EDA BOM 核料和打印找料位置图。附 Docker 部署与备份方法。",
      "Set up Parts Workbench, organize storage boxes, receive LCSC orders, match an EasyEDA BOM, and print picking maps. Includes Docker setup and backups."
    ],
    html: [
      `<h2>料格能解决什么问题</h2>
       <p>电子元件越来越多，常见的问题是买过却找不到、重复采购，或者焊板前拿着 BOM 逐个翻料盒。「料格」把器件档案、实物库存和项目用料连接起来：先记录元件放在哪个盒格，再根据 BOM 生成缺料清单和找料位置图。</p>
       <p><a href="https://github.com/hitCoding/parts-workbench">查看料格项目源码与 README</a>。这是可自行部署的电子物料工作台，使用 Vue 3、FastAPI 和 SQLite。数据保存在运行服务的电脑或服务器上；本页介绍部署和使用流程，在线工具站不保存你的库存。</p>
       <h2>第一步：在本机安装并启动</h2>
       <p>准备 Git、Python 3.11 或更新版本、uv，以及 Node.js 20.19+ 或 22.12+。以下命令适用于 macOS / Linux 终端；首次启动需要联网安装依赖并构建页面。</p>
       <pre><code>git clone https://github.com/hitCoding/parts-workbench.git
cd parts-workbench
./run.sh</code></pre>
       <p>打开 <code>http://127.0.0.1:8765</code>，创建首个管理员账号，密码至少 10 个字符。macOS 也可以双击项目中的 <code>start.command</code>。空库可以选择「载入示例数据」先熟悉操作，再整理真实库存。</p>
       <p>如果端口被占用，改用 <code>PARTS_PORT=8767 ./run.sh</code>，访问地址也相应改为 <code>http://127.0.0.1:8767</code>。关闭终端或按 Ctrl+C 会停止服务。</p>
       <h2>第二步：让盒格编号对应实物</h2>
       <ol>
         <li>先给实物盒贴上盒号，例如电阻盒 <code>R01</code>、电容盒 <code>C01</code>。在工作台新建同名盒子，按实际收纳盒填写行列数；创建后行列固定。</li>
         <li>格号自动生成，如 <code>A1</code>、<code>A2</code>。保持软件布局与实物方向一致，避免取料时左右颠倒。</li>
         <li>填写器件类别、完整型号、数值、封装、关键参数和商城编号。零散器件可在「采购与入库」使用「手动入库」，选择新器件入库或已有器件补货。</li>
       </ol>
       <p>一个格子只存一种器件，同一种器件可以分放多个格子。数量可记录为精确、估算或未知；项目占用和领料依赖精确库存，拿不准时先盘点。比如 <code>10kΩ / 0603 / 1%</code> 与其他精度或封装的电阻应分别核对，不能只凭“10k”混放。</p>
       <h2>第三步：导入立创订单并验收入库</h2>
       <p>从商城导出订单详情文件，在「采购与入库」选择「导入立创订单」，上传 XLS、XLSX 或 CSV。核对订单号、商品名称、完整型号、数量和参数，检查预览后确认导入。</p>
       <p><strong>导入订单只建立采购记录和器件档案，不增加现货库存。</strong> 到货后再点击「验收此订单」，勾选本次实际到货项，填写数量并指定盒格，确认后才入库。分批到货就分批验收。</p>
       <p>批量整理时可按类别分配格子：盒名包含对应类别，例如“贴片电阻”“贴片电容”。也可以选择具体盒子按顺序分配，保存前仍应对照实物。需要修正已导入订单时使用「编辑订单」；已经入库的数量或位置有误时使用「修改验收」，避免另建一笔入库造成重复计数。</p>
       <h2>第四步：导入 BOM，核对匹配和缺料</h2>
       <ol>
         <li>进入「项目与 BOM」，导入立创 / 嘉立创 EDA 导出的 XLSX、XLS 或 CSV。检查列映射和预览，确认型号、位号、封装及商城编号。</li>
         <li><code>Quantity</code> 按单板用量处理，制作板数另外填写。例如单板需要 4 个电阻、制作 3 块板，总需求就是 12 个。</li>
         <li>自动匹配优先使用商城编号；没有命中时再检查完整型号或阻容感规格。逐条查看差异提示、未匹配原因和备选器件，必要时人工确认。</li>
         <li>将不焊接的器件设为「不贴装」，自备或样品设为「外部自备 / 样品」并注明来源。它们不参与库存扣减或缺料采购建议。</li>
       </ol>
       <p>型号相近不代表可以互换，电容耐压更高也不会被程序自动认定为替代料。参数冲突需要结合设计核对。估算或未知数量先盘点，在途采购先验收；它们不能直接当成可用的精确库存。</p>
       <h2>第五步：打印位置图，再占用和领料</h2>
       <p>在项目中打开「位置清单」查看按盒号、格子排列的器件、位号和建议取料数，支持 CSV 导出和打印。点击「打印位置图」，可按实际盒格布局高亮本项目需要的格子，使用 A4 横向打印或保存 PDF，拿着图到实物盒找料。</p>
       <p>未匹配、缺料或待盘点时，确认提示后仍可输出已知位置，待处理项会保留在清单中。<strong>打印清单不会占用或扣减库存。</strong> 所有需要库存取料的行核对完成且数量充足后，先占用以避免其他项目重复分配，再确认领料完成扣减。</p>
       <p>例如某器件精确库存为 20 个，本项目需要 12 个：占用后实际库存仍为 20，其他项目可用量减少；领料后库存才变为 8。已领料项目不能重复领料，具体变动可在流水中核对。</p>
       <h2>可选：用 Docker 部署到常开设备</h2>
       <p>需要长期运行时，可在安装了 Docker 和 Compose 的机器上克隆项目，然后执行：</p>
       <pre><code>cd parts-workbench
cp .env.example .env
# 先编辑 .env，将 PARTS_SETUP_TOKEN 换成自己的随机长口令
docker compose up --build -d</code></pre>
       <p>默认只绑定本机 <code>127.0.0.1:8765</code>，首次创建管理员需输入配置的初始化口令。局域网访问时，将 <code>PARTS_BIND</code> 改为 <code>0.0.0.0</code>，把服务机器的实际 IP 加入 <code>PARTS_ALLOWED_HOSTS</code>，修改后重新执行 Compose 启动命令。手机访问该机器的 IP 和端口。</p>
       <p>HTTP 使用 <code>PARTS_SECURE_COOKIE=0</code>；通过 HTTPS 反向代理访问时设为 <code>1</code>，并把实际域名加入主机白名单。仓库提供 <a href="https://github.com/hitCoding/parts-workbench/blob/main/docs/Caddyfile.example">Caddy 配置示例</a>。手机实时扫码需要 HTTPS；HTTP 局域网可使用拍照或图片识码。</p>
       <p>数据保存在 <code>parts-store</code> 命名卷中。不要用 <code>docker compose down -v</code> 做日常停止，它会删除数据卷。具体部署配置与版本变化以项目 README 为准。</p>
       <h2>备份、恢复与多人使用</h2>
       <p>在「数据与备份」下载 SQLite 快照，并定期复制到其他设备。常规本机运行时主库是 <code>data/inventory.sqlite3</code>，自动快照位于 <code>backups/</code>。图片和 PDF 附件存储在数据库内，会随备份一起携带。</p>
       <p>恢复前先预览并备份当前数据：恢复会替换当前业务数据和附件，保留当前账号、会话及审计；换新机器时先创建管理员，再导入备份。备份文件包含密码哈希，应妥善保存。</p>
       <p>多人使用时连接同一个服务，管理员可添加编辑者或只读成员。当前权限作用于整个工作台，不提供多工作室独立隔离，也不支持多台设备离线修改后自动合并。数据库应放在服务机器的本地磁盘，不要让多台电脑通过共享目录直接写同一个数据库。</p>
       <h2>完成一次小项目练习</h2>
       <p>先用一个收纳盒和一张小 BOM 跑通：建盒 → 录入或订单验收 → 匹配 BOM → 打印位置图 → 占用与领料 → 检查流水 → 下载备份。确认实物位置、库存数量和项目用量一致后，再逐步整理剩余物料。</p>
       <p><a href="https://github.com/hitCoding/parts-workbench">项目源码与完整使用说明</a> · <a href="https://github.com/hitCoding/parts-workbench/issues">问题反馈</a></p>`,
      `<h2>What Parts Workbench does</h2>
       <p>Parts Workbench connects electronic component records, physical storage locations, and project requirements. Record where each part lives, then use a bill of materials (BOM) to identify shortages and print a picking map before assembling a board.</p>
       <p><a href="https://github.com/hitCoding/parts-workbench">Browse the source and README</a>. The application uses Vue 3, FastAPI, and SQLite and runs on your own computer or server. This Toolbox page is a guide; it does not store your inventory.</p>
       <h2>Step 1: Install and run locally</h2>
       <p>Install Git, Python 3.11 or later, uv, and Node.js 20.19+ or 22.12+. Run these commands in a macOS or Linux terminal. The first launch needs internet access to install dependencies and build the interface.</p>
       <pre><code>git clone https://github.com/hitCoding/parts-workbench.git
cd parts-workbench
./run.sh</code></pre>
       <p>Open <code>http://127.0.0.1:8765</code> and create the first administrator with a password of at least 10 characters. On macOS, you can also double-click <code>start.command</code>. An empty database offers optional sample data for learning the workflow.</p>
       <p>If the port is busy, run <code>PARTS_PORT=8767 ./run.sh</code> and open <code>http://127.0.0.1:8767</code>. Closing the terminal or pressing Ctrl+C stops the service.</p>
       <h2>Step 2: Match storage locations to physical boxes</h2>
       <ol>
         <li>Label physical boxes with identifiers such as <code>R01</code> for resistors and <code>C01</code> for capacitors. Create matching boxes in the app with the correct row and column counts, which are fixed after creation.</li>
         <li>Cells receive identifiers such as <code>A1</code> and <code>A2</code>. Keep the physical box orientation consistent with the screen.</li>
         <li>Record the category, full model, value, package, specifications, and supplier part number. For loose parts, use manual receiving under the purchasing section to create a new component or replenish an existing one.</li>
       </ol>
       <p>A cell holds one component type; a component can occupy several cells. Quantities may be exact, estimated, or unknown. Reservations and issuing use exact stock, so count uncertain quantities first. Check package and tolerance as well as nominal value before grouping resistors together.</p>
       <h2>Step 3: Import an LCSC order and receive parts</h2>
       <p>Export an order detail file from LCSC and select the LCSC order import in the purchasing section. Upload XLS, XLSX, or CSV, review the order number, full models, quantities, and specifications, then confirm the preview.</p>
       <p><strong>Importing an order creates purchasing records and component records; it does not increase physical stock.</strong> Once the delivery arrives, open order receiving, select the delivered items, enter actual quantities, and assign cells. Confirm receiving to add inventory. Receive partial deliveries separately.</p>
       <p>Batch assignment can use category names in box names or fill a selected box in sequence. Check the proposed cells against the physical boxes. Use order editing to correct purchasing details and receipt editing to correct received quantities or locations, avoiding duplicate receiving records.</p>
       <h2>Step 4: Import a BOM and review matches</h2>
       <ol>
         <li>Open projects and BOMs, then import an XLSX, XLS, or CSV exported from EasyEDA / JLC EDA. Review column mapping, models, reference designators, packages, and supplier part numbers.</li>
         <li><code>Quantity</code> means usage per board. Enter the board count separately: four resistors per board across three boards requires twelve resistors.</li>
         <li>Automatic matching prioritizes supplier part numbers, then checks full models or passive component specifications when appropriate. Review differences, unresolved matches, and alternatives before confirming manually.</li>
         <li>Mark unpopulated components as do not populate, and externally supplied parts or samples accordingly. These rows do not consume inventory or generate purchasing suggestions for stock shortages.</li>
       </ol>
       <p>Similar model names do not establish interchangeability. A higher voltage rating is not automatically accepted as a substitute. Review conflicting requirements against the design. Count estimated or unknown stock, and receive deliveries before treating them as available exact inventory.</p>
       <h2>Step 5: Print a picking map, reserve, and issue</h2>
       <p>Open the location list to see components, reference designators, and suggested picking quantities sorted by box and cell. Export CSV or print it. The picking map highlights required cells in the actual box layout and supports A4 landscape printing or saving as PDF.</p>
       <p>You can acknowledge unresolved matches, shortages, or pending counts and still print known locations; unresolved items remain listed. <strong>Printing does not reserve or deduct stock.</strong> Once every row requiring stock has sufficient verified inventory, reserve the components to avoid allocation to another project, then confirm issuing to deduct them.</p>
       <p>For example, reserving twelve out of twenty components leaves physical stock at twenty while reducing availability for other projects. Issuing the twelve reduces stock to eight. A project cannot issue twice; inspect inventory history to verify changes.</p>
       <h2>Optional: Deploy with Docker</h2>
       <p>For an always-on installation, clone the repository on a machine with Docker and Compose, then run:</p>
       <pre><code>cd parts-workbench
cp .env.example .env
# Edit .env first: replace PARTS_SETUP_TOKEN with your own long random token
docker compose up --build -d</code></pre>
       <p>The default binding is local only at <code>127.0.0.1:8765</code>. Creating the first administrator requires the configured setup token. For LAN access, set <code>PARTS_BIND=0.0.0.0</code>, add the server's actual IP to <code>PARTS_ALLOWED_HOSTS</code>, and rerun the Compose start command. Open that IP and port from your phone.</p>
       <p>Use <code>PARTS_SECURE_COOKIE=0</code> over HTTP. For an HTTPS reverse proxy, set it to <code>1</code> and add the actual domain to the allowed hosts. See the repository's <a href="https://github.com/hitCoding/parts-workbench/blob/main/docs/Caddyfile.example">Caddy example</a>. Live phone camera scanning requires HTTPS; LAN HTTP supports photo or image scanning.</p>
       <p>Data lives in the <code>parts-store</code> named volume. Do not use <code>docker compose down -v</code> for routine shutdown because it removes the data volume. Check the project README for deployment details and version changes.</p>
       <h2>Backups, restoration, and shared access</h2>
       <p>Download SQLite snapshots from the data and backup section and regularly copy them to another device. A standard local installation stores the database at <code>data/inventory.sqlite3</code> and snapshots in <code>backups/</code>. Images and PDF attachments are stored inside the database and travel with backups.</p>
       <p>Preview a restore and back up current data first. Restoration replaces business data and attachments while preserving current accounts, sessions, and audit records. On a new machine, create an administrator before importing a backup. Backup files contain password hashes and should be stored securely.</p>
       <p>For shared access, connect everyone to the same service. Administrators can add editors or read-only members. Permissions apply to the entire workbench; separate studio isolation and merging offline edits from multiple devices are not supported. Keep SQLite on the server's local disk rather than letting multiple computers write it through a shared folder.</p>
       <h2>Try one small project first</h2>
       <p>Start with one box and a short BOM: create the box, receive parts, review BOM matches, print the picking map, reserve and issue parts, check inventory history, and download a backup. Verify locations and quantities before expanding to the rest of your collection.</p>
       <p><a href="https://github.com/hitCoding/parts-workbench">Source and full documentation</a> · <a href="https://github.com/hitCoding/parts-workbench/issues">Report an issue</a></p>`
    ]
  },
  {
    slug: "dahua-intercom-installation",
    kind: "tutorial",
    cover: { src: "/assets/guides/doorvto-kit.jpg", width: 658, height: 370 },
    title: ["大华楼宇对讲安装指南：doorVto 模块配网与验收", "Dahua Intercom Installation with doorVto"],
    description: [
      "面向已确认兼容的大华网络楼宇对讲。介绍 doorVto 模块的安装准备、家庭 Wi-Fi 上联、双网口隔离、DHCP 排查和现场验收。",
      "Install a doorVto module on a confirmed compatible Dahua IP intercom. Check power, configure the Wi-Fi uplink, isolate the networks, and verify operation."
    ],
    html: [
      `<h2>安装前核对室内机和门口机</h2>
       <p>doorVto 是适配大华网络楼宇对讲的第三方模块。先记录本户室内机（VTH）的完整型号和固件版本，由物业或安装人员核对门口机（VTO）型号、接口制式、供电和兼容性。不同型号可能使用以太网、专用二线接口或不同的供电方式，端口与电源规格以对应型号的手册和模块随箱资料为准。</p>
       <p>安装前拍照记录本户原接线，并现场确认原室内机的响铃、画面、通话和正常开锁功能，方便改造后逐项对照。公共设备与线路由物业或安装人员处理。<a href="https://dahuawiki.com/Video_Intercom/SIP_2.0/Stand_Alone_VTH_and_VTO_Setup">大华 VTO 与 VTH 配置参考</a> · <a href="https://www.dahuasecurity.com/products/Discontinued-Products/Video-Intercoms/VTO2202F-P-S2">大华型号与供电规格示例</a></p>
       ${guideFigure("doorvto-kit", 658, 370, "zh-CN", "安装手册中的模块和预接线束示意。配件以实物为准。")}
       <h2>通电启动与家庭 Wi-Fi 配网</h2>
       <ol>
         <li>按随箱说明给模块供电。待管理热点出现后，用手机或电脑接入热点，再打开随箱资料提供的管理页面。</li>
         <li>进入「服务 → Wi-Fi 配网」，点击「搜索网络」，选择家里的 2.4 GHz Wi-Fi，再按提示连接。扫描期间管理热点可能短暂中断，恢复后可继续查看结果。</li>
         <li>看到「连接成功」后，记录页面中的上联 IPv4 地址，再点「完成，进入门禁管理」。</li>
       </ol>
       ${guideFigure("doorvto-wifi-menu", 1028, 358, "zh-CN", "管理页面的 Wi-Fi 配网入口位于「服务」菜单。")}
       ${guideFigure("doorvto-wifi", 1020, 502, "zh-CN", "在配网页搜索家庭 Wi-Fi。页面底部可进入高级无线设置。")}
       <h2>核对并保存本户设备资料</h2>
       <ul>
         <li><strong>室内机。</strong> 在「门禁管理 → 基础与室内机」按安装方提供的本户资料核对并保存。先核对原机的完整型号和固件版本。</li>
         <li><strong>门口机。</strong> 由物业或安装人员确认各入口与门口机的对应关系，再检查「室外门口机」中的记录。现场呼叫时逐个核对入口。</li>
       </ul>
       <h2>配置双网口隔离</h2>
       <p>家庭 Wi-Fi 已连接、且仍能从 Wi-Fi 打开模块管理页时，进入「门禁管理 → 最后配置网口」，按随箱说明完成双网口隔离。配置后通过 Wi-Fi 重新进入管理页，核对隔离状态。</p>
       <p class="guide-note"><strong>网络分工</strong><br>两个有线口用于本户对讲线路透传，管理和上联使用 Wi-Fi。门禁侧沿用原来的网络规划。</p>
       ${guideFigure("doorvto-isolation", 1176, 430, "zh-CN", "双网口隔离配置界面示例，画面为隔离已启用状态。")}
       <h2>配置完成后断电插接</h2>
       <p>由安装人员断开本户相关设备供电，按原接线照片和随箱接口标签插接。检查插头是否到位、线束有无拉扯，以及供电线束与金属件间的绝缘。先保持可检查状态，恢复供电后等待设备启动。</p>
       ${guideFigure("doorvto-installed", 1062, 738, "zh-CN", "模块安装实拍。接线位置以设备和随箱标签为准。")}
       <h2>上电后的现场验收</h2>
       <dl class="guide-checklist">
         <div><dt>本户呼叫</dt><dd>由现场人员从实际使用的入口呼叫本户，验证原室内机响铃、入口对应关系、画面和双向通话。</dd></div>
         <div><dt>原有功能</dt><dd>由住户或安装人员使用原室内机完成常规验收。如已启用来访提醒，核对通知时间与对应入口。</dd></div>
         <div><dt>重启和合盖</dt><dd>重启后复测原室内机、模块管理和已启用的功能。验收通过后固定模块，合盖后再复测一次。</dd></div>
       </dl>
       <p>如果原机功能异常，请安装人员恢复本户原接线并复测，再检查模块接线和配置。</p>
       <h2>长时间拿不到 IP，先查无线关联</h2>
       <p>打开配网页底部的「高级无线设置」，找到家庭 Wi-Fi 对应的客户端上联项。管理热点已启用时，仍应单独核对客户端的关联和 IPv4 状态。界面显示接口列表时，可到「网络 → 接口」交叉确认。</p>
       <ul>
         <li><strong>客户端未关联。</strong> 检查是否选中了正确的 2.4 GHz 网络，再核对密码、信号和加密方式。</li>
         <li><strong>已关联但没有 IPv4。</strong> 确认家庭路由器开启 DHCP，且地址池还有可用地址。</li>
         <li><strong>已有 IPv4，但配网页仍在等待。</strong> 先刷新状态，再从同一家庭网络核对管理页是否可达。需要联网的功能另行测试。</li>
       </ul>
       <p><a href="https://openwrt.org/docs/guide-user/network/network_configuration">OpenWrt 网络接口参考</a></p>`,
      `<h2>Check the indoor monitor and door station</h2>
       <p>doorVto is a third-party module for compatible Dahua IP intercoms. Record the exact model and firmware of the indoor monitor (VTH). Ask building management or the installer to verify the door station (VTO), interface, power requirements, and compatibility. Models can use Ethernet, dedicated two-wire interfaces, or different power arrangements. Check the manuals for the exact devices and the module’s installation instructions.</p>
       <p>Photograph the original wiring for your unit. Test ringing, video, two-way audio, and normal unlock before installation so you have a baseline. Leave shared equipment and wiring to building management or its installer. <a href="https://dahuawiki.com/Video_Intercom/SIP_2.0/Stand_Alone_VTH_and_VTO_Setup">Dahua VTO and VTH setup reference</a> · <a href="https://www.dahuasecurity.com/products/Discontinued-Products/Video-Intercoms/VTO2202F-P-S2">Dahua model and power specification example</a></p>
       ${guideFigure("doorvto-kit", 658, 370, "en", "Modules and pre-connected harnesses shown in the manual. Check the parts supplied with your unit.")}
       <h2>Power up and connect to home Wi-Fi</h2>
       <ol>
         <li>Power the module as directed. When its setup hotspot appears, join it from a phone or computer and open the management page listed in the supplied instructions.</li>
         <li>Open Services → Wi-Fi Setup, scan for networks, select your home 2.4 GHz network, and follow the prompts. The setup hotspot may briefly disconnect during the scan. Check the results once it reconnects.</li>
         <li>When the page shows a successful connection, record the uplink IPv4 address and continue to intercom management.</li>
       </ol>
       ${guideFigure("doorvto-wifi-menu", 1028, 358, "en", "The Wi-Fi Setup entry appears in the Services menu.")}
       ${guideFigure("doorvto-wifi", 1020, 502, "en", "Scan for your home Wi-Fi. Advanced Wireless Settings is at the bottom of the page.")}
       <h2>Check and save the equipment details for your unit</h2>
       <ul>
         <li><strong>Indoor monitor.</strong> Verify the original model and firmware. Check and save the settings supplied by your installer in the Basic and Indoor Monitor section.</li>
         <li><strong>Door stations.</strong> Ask building management or your installer to confirm which station serves each entrance. Check the entries in Outdoor Door Stations and confirm the mapping during on-site calls.</li>
       </ul>
       <h2>Set up dual-port isolation</h2>
       <p>After home Wi-Fi is connected and you can reach the module over Wi-Fi, open the port setup tab in Intercom Management. Follow the supplied instructions. Reopen the management page over Wi-Fi and confirm that isolation is enabled.</p>
       <p class="guide-note"><strong>Network roles</strong><br>The two wired ports pass through the unit’s intercom line. Management and uplink use Wi-Fi. Keep the existing address plan on the intercom network.</p>
       ${guideFigure("doorvto-isolation", 1176, 430, "en", "The dual-port isolation settings screen, with isolation enabled.")}
       <h2>Disconnect power before connecting the module</h2>
       <p>Have the installer disconnect power to the equipment serving your unit. Follow the original wiring photo and the supplied labels. Check that the connectors are seated, cables are free of strain, and the power harness is insulated from metalwork. Leave the connections accessible for inspection, restore power, and let the equipment start.</p>
       ${guideFigure("doorvto-installed", 1062, 738, "en", "Installed module. Follow the labels on your device and wiring harness.")}
       <h2>Verify operation on site</h2>
       <dl class="guide-checklist">
         <div><dt>Calls to your unit</dt><dd>Call from the entrances you use. Verify that the original monitor rings, identifies the correct entrance, shows video, and supports two-way audio.</dd></div>
         <div><dt>Existing functions</dt><dd>Have the resident or installer carry out the usual checks on the original monitor. If notifications are enabled, check the call time and corresponding entrance.</dd></div>
         <div><dt>Restart and final checks</dt><dd>Restart and retest the original monitor, module management, and enabled features. Secure the module once it passes, then check once more after closing the enclosure.</dd></div>
       </dl>
       <p>If the original intercom stops working correctly, have the installer restore and retest the original wiring before troubleshooting the module.</p>
       <h2>Check wireless association if the module cannot get an IP address</h2>
       <p>Open Advanced Wireless Settings from the setup page and find the client uplink for your home Wi-Fi. Check its association and IPv4 status separately from the module’s setup hotspot. Cross-check the IPv4 address in Network → Interfaces if that view is available.</p>
       <ul>
         <li><strong>Client has not associated.</strong> Check the selected 2.4 GHz network, credentials, signal strength, and encryption settings.</li>
         <li><strong>Client has associated without an IPv4 address.</strong> Check that DHCP is enabled on the home router and that its address pool has space.</li>
         <li><strong>IPv4 is present, but setup still shows a pending connection.</strong> Refresh the status and check whether the management page is reachable from the same home network. Test internet-dependent features separately.</li>
       </ul>
       <p><a href="https://openwrt.org/docs/guide-user/network/network_configuration">OpenWrt network interface reference</a></p>`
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
