# Toolbox

一个个人工具导航工作台。在线工具在浏览器中运行，静态构建只需 Node.js 22 或更新版本。

## 功能

- 搜索与分类筛选
- 收藏、最近访问和访问统计
- 网格 / 列表视图
- 添加自定义工具并保存在浏览器本地
- 导出个人配置
- 响应式移动端布局

## 本地运行

```bash
node scripts/build.mjs
python3 -m http.server 4173 --directory _site
```

访问 <http://localhost:4173>。

## 发布

将仓库推送到 GitHub，在仓库 **Settings → Pages → Build and deployment** 中将 Source 设为 **GitHub Actions**。之后每次推送到 `main` 或 `master` 都会自动发布。

线上地址为 <https://tool.dotskill.site/>。工具和教程的中英文元数据与正文维护在 `scripts/content.mjs`，构建时输出两种语言的 HTML、`sitemap.xml` 和 `robots.txt`。

## 搜索收录与广告

- 在 [Google Search Console](https://search.google.com/search-console/) 添加网址前缀 `https://tool.dotskill.site/`。使用 HTML 文件验证时，将 Google 提供的验证文件放到仓库根目录。它会随站点发布。验证后提交 `https://tool.dotskill.site/sitemap.xml`。
- [AdSense](https://www.google.com/adsense/) 的「网站」中添加 `dotskill.site`，使用后台给出的专属资料完成验证和审核。按后台说明配置根域的 `ads.txt`，根域的文件由根域托管方提供。
- 审核通过并配置隐私披露及适用的同意设置后，可在 `scripts/build.mjs` 标出的教程正文下方位置插入后台提供的手动广告单元。更新 `scripts/content.mjs` 中的中英文隐私说明以反映实际广告配置。
