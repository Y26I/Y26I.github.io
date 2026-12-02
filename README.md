# Ying Spatial Studio

Geospatial & Environmental Portfolio 的静态发布包，保留原站的页面样式、四宫格构图、项目顺序、地图查看器和版权声明。解压后可直接打开 `docs/index.html` 预览，也可以把 `docs/` 部署到 GitHub Pages。第一次发布无需安装任何软件包。

## 在现有 GitHub Pages 网站部署

1. 在现有作品集仓库备份当前发布版本。在仓库根目录上传本包的 `docs` 文件夹，保留其中的目录层级及空文件 `.nojekyll`。
2. 打开仓库的 **Settings → Pages**。在 **Build and deployment** 中选择 **Deploy from a branch**。
3. 选择存放 `docs` 的分支（通常是 `main`），选择 **/docs**，点击 **Save**。发布完成后，从同一页面的 **Visit site** 打开作品集。
4. 如果已有 Pages 链接使用分支根目录 `/(root)`，也可以保留原设置，把 `docs/` **里面的文件**放进原发布目录。保留原仓库名称和已有自定义域名配置即可沿用原网址。

只上传访客发布目录。其余目录是你的本地维护副本。GitHub 网页上传请直接选择文件或文件夹，避免把整个 ZIP 当作网页上传。使用 Git 时，包内的 `.gitignore` 默认只放行 `docs/` 及这份忽略规则；如果合并到已有仓库，请沿用现有规则并单独提交需要的发布文件。

网页已设置 `noindex, nofollow, noarchive, noimageindex`，并附带 `robots.txt`。普通 GitHub Pages 的网页可以公开访问，持有或收到转发链接的人都能查看。仓库子路径下的 `robots.txt` 无法替代域名根目录的规则，各页面都直接包含禁止索引的元数据。展示文件带有嵌入式水印，浏览器仍可以保存或截图。

[GitHub Pages 发布来源设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 作品与展示范围

| 项目 | 身份 | 地图 | 可下载 PDF |
| --- | --- | --- | --- |
| Rift Valley fever outbreak records | 2023 年课程作品及 2026 年制图重构 | 疫情记录、区域图层、非洲定位图 | 无 |
| Wildlife sightings | 使用合成观测的制图练习 | 野生动物观测符号图 | 展示版 1 份 |
| Threat distribution | 使用合成观测的制图练习 | 环境压力类别图 | 展示版 1 份 |

四宫格保留原站选用的四个视图，第五张地图可在课程项目的配图中放大。方法、软件、数据来源、贡献和局限都在相应的项目详情中。第三方来源的署名保存在图件与项目说明内。

## 私下维护与重新发布

1. 在自己电脑上保留完整解压目录，用桌面 Chrome 或 Edge 打开 `owner/index.html`，点击 **Open content folder** 并选择本包的 `content` 文件夹。
2. 在 **Brand & attribution** 中修改品牌或公开署名。可增删、更新和排序项目，上传准备展示的地图、设置封面和水印，并逐份选择是否允许访客下载 PDF。使用已经获得展示授权的版本。PDF 原样保留，添加前应完成水印、署名及元数据处理。
3. 完成编辑后，将项目设为 **finished** 并用 **Approve finished project** 确认展示，再点击 **Save working copy**。修改内容或文件后需要重新批准。未批准的本地项目和未启用的 PDF 会被排除在下一次构建之外。移除文件或项目后，已有素材仍可留在你的本地素材库，按需自行清理。
4. **仅在更新内容或代码时**，需要 Node.js 22 或更新版本。在包的根目录首次运行 `npm ci`，再运行 `npm run build`。之后每次更新只需重新构建。构建会根据已批准内容完整生成新的 `docs/`。
5. 在现有仓库同步整个发布目录，包含新增、修改和删除。若撤下了项目，同时删除远端发布分支中上版遗留的对应图片和 PDF，再提交。已经被他人下载的副本和 Git 历史不会因撤回而自动消失。

本地编辑器通过浏览器授予的文件夹权限读写文件。访客页的 **Owner studio** 入口说明如何打开私人副本。网站没有在线写入接口、访客登录或远程数据库。也可以手动维护 `content/portfolio.json`、`content/maps/` 和 `content/downloads/`，然后运行同一构建命令。项目在 JSON 数组中的顺序就是展示顺序。

## 文件位置

| 路径 | 内容 |
| --- | --- |
| `docs/index.html`、`docs/studio/index.html` | 可直接发布的访客首页与所有者入口说明 |
| `docs/media/maps/`、`docs/media/downloads/` | 获批并带水印的地图及允许下载的 PDF |
| `docs/media/design/` | 网站原有地形插画图层和图标 |
| `docs/assets/` | 本地样式、浏览器脚本和用到的前端许可证 |
| `content/` | 本地编辑使用的作品目录与展示用素材 |
| `owner/` | 在自己电脑上使用的作品和署名编辑器 |
| `src/`、`scripts/build.mjs` | 网站界面源码、样式、图形和静态构建脚本 |
| `package.json`、`package-lock.json`、`licenses/` | 固定的构建依赖及第三方代码许可 |

© 2026 Ying Spatial Studio. Original works protected; third-party data subject to applicable licenses.
