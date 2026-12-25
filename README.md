# Bowerbird

个人设计参考库。在画廊浏览并选择参考，在 Codex 中讨论借鉴范围和实现方式。

## 当前进度

[在线画廊](https://melonfox.github.io/bowerbird/) 和两个 Codex Skill 共用 references/ 中的收藏。[设计定稿](site/prototype/bowerbird.html)保留原来的九条演示数据，仅供对照。推送到 main 后，GitHub Actions 检查并构建站点，成功后发布到 GitHub Pages。

| 路径 | 用途 |
| --- | --- |
| [references/](references/) | 网站和两个 Skill 共用的参考正文、元数据与附件 |
| [principles/](principles/) | 由本人明确采纳且可以公开的设计原则 |
| [site/src/](site/src/) | 页面、数据读取、交互和样式 |
| [site/prototype/](site/prototype/) | 定稿网页和透明底鸟标 |
| [skills/bowerbird/](skills/bowerbird/) | 按 ID 读取、按需求检索和应用参考 |
| [skills/bowerbird-collect/](skills/bowerbird-collect/) | 采集、查重、预览和收录 |

## 本地运行

在仓库根目录执行以下命令。本阶段使用 Node.js 24.13.0 和 npm 11.6.2。

```sh
cd site
npm ci
npm run dev
```

打开终端输出的本地地址，路径为 `/bowerbird/`。新增或更新 [references/](references/) 中的条目后，开发服务会重新读取。只展示有封面的条目，分类沿用定稿顺序，隐藏空分类。卡片默认按目录 ID 顺序排列。

在 site/ 下检查、构建并预览静态产物。

```sh
npm run check
npm run build
npm run preview
```

构建产物位于 `site/dist/`，按 GitHub Pages 项目路径 `/bowerbird/` 提供服务。使用本地 HTTP 预览地址打开。发布前需核对素材和许可，references/ 中的附件可能随构建输出。

## 浏览和选择

- 按 `⌘ K` 或 `Ctrl K` 搜索标题、ID、分类、标签和正文。搜索与当前分类共同生效。
- 点击卡片打开详情。方向键切换参考，按 Esc 或点击遮罩关闭。
- 点击加号跨分类选择，打开已选列表核对或移除，点击「复制引用」得到一行文本。刷新后清空选择。

## 从选择到引用

在画廊选择「Kubai Icons」，复制得到一行引用。

```text
$bowerbird kubai-icons
```

每个 ID 按选择顺序对应 `references/<id>/index.md`。例如第一个 ID 对应 [kubai-icons/index.md](references/kubai-icons/index.md)。需要视觉细节时，再按正文或封面路径读取同目录附件。找不到的 ID 应明确指出。选择素材表达本次参考意图，是否采用依赖由项目要求决定。

## 在其他项目中使用 Codex

在仓库根目录安装一次。以下命令适用于本机默认的 Codex 技能目录。若已有同名入口，先用 `ls -ld ~/.codex/skills/bowerbird*` 核对指向，已指向本仓库即可跳过。

```sh
mkdir -p "$HOME/.codex/skills"
ln -s "$PWD/skills/bowerbird" "$HOME/.codex/skills/"
ln -s "$PWD/skills/bowerbird-collect" "$HOME/.codex/skills/"
```

新开 Codex 会话即可使用。两个 Skill 通过符号链接的真实路径定位库根，无需启动网站。移动仓库后需重新指向新位置。跨项目写入需允许 Codex 访问本仓库。

**查找和应用**　[读取技能](skills/bowerbird/SKILL.md)只读参考库。把复制的引用粘贴到目标项目的 Codex 会话，再说明想借鉴的部分。也可以直接描述需求。

```text
$bowerbird kubai-icons
只借鉴图标的悬停反馈，为当前项目做一个可交互原型，保留原有配色。
```

```text
从 Bowerbird 找适合左侧账户列表、右侧交易明细的工作台布局，先给建议。
```

**收录**　[收录技能](skills/bowerbird-collect/SKILL.md)默认查重并给出编号预览。网页采集使用 Ego Lite。也可直接提供截图、录屏或项目路径。

```text
$bowerbird-collect https://design-system.service.gov.uk/components/tabs/
只看切换时间范围时，选中标签和下方表格的关系。
```

看过预览后回复「收录第 1 条」即可写入。明确说「直接收录」可跳过预览。同一来源、同一借鉴点只补新信息。写入后检查并构建站点，返回可复用的引用。收录不会自动修改个人原则、Grove 或目标产品，也不会提交和发布。

## 维护方式

按照[条目规范](REFERENCE.md)维护 references/。网站构建时从目录生成画廊。普通条目无需修改网站代码。相对路径图片和视频链接随正文展示。两个 Skill 直接访问同一目录。

## shadcn/ui 交互预览

[统一预览规范](REFERENCE.md#交互预览)适用于所有新素材。原 Nova 条目现用 `$bowerbird shadcn-ui` 引用。八种风格共用访客趋势、登录注册、数据表格、日期选择、命令面板、参数设置、文件管理七个场景。画廊通过独立页面加载，常规站点构建直接使用 `site/public/shadcn-ui/`。仅在修改 [预览源码](previews/shadcn-ui/app.tsx) 后，从仓库根目录重新生成预览并构建站点。

```sh
npm --prefix previews/shadcn-ui ci
npm --prefix previews/shadcn-ui run build
npm --prefix site run build
```
