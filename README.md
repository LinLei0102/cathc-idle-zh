# 卡塞尔放置（CathcIdle）简体中文汉化

> 以油猴脚本覆盖层方式对 <https://www.cathc-idle.com/> 进行全量简体中文汉化，不改游戏本体、不碰存档键与逻辑。

- 当前版本：**0.3.8.50**（13,948 条译文 + 60 条动态模板 + 272 项装备词缀组合规则 + 20 条相对时间规则）
- GitHub：<https://github.com/LinLei0102/cathc-idle-zh>
- 脚本猫（ScriptCat）：<https://scriptcat.org/zh-CN/script-show-page/9873>（脚本 ID `9873`）
- 直链安装：<https://raw.githubusercontent.com/LinLei0102/cathc-idle-zh/main/cathc-idle-zh.user.js>

## 安装与使用

1. 浏览器安装 **Tampermonkey**（篡改猴）/ **ScriptCat**（脚本猫）/ Violentmonkey 等用户脚本管理器。
2. 任选一种安装方式：
   - 脚本猫商店页（见上方链接）一键安装；
   - 直链安装：<https://raw.githubusercontent.com/LinLei0102/cathc-idle-zh/main/cathc-idle-zh.user.js>；
   - 本地文件：打开 [cathc-idle-zh.user.js](cathc-idle-zh.user.js)（或同名中文文件 [卡塞尔放置-简中汉化.user.js](卡塞尔放置-简中汉化.user.js)，两者内容完全一致），在扩展管理页导入或粘贴全文保存。
3. 打开 <https://www.cathc-idle.com/>，默认即为简体中文。
4. 中英切换：
   - 游戏内「报告 → 游戏选项」顶部有「语言 / Language：中文 / English」切换行（推荐）；
   - 或按 `Alt+L` 切换语言，`Alt+R` 立即重扫界面；
   - 脚本管理器菜单也提供语言切换与重扫项。
5. 脚本内置 `@updateURL` / `@downloadURL` 指向本仓库 raw 直链，脚本猫/篡改猴可按管理器设置自动检查更新；若手动更新，请在管理器中「覆盖全文保存」并硬刷新（`Ctrl+Shift+R`）。控制台自检：`__cathcZH.version`、`__cathcZH.translate('Begin My Legend')`。

## 产物与目录

| 路径 | 用途 |
|---|---|
| `cathc-idle-zh.user.js` | **成品油猴脚本（发布用，ASCII 文件名，脚本自动更新直链）** |
| `卡塞尔放置-简中汉化.user.js` | 同一成品的中文文件名副本，便于本地辨识与手动安装 |
| `漏翻提取器.user.js` | 辅助油猴脚本：扫描当前界面残留英文并复制到剪贴板，便于反馈漏翻 |
| `glossary.md` | 术语表（游戏名定译、绝对保留、必译统一、标点规范） |
| `docs/汉化方案.md` | 路线判定、镜像基线、引擎设计、跟版步骤 |
| `report/acceptance.md` | 验收报告与量化数据（含 45 轮修复记录） |
| `report/*.png`、`report/verify.json` | 真浏览器逐屏验收截图与回归结果 |
| `dict/zh.json`、`dict/manual.json`、`dict/fix_*.json` | 合并词典与历轮手工补丁 |
| `tools/` | 镜像、提取、编译、验证与脚本猫同步脚本 |
| `MIRROR.md5` | 全量静态镜像（984 个文件 / 185 MB）逐文件 MD5；`site/` 与 `dict/in/`、`dict/out/` 仅留在本地，不入库、不随脚本分发 |

## 构建与验证命令

```bash
python tools/mirror.py            # 全量镜像 + MIRROR.md5
python tools/extract3.py          # 主提取（含运行时 DOM）
python tools/extract4.py          # 补捞被词法器漏掉的字面量
python tools/extract_templates.py # 提取运行时模板串静态片段
python tools/extract_short.py && python tools/prep_short.py  # 提取并分片短 UI 标签
python tools/extract_events_all.py        # 全量对账主 bundle 叙事字段与词典
python tools/audit_bundle_full.py && node tools/audit_bundle_full.mjs  # 全量 JS 词法字面量 × 成品词典总对账
node tools/build_userscript.js    # 编译两份一致成品 .user.js
node tools/static_check.mjs       # 全量语料静态校验（同源 translate）
node tools/verify.mjs             # 真浏览器注入成品脚本、爬屏与中英往返
node tools/verify_tooltip.mjs && node tools/verify_tooltip2.mjs  # 悬停 tooltip 全扫
node tools/probe_patchnotes_live.mjs      # 更新日志富文本/彩色 token 实机验收
```

## 汉化依据与上游

- 上游：<https://www.cathc-idle.com/> （Nuxt SPA / Vercel，版本 `0.3.8`，buildId `dd9ce507-d05c-439e-a6ff-79bfbf78d7fe`）
- 镜像抓取日期：2026-12-26；`MIRROR.md5` 记录全部 984 个文件的 MD5
- 选定路线：O 运行时覆盖层（油猴脚本），理由见 `docs/汉化方案.md`
- 游戏名定译：**卡塞尔放置**（取自游戏内「卡塞尔十字军 The Cathcel Crusade」）

## 跟版步骤

1. `python tools/mirror.py` 重抓并比对 `MIRROR.md5`，定位变更的 `/_nuxt/*.js` chunk。
2. `python tools/extract3.py` + `python tools/extract4.py` 重跑提取，与 `dict/in/corpus.json` 做差集。
3. 只翻译新增条目，追加到 `dict/manual.json` 或新分片；**递增 `@version`、`tools/build_userscript.js` 的 `VERSION` 与 `漏翻提取器.user.js` 三处**（脚本管理器与脚本猫靠版本号判断是否更新）。
4. `node tools/build_userscript.js` → `node tools/static_check.mjs` → `node tools/verify.mjs` 全量复验。
5. 提交并推送 `main`：GitHub Actions 用仓库 Secret `SCRIPT_CAT_KEY` 调用 `tools/scriptcat-sync.mjs` 自动同步脚本猫；也可本地手动执行 `node tools/scriptcat-sync.mjs`（优先读环境变量 `SCRIPT_CAT_KEY`，未设置时从本机 `game-localization` Skill 的发布手册读取，密钥不写入仓库任何文件）。

## 已知限制

- 图片内嵌文字不在文本层覆盖范围内；核心文字均为 DOM/文本节点。
- 开场剧情逐词打字机动画已整句合译（按 `<span>` 拼词命中模板后分句回填），玩家自定义角色名按用户数据原样保留。
- 玩家自定义角色名与邮箱受动态跳过名单保护，不参与翻译，也不写入词典。

## 许可与致谢

- 本汉化脚本以 MIT 许可发布（见 [LICENSE](LICENSE)）；原游戏与美术、音频、字体（Crimson Text / Crimson Pro）版权归原作者所有，本地 `site/` 镜像仅作词典提取与离线验证用途，不随汉化脚本分发。
- 脚本图标引用原站 `favicon.png`。
