# 汉化验收报告（卡塞尔放置 / CathcIdle）

## 基本信息

- 日期 / 版本：2026-12-27 / 汉化脚本 `0.3.8.51`（对应上游 `0.3.8`）
- 游戏原名 / 确定中文译名：**CathcIdle → 卡塞尔放置**（取自世界观中的「卡塞尔十字军 The Cathcel Crusade」，音意结合；游戏内第三方平台 Discord/Reddit/Google 保留原文）
- 上游地址：https://www.cathc-idle.com/ （Nuxt SPA，Vercel，buildId `dd9ce507-d05c-439e-a6ff-79bfbf78d7fe`；全量镜像抓取日期 2026-12-26）
- 选定路线：**O 运行时覆盖层（油猴脚本）**。理由：无上游源码与构建链，bundle 带 hash 且随时更新；用户明确要求走油猴脚本汉化层。原版无语言系统（主 bundle 中 `locale` 仅来自 `toLocaleString`）。
- 产物路径：`cathc-idle-zh.user.js` 与 `卡塞尔放置-简中汉化.user.js`（两份内容一致，MD5 `530a1479a190170ebabb8eb79aa35491`，1,101,363 字节，单文件自包含，零外部请求）
- 残局存档路径：**不适用**（理由见下方「规范例外」）
- 原版备份路径与 MD5：`site/` + `MIRROR.md5`（984 个文件，185,132,034 字节，0 失败）
- GitHub 仓库地址：未发布（用户本次仅要求本地提取与汉化）

## 覆盖数据

| 指标 | 数值 | 说明 |
|---|---|---|
| 静态候选串 | 10,523 | JS 词法扫描 + 正则补捞 + HTML + 真浏览器爬屏 |
| 已配词条（词典 exact） | 13,948 | 含手工术语、UI/模板/短标签、159 项属性缩写、110 条斜体拟声词、叙事补漏、补丁说明全量与 bundle 全量词法对账补齐，脚本内联 13,948 条 |
| 运行时装备名组合规则 | 272 项词缀名（140 前缀 + 132 `of` 后缀） | `build/engine.js` 的 `matchItemName()`：从本地 `tiers` 表自动提取，按「前缀 + 基础物品名 + 后缀」组合翻译，各段须有中文译名才放行；合成组合 773,784 项抽样全量校验 97.05%（未命中均为非物品 UI 短语），真实装备名 100% |
| 相对时间 / 倒计时规则 | 20 条 `TIME_PATTERNS` | 覆盖 `Last Sync: 13m`/`Next Sync: 27:42`/`13m ago`/`1h 53m left`/`1H 47M LEFT`（CSS 全大写）/`3m remaining`/`Dungeon Cooldown (...)` 及 `Xh Ym`、`Xd Yh` 纯时长；置于 `LATIN2` 与 `KEEP` 之前，避免单字母单位被放行 |
| 补丁说明富文本与去标记别名 | 全量补丁说明展示串 100% 覆盖 | 本地全部补丁说明版本数组提取展示串（含 `**加粗**` markdown 与关键词 token），漏译两轮补齐；引擎为含 `**` 的词典条目自动建去标记别名，仅保留最内层合译容器并按非空文本节点计数，避免重复与布局挤压 |
| 规则模板（PATTERNS） | 60 | 含怪物变种组合模板（1,950 种怪物名）、`FIGHT: <目标>`、`Dialogue: <NPC>`、`<NPC>: Material Requisition`、`Accepted ... Check your Quest Log.`、UM 表 NPC 任务描述、`You must allocate ... first.`、`Received rewards for ...`、`Required Key: N/1` 等 |
| 静态覆盖率 | 84.34% | 8,875/10,523；其余 1,648 条为 CSS 类/图标名/内部 ID/路径/调试断言，按红线不译 |
| Bundle 全量词法对账 | 17,550 候选 / 12,777 命中（72.80%） | `tools/audit_bundle_full.py` + `.mjs` + `audit_excluded.py`：另复核 80,637 条被噪声规则筛除项中的 507 条疑似展示文本；按 display-key 维度残留 38 条，全部为 Vue/Nuxt 组件名、音效键、meta 标签与调试断言，展示叙事 100% 覆盖 |
| 规则模板（PATTERNS） | 44 | 开场剧情 5 条职业分支 + 账号/邮箱捕获组、动态点数/日志/赛季/血条数值、`Requires ...` 解锁要求与任务/等级/阶位/精英目标模板 |
| 首轮残留 → 末轮残留 | 创建页 55 → **0**；主界面 134 → **0**；设置面板 134 → **1**（User-Agent 诊断串） | 含文本节点与 title/placeholder/alt/aria-label 属性扫描 |
| 半译输出 | 0 | 全量语料静态校验 |
| 占位符多重集不一致 | 0 | `%s/%d/{0}/{{var}}/${...}/\n` 与 HTML 标签 |

## 残留白名单（逐条说明理由）

| 串 | 位置 | 保留依据 |
|---|---|---|
| `Mozilla/5.0 ... HeadlessChrome/159... Edg/159...` | 设置面板「提交报告」自动附加的浏览器 UA 诊断串 | 非展示文案，属环境诊断信息，术语表「绝对保留」 |
| `[Space]` `III` | 快捷键提示、精通等级罗马数字 | 术语表「绝对保留」 |
| `Discord` `Reddit` `Google` `Season 3` `Beta v0.3.8` `[PROD]` | 第三方平台、赛季与版本标识 | 术语表「绝对保留」 |
| `Hero`（玩家自定义名） | 开场剧情「致意，Hero」 | 用户数据，按红线原样保留，不翻译 |

## 仓库整理与发布元数据（2026-12-27 第四十六轮）

- 新增 `@homepageURL` / `@supportURL` / `@updateURL` / `@downloadURL`（指向 `https://github.com/LinLei0102/cathc-idle-zh/raw/main/cathc-idle-zh.user.js`），并同时产出 ASCII 发布文件名 `cathc-idle-zh.user.js` 与中文本地文件名，两份字节完全一致。
- 整理入库范围：`.gitignore` 排除 `site/`、`build/`、`dict/in/`、`dict/out/`、`node_modules/`、`.workbuddy/`、`*.miora` 与大体量中间审计产物；验收报告中的用户邮箱/账号名/随机 token 全部脱敏；新增 MIT `LICENSE`、`tools/scriptcat-sync.mjs`、`tools/scriptcat-content.md` 与 `.github/workflows/release-sync.yml`。
- 版本递增至 `0.3.8.51`，静态校验半英半中 0、占位符不一致 0，`node --check` 通过。

## 富文本空槽位与未入词典 keyword 容错（2026-12-27 第四十五轮）

用户再反馈一句「先遣队长／地下城任务链」橙色高亮全丢、末尾残留两个孤立图标。根因两层：

1. `collectSlots()` 遇到无文本节点的纯图标 keyword span 即返回 `false`，使整句跳过富文本回填、退回整句写首节点。
2. RichText 会把部分未入词典的普通词（如 `quest`）也标成 `group/keyword`，`applyRichTranslation()` 对其强求中文定位失败，同样拖累整句；且跳过这些 token 时若仍按每个特殊槽位消耗一段普通文本，会造成后续段落错位。

修复：允许空文本槽位存在；未入词典的 keyword 标记 `consumed=false` 直接跳过而不中断回填，普通段落只在 `consumed=true` 的槽位间隙落位。真浏览器验证该句 `strongs` 为 `["地下城","地下城钥匙","天赋点","职业点"]`，正文顺序与语义完全还原，图标不再堆尾。更新日志 1,030 容器 0 英文残留、0 重复。

版本号递增至 `0.3.8.48`（`@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,948 条、模板 60 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 彩色 keyword token 通用按词对齐回填（2026-12-27 第四十四轮）

用户追加两张对比图指出「复杂一点的高亮」：英文版除 `<strong>` 橙色加粗外，还有大量彩色关键词 token（`<span class="inline relative group/keyword">` 内 `<svg>` 图标 + 带 `text-fuchsia-300`/`text-orange-400`/`text-blue-300` 等颜色 class 的短词，如 `Energy`、`0–100`、`Stress`、`Travel Speed`、`Greed`、`Magic Find`）。整句合译清空这些彩色 span 后，图标散落句尾、配色尽失。

修复：把 `applyMarkedTranslation()` 升级为通用 `applyRichTranslation()`——`collectSlots()` 同时识别 `<strong>` 与 `group/keyword` 槽位并记录各 token 的原文；按 DOM 顺序在整句中文译文中依次定位强调段与 `lookup(orig)` 得出的彩色词译名，切成普通段落；Vue 在同一间隙生成的多个空文本节点只把普通段落落到该间隙最后一个 plain 节点，避免错位；仅值变化时写 `nodeValue` 防 MutationObserver 重扫。图标 SVG 与颜色 class 完全不动。

真浏览器验收（`tools/probe_patchnotes_live.mjs`）：`Reworked Energy to a 0–100 scale ...` 的 `kws` 为 `["精力","正常","压力","移动速度"]`、`strongs` 为 `["0–100","0"]`；`Resting now restores Energy ...` 的 `kws` 为 `["精力","压力"]`、`strongs` 为 `["100%"]`；`Reworked combat Energy drain ...` 的 `kws` 为 `["精力","精力","精力","遭遇"]`，彩色词与橙色加粗全部归位，图标不再堆尾。更新日志 1,030 容器 0 真实英文残留、0 重复。

版本号递增至 `0.3.8.46`。词典 13,948 条、模板 60 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 富文本 `<strong>` 橙色高亮回填（2026-12-27 第四十三轮）

用户对比中英截图指出「加标注的样式掉了」：英文版 `Season 3`、`March 2027`、`Hall of Heroes`、`Season Chronicles` 等为橙色加粗 `<strong>`，中文版合译时把 `<strong>` 内文本节点清空，高亮随之消失。

修复：引擎初始化建立 `MARKED_DICT`（去 `**` 原文 → 保留 `**` 的译名）；`trCombined()` 命中后按 `marked.split('**')` 拆出强调段与普通段，新增 `collectSlots()` 与 `applyMarkedTranslation()`，只写 `nodeValue` 将强调段回填进对应 `<strong>`、普通段落位到间隙文本节点，兼容 Vue 插入的空文本节点与关键词 `<span>`；仅在值变化时写入，避免 MutationObserver 无限重扫。

真浏览器复现：`<strong class="text-amber-400/95 ...">第 3 赛季</strong>`、`<strong>2027 年 3 月</strong>`、`<strong>赛季编年史</strong>`、`v0.3.0–v0.3.7j` 全部高亮，更新日志 1,030 容器仍保持 0 英文残留、0 重复，`report/patchnotes_zh.png` 视觉确认与英文版排版一致。

版本号递增至 `0.3.8.45`。词典 13,948 条、模板 60 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 更新日志复读机／布局挤压与关键词注释修复（2026-12-27 第四十二轮）

用户反馈更新日志「CSS 乱套了」并附 365 条 DOM 残留清单。真浏览器 dump（`tools/probe_patchnotes_live.mjs`）定位到两个结构性缺陷：

1. **嵌套合译容器重复写回**：`<div class="flex gap-2">` 与内层 `.rich-text-container` 同时进入 `combined`。外层先把整句塞进项目符号 `•` 的 `shrink-0` span 并清空内层；内层随后从 `ORIG` 复原出同一句中文写回，导致「第 3 赛季正式上线……」连写两遍，且长中文占住 `shrink-0` 小 span 把右侧挤成窄条。修复：`flush()` 只保留**最内层**合译容器。
2. **空文本节点与低阈值挡住合译**：`acc.cn` 把 Vue 生成的空文本节点也算进 60 上限，含 93 个文本节点的收入栏整句被排除；短标题 `Energy Drain Forecast` 仅 2 个含拉丁的文本节点，被 `acc.w >= 3` 挡住。修复：`count()` 只计非空文本节点、上限放宽至 120、`acc.w >= 2`，使关键词 token 注释句与短标题均能整句命中。

同时：
- `WHITELIST_LATIN` 增补 `Tailwind|offlineProgressModal|TavernRankDef|seasonId|EUR\d|SL\b|CC\b|:[a-z_]+:`，清除 13 条含产品名／技术标识译文被 `clean()` 静默回退的问题；4 个验证脚本白名单同步。
- 补齐两轮补丁说明漏译（`dict/fix_patchnotes2.json` 含旧版 `0.24.x–0.21.x` 注释、关键词 token 拆句 `Crafting Materials`/`Essence`/`2H` 等）。

真浏览器验收：更新日志 1,030 个 `.rich-text-container` 全扫，**0 条真实英文残留、0 处重复**，`report/patchnotes_zh.png` 视觉确认排版恢复正常。版本号递增至 `0.3.8.44`。词典 13,948 条、模板 60 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 补丁说明富文本与 709 条 DOM 清单 systemic 修复（2026-12-27 第四十一轮）

用户提供 709 条真实 DOM 清单（补丁说明、隐私政策、关于页与设置页碎片）。按当前 `0.3.8.38` 成品逐条判定：698 条仍为英文，其中绝大多数是补丁说明被 markdown `**加粗**` 渲染成 `<strong>` 后拆出的文本节点。

两个系统性问题：

1. **富文本加粗丢失导致整句失配**：bundle 的补丁说明以 `**...**` 标记加粗，RichText 渲染为 `<strong>` 子节点，`trCombined()` 拼回的原文已无 `**`，而词典键仍带 `**`。修复：引擎初始化时为所有含 `**` 的词典条目（202 条）建立去标记别名，译名同步去 `**`，既命中合译又不泄漏字面星号。
2. **补丁说明数组未进主候选集**：本地 `Wat` 补丁说明数组含 660 条展示串，其中 40 条未译。通过 `tools/` 定向提取并逐条翻译（`dict/fix_patchnotes.json`），覆盖 659/660（余 1 条为代码噪声）。另补隐私政策/法律声明、关于页与 `**` 强调短标签 105 条（`dict/fix_dom_0105.json`），以及 `Next Sync: HH:MM` 模板；`WHITELIST_LATIN` 增补 `Firebase`/`Cloud Firestore`/`UTC` 防止含产品名的译文被 `clean()` 误拒。

用户邮箱、账号名与随机 token（均为真实用户数据，此处不列出具体值）按红线全部排除，未写入词典。真浏览器复现 `tools/probe_patchnotes.mjs`：补丁说明富文本、隐私政策、下次同步倒计时均全中文，无字面 `**`。

版本号递增至 `0.3.8.40`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,933 条、模板 60 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 相对时间与倒计时整族修复（2026-12-27 第四十轮）

用户给出 `Last Sync: 13m`、`1h 53m left`，截图回购页金币图标下为全大写 `1H 47M LEFT`。本地 bundle 核对：`lastSyncLabel` 输出 `now`/`${r}m ago`/`${i}h ago`/`${a}d ago`，回购倒计时 `m()` 输出 `${o}m left`/`${a}h left`/`${a}h ${o}m left`（CSS `uppercase` 转成 `1H 47M LEFT`），另有 `${e}m remaining`、`Dungeon Cooldown (${x}m ${y}s remaining)`、`${i}h ${a}m` 等纯时长格式化器；整族此前均未翻译，仅 `Last Sync: Never` 有整句词条。

修复：`build/engine.js` 新增 `TIME_PATTERNS`（19 条有序规则）与 `matchTime()`，置于 `LATIN2` 与 `KEEP` 判定之前（否则 `13m`、`1h 53m` 这类单字母单位会被放行）；`dict/fix_time.json` 补 `Last Sync: `、`Expired`、`now`、`Never`、`recently` 与两条剩余时间静态片段。大小写不敏感，故全大写倒计时同样命中。

验证：`tools/probe_time.mjs` 真浏览器复现 `上次同步：13 分钟前` / `1 小时 47 分钟剩余` / `1 小时 53 分钟剩余` / `地下城冷却（剩余 2 分 30 秒）`；旧版 19,412 条输出回归对比仅 5 处变化，均为预期新增译文。

版本号递增至 `0.3.8.38`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,792 条、模板 60 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 运行时装备名组合漏翻与全族词缀组合修复（2026-12-27 第三十九轮）

用户 DOM 抓手给出 `Simple Flute of Haste`，截图侧边栏显示 `SIMPLE FLUTE OF-`（CSS 全大写 + 截断），而 tooltip 标题已是「简易长笛之急速」。核查本地 bundle：`bh()` 函数按 `[prefix.name] baseItemName [suffix.name]` 拼接装备名，侧边栏把整名塞进单个文本节点，`Simple Flute`→简易长笛、`of Haste`→之急速 均在词典，但整名不在词典，因此查表落空。

不再靠截图逐条补：新增 `tools/extract_affix_names.mjs` 从本地 `site/_nuxt/*.js` 全部 `tiers` 表自动提取 **272 项词缀名**（140 前缀 + 132 `of` 后缀），写入 `dict/in/affix_names.json`；`build/engine.js` 新增 `matchItemName()` 在精确查表后、正则模板前按「后缀优先、前缀递归」组合翻译，且仅接受各段均有中文译名才放行，避免误伤普通句子；`dict/fix_affix_names.json` 补 `Void`→虚空。

验证：`tools/verify_item_names.mjs` 对 5,858 个词典基础名 × 132 后缀 = 773,256 组合校验，97.04% 全中文（未命中为非物品 UI 短语）；`tools/probe_item_name.mjs` 真浏览器复现侧边栏全大写截断形态与前缀+后缀组合，输出 `简易长笛之急速` / `强大简易长笛之急速`。旧版 19,411 条翻译输出回归对比仅 11 处变化，均为去掉多余空格的改善。

版本号递增至 `0.3.8.37`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,784 条、模板 60 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 词缀 tooltip 图标装饰容器与合译修复（2026-12-26 第三十八轮）

用户截图反馈「无误之刃」`攻击 can never miss and bypass Evasion.` 与「铁之重」`重量 over Burden limit instead ⚔ 防御评级 and +1% 💫 眩晕几率.` 半英半中。核查 bundle `Yve` 武器词缀表 24 条描述，**整句 24/24 全在词典里**，根因是 tooltip 用图标 `<div>` 包裹 `<svg>` 与关键词 `<span>`，旧 `collectTextNodes()` 遇到非内联标签即中止合译，退化为逐节点翻译后英文短语裸奔。

修复：`collectTextNodes()` 新增 `hasTextDescendant()` 判定——**纯图标/装饰容器（内无文本）跳过而不中断同句合译；含文本的块级容器仍中止**，防止重演属性面板跨格叠罗汉；`dict/fix_affix.json` 补 11 条拆分片段兜底（`can never miss and bypass Evasion.`→必定命中并无视闪避。、` over Burden limit instead `→ 超出负重上限时改为 、`Stun Chance.`→眩晕几率。 等）。真浏览器复现 `tools/probe_affix.mjs` 确认两处截图形态全中文，且属性面板三格保持独立。

版本号递增至 `0.3.8.36`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,783 条、模板 60 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## Active 任务页上下文消歧（2026-12-26 第三十七轮）

用户指出任务页「生效中 4/10」疑似不对。核查 bundle `Bq`/`questActive`：该标签原文 `Active`，配套 `4/10` 活跃任务计数，应译「进行中」；而 Keystone 效果表与状态栏的 `Active` 才是「生效中」。第二十九轮一致性审计把 `Active` 全局统一为「生效中」，属于过度统一误伤了任务页。

修复：`trNode()` 增加上下文消歧——原文 `Active` 且同容器含 `N/M` 计数时改译「进行中」，其余保持「生效中」；`dict/fix_active.json` 补 `Active Quests/Tasks`→进行中任务；`glossary.md` 登记一词双义。真浏览器复现 `tools/probe_active.mjs`：`进行中4/10`／`生效中`／`进行中任务` 三者各归其位。

版本号递增至 `0.3.8.35`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,772 条、模板 60 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 首尾空格导致引号剥离失效修复（2026-12-26 第三十六轮）

用户控制台确认 `version=0.3.8.33`、`translate()` 出中文、`skipList=[]`，但铁匠对话气泡仍显示英文。导出真实 DOM 后定位到 `<p class="... italic ..."> "He hammers away at hot iron. Good for sturdy weapons and heavy armor." </p>`：文本节点前后各带一个空格。

根因在引擎 `lookup()`：引号剥离与装饰符号剥离均检查 `s[0]`，当首尾有空格时 `s[0]` 为空格导致剥离不触发；而 `norm()` 归一化后保留引号、与词典中的裸句键不相等，故整句失配、退化为逐词匹配失败。

修复：`lookup()` 改为按 `s.trim()` 判定引号／装饰符边界，并把原首尾空格与引号／装饰符一并套回。真浏览器复现脚本 `tools/probe_quote.mjs` 覆盖 9 种 DOM 形态（含 `padded-quote`、`padded-decor`），修复后全部输出中文且保留原空格：` "他不停锻打烧红的铁。适合打造坚固武器与重甲。" `、` ◆加维乌格 `。

版本号递增至 `0.3.8.34`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,770 条、模板 60 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## UM 表 NPC 任务描述模板全量补齐（2026-12-26 第三十五轮）

用户截图反馈铁匠对话台词 `"He hammers away at hot iron..."`（当前版已翻好，属本地脚本未更新）及 `<NPC> is running low on raw stock. Deliver crafting materials to keep the stall supplied.` 未翻。bundle `UM` 表共有 5 条 `${e} ...` 运行时任务描述模板，全部未覆盖。

新增 6 条模板（模板总数 54 → 60），捕获组复用既有 NPC 名译文：物资征调→「加维乌格原料库存不足。请交付锻造材料以维持摊位供应。」、商队补给→「加维乌格需要新鲜的阿比面包……」、战地敷料→「加维乌格接到巡夜队订购干净绷带的委托。」、保障商路→「盗匪与劫掠者不断袭扰加维乌格的补给马车……」、日常赞助与投入支援两条。

版本号递增至 `0.3.8.33`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,770 条、模板 60 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 任务接受通知嵌套模板与装饰符号剥离（2026-12-26 第三十四轮）

用户截图反馈「你已接受 ◆加维乌格: Material Requisition. Check your 任务日志.」半英半中。bundle 原文为 `` `Accepted ${o.title}. Check your Quest Log.` ``，其中 `o.title` 又由 `<NPC>: ${titleSuffix}` 拼接并带稀有度装饰符号 `◆`。

修复：引擎 `matchPattern` 捕获组翻译新增递归回退（整条词典 → 列表拆分 → 递归 `translate`，输入严格变短，支持嵌套模板）；`lookup()` 新增前导装饰符号（`◆◇•★☆⚔✦`）剥离匹配并套回符号；新增 2 条模板 `^Accepted (.+)\. Check your Quest Log\.$`→「已接受$1。请查看你的任务日志。」与 `^Accepted: (.+)$`→「已接受：$1」。现整句输出「已接受◆加维乌格：物资征调。请查看你的任务日志。」，纯中文。

版本号递增至 `0.3.8.32`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,770 条、模板 54 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## Dialogue 与 NPC 任务标题模板（2026-12-26 第三十三轮）

用户截图与第八批清单（52 条）反馈 `DIALOGUE: GARVIWG`、`GARVIWG: MATERIAL REQUISIT...`、`Rep:`，另带引号台词 `"He hammers away at hot iron..."` 已由 0.3.8.24 引号剥离机制覆盖（用户本地脚本未更新）。

bundle 中对话标题为 `` `Dialogue: ${e.npcName}` ``（CSS 渲染为全大写），任务标题为 `<NPC>: ${titleSuffix}`，`Rep: ` 为商人折扣标签。新增 2 条大小写不敏感模板 `^Dialogue: (.+)$`→「对话：$1」、`^(.+): (Material Requisition)$`→「$1：$2」，捕获组复用既有 NPC 名／任务后缀译文；`dict/fix_dialogue.json` 补 `DIALOGUE: GARVIWG`→对话：加维乌格、`GARVIWG: MATERIAL REQUISIT...`→加维乌格：物资征调…、`Rep:`→名誉：。

清单真实展示条目命中率 **8/8 = 100%**（其余 3 条为 `<meta>`／DOM id）。

版本号递增至 `0.3.8.31`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,770 条、模板 52 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## You must allocate 模板与列表捕获组翻译（2026-12-26 第三十二轮）

用户提交第七批真实 DOM 清单 137 条，并说明部分条目已翻但本地脚本未更新。仅与当前 `0.3.8.29` 成品对账后，发现 53 条本质上是同一运行时模板 `You must allocate <技能列表> first.`，另 20 余条为散装片段与拆节点残片。

修复：引擎 `matchPattern` 新增 `translateList()`，对含 `or` / `and` / 逗号的列表型捕获组按项查词典（先整条、回退短语翻译）并以中文连词「或／与／、」拼接；原有 4 条模板扩展为 `You must allocate ... first.`、`Received rewards for ...`、`Unlocks at 1 point. Each additional point grants +N% Gem Effect.`、`Required Key: N/1`。`dict/fix_dom9.json` 补 22 条散装条目，并修正 `Hard Worker`→勤劳工人（原「困难 工人」）、`Lightning Shield`→闪电护盾、`Fire Shield`→火焰护盾、`Shield Bearer`→盾牌持有者。

清单真实展示条目命中率 **85/85 = 100%**（其余 3 条为 `<meta>`／DOM id）。

版本号递增至 `0.3.8.30`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,765 条、模板 50 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、开场剧情仅玩家名、`pageerror` 0。

## FIGHT 首领战标题模板（2026-12-26 第三十一轮）

用户反馈 `FIGHT: The Wild Man` 未翻。bundle 中首领战标题为 `` title:`FIGHT: ${M(a)}` `` 运行时拼接，词典有 `FIGHT:`→战斗：与 `The Wild Man`→野人，但缺整句组合规则，`phrasePass` 按词切分后 clean 回退整句。

新增 `dict/fix_fight.json`（`FIGHT`→战斗、`Fight:`→战斗：、`FLEE`→逃离、`TALK`→交谈）与 1 条模板 `^FIGHT: (.+)$`→「战斗：$1」，捕获组复用既有首领名译文，一次覆盖所有首领战标题（`FIGHT: Bear`→战斗：熊、`FIGHT: Fenwulf the Great`→战斗：大芬伍尔夫 等）。

版本号递增至 `0.3.8.29`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,742 条、模板 46 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 怪物变种名组合模板与全量补齐（2026-12-26 第三十轮）

用户 DOM 抓到 `Abyssal Wood Spirit` 漏翻。新增 `tools/extract_monsters.py` 提取主 bundle 敌人表与 `entityVarieties` 变种表：25 个基础怪名与 78 个变种前缀中仅 `Void-touched` 未译，其余早已齐备；`Abyssal Wood Spirit` 是运行时「变种前缀 + 基础怪名」拼接，两段各自有译文却无组合规则。

修复：`dict/fix_monsters.json` 补 `Void-touched`→虚空侵蚀、`Abyssal Wood Spirit`→深渊木灵、`Blood Bear`→血熊；构建器自动生成 1 条组合模板（前缀联合 × 怪物名联合，捕获组各自查词典后无空格拼接），**一次覆盖 78×25 = 1,950 种怪物名组合，逐条验证 0 缺失**（`Gloomy Wood Spirit`→阴郁木灵 等）。规则回写 `glossary.md`。

版本号递增至 `0.3.8.28`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,736 条、模板 45 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 斜体拟声词全量补齐与全库术语一致性审计（2026-12-26 第二十九轮）

用户截图 `*Intimidating Stare*` 与 `Spears`，并要求检查「同一词在不同地方含义不一致」。本地扫描发现 bundle 中 `*...*` 斜体战斗/环境拟声词共 110 条，此前仅译 12 条；并行补译剩余 98 条（`dict/out/ishard_00.json`、`ishard_01.json`），`*Intimidating Stare*`→*威慑凝视*、`*Terrifying Howl*`→*骇人长嚎* 等，110/110 全命中；`Spears`→长矛（与 `Spear` 一致）。

新增 `tools/export_dict.mjs` + `tools/audit_consistency.py`：从成品脚本导出实际生效词典，按英文原文（大小写/首尾空格归一）反查同一词的多译漂移。审计出 155 组多译（其中 114 组短术语），区分「同义漂移」与「一词多义」后，用 `dict/fix_consistency.json` + `fix_consistency2.json` 统一 44 组核心同义漂移：
- `Reputation`/`REP`→名誉、`Standing`→好感（与 `Renown`＝声望 三分）
- `Subclass`→子职业（与 `Secondary Class`＝副职业 区分）、`Resting`→休整、`Slashing`→挥砍、`Zealot`→狂热者、`Rogue`→盗贼
- `Chill`→冰缓、`Corrosion`→腐蚀、`Electrocuted`→触电、`Shock`→电击、`Frail`→虚弱、`Freeze`→冰冻、`Necrotic`→坏死
- `Fortitude`→坚韧、`Perception`→察觉、`Arcana`→奥术、`Deception`→欺诈、`Brawler`→斗士、`Skirmisher`→游击手、`Adept`→熟手
- `Dodged/Evaded/Parried/Marked/Mastered` 统一「已X」；`Up to Lv`→最高至等级 等 15 组措辞收敛

一词多义按语境保留不强行统一（`Chest` 宝箱/胸甲、`Light` 光/轻型、`Title` 标题/称号、`Body` 躯体/躯干、`Shoulders` 护肩/肩部、`Trade` 交易/贸易/商人折扣、`Spirit` 精神/灵魂/灵体），规则回写 `glossary.md`。终态多译组 **155 → 96**，短术语漂移 **114 → 55**（剩余均为合理语境差异）。

版本号递增至 `0.3.8.27`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,733 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 伤害明细 Formula / Range 误译修正（2026-12-26 第二十八轮）

用户指出「伤害明细」中「配方：1d8+7／射程：8 - 15」疑似不对。核查主 bundle 确认原文为 `label:'Formula'`（伤害骰公式）与 `label:'Range'`（`${n} - ${r}` 最小—最大结果区间），两处旧独立词条误译为「配方」「射程」；其余「伤害明细／伤害构成／最终伤害／类型／行动」均正确。`Range` 在全 bundle 仅用于伤害区间，无武器射程语义。

`dict/fix_formula.json` 修正 `Formula`→公式、`Range`/`range`→范围，并补 `Recipe`/`Recipes`→配方，使「配方」专属于 `Recipe`；`glossary.md` 同步登记并注明勿混。

版本号递增至 `0.3.8.26`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,634 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## 精英任务目标与幕次后缀拼装补齐（2026-12-26 第二十七轮）

用户截图反馈 `DEFEAT ELITE THE WILD MAN`、`WOODLAND EDGE (ACT I)` 与 `Nasal Helm of Learning`。本地核查发现 23 个精英名（`Cat` 表）、区域名与装备词缀均已翻译，缺的是**运行时拼装的组合块**与 `(Act I)` 幕次后缀。

新增 `dict/fix_quests.json` 13 条（三条截图的整句 + `(Act I)`–`(Act V)` / `Act I`–`Act V`），并新增 1 条模板 `^Defeat Elite (.+)$`→「击败精英$1」，捕获组复用既有精英名译文，一次覆盖全部 23 个精英任务目标（`Defeat Elite Bear`→击败精英熊、`Defeat Elite Fenwulf the Great`→击败精英大芬伍尔夫 等）。

版本号递增至 `0.3.8.25`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,632 条、模板 44 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、开场剧情仅玩家名、`pageerror` 0。

## 引号包裹描述/台词整句匹配（2026-12-26 第二十六轮）

用户截图反馈 `"Raw honey scooped from forest hives. Sweet, sticky, and full of natural strength."` 未翻。本地扫描发现 19 条带引号的 NPC 台词／物品描述中，**11 条核心句早已翻好，只因 UI 在节点外层套了一层引号导致整句失配**；另有 8 条核心句确未收录。

修复：`build/engine.js` 的 `lookup()` 增加成对引号剥离匹配（支持 `"` `"` `「」` `''`），剥离后命中核心句再套回原引号，一劳永逸覆盖所有被 UI 加引号的描述与台词；`dict/fix_quotes.json` 补译 8 条 NPC 台词（`Halt, vagrant...`、`I solemnly swear that I am up to no good.`、`The candles never go out here...` 等）及 1 条无引号核心句。19 条带引号展示句现 **0 残留**。

版本号递增至 `0.3.8.24`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,619 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、开场剧情仅玩家名、`pageerror` 0。

## 本地镜像噪声误杀复核与清零（2026-12-26 第二十五轮）

用户要求不再依赖截图、直接从本地镜像系统性找剩余条目。新增 `tools/audit_excluded.py`，对 `audit_bundle_full.py` 用噪声规则筛掉的 80,639 条重新按「符号包裹的展示短语 / 非音效短词 / display-key 报错」三类复核，挑出 507 条可疑项用成品 `translate()` 逐条判定，捞出 26 条真实展示文案（`dict/fix_excluded.json`）：`*Abyssal Strike*`→*深渊打击*、`*Dreadful Strike*`→*可怖打击*、`SHIFT + CLICK`→上档键 + 点击、`Attack Speed Rating Reached`→攻击速度评级已达上限、`Death Recap`→死亡回顾、`Quest Incomplete`→任务未完成、`a Critical Hit`→一次暴击、`Open Library`→打开资料库 等。

同时移除 `Season \d+` 白名单后新暴露的 3 条赛季更新文案（`Season 3 Launch & Fresh Reset`、`Season 3 Begins`、`Season 3 is now live...`）一并补译；修正泛化模板 `^Requires a (.+?)\.?$` 误把开发者报错 `Requires a non-empty array` 译成「需要一把 non-empty array」的问题，并修复 `Patch 0.3.7f` 译文残留 `DPS` 导致的 clean 回退。

终态：全量 bundle 对账 halfTranslated **0**，display-key 残留 **38 条**，逐条归类为 Vue/Nuxt 组件名、meta/图标标签、音效键与调试断言，**本地静态展示文本 0 残留**；后续若仍有漏翻，只可能来自运行时动态拼接或用户存档状态，需真实 DOM 复验。

版本号递增至 `0.3.8.23`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,610 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、开场剧情仅玩家名、布局 272/272、`pageerror` 0。

## 战斗日志片段与任务通知补译（2026-12-26 第二十四轮）

用户提交第六批真实 DOM 清单 80 条，筛除 `<meta>`、DOM id、白名单与用户账号后真实展示条目 31 条，全部补齐（`dict/fix_dom8.json` 48 条 + 4 条模板）：
- 战斗日志独立节点族：` critically hit `→暴击命中、` crushed `→碾压、` grazed `→擦伤、` missed `→未命中、` slew `→击杀、` with `→使用、` for `→造成、` took `→承受、` from `→来自、`(50% Break)`→（50% 破甲）
- 浮动提示与任务通知：`AREA CLEARED!`→区域已肃清！、`ACT CLEARED!`→幕次已通关！、`RESTORED`→已恢复、`*Deafening Roar*`→*震耳咆哮*、`Received rewards for Meadows Guardian.`→已领取草甸守护者的奖励。、`Defeat Elite Bandit Lord`→击败精英盗贼领主
- 新增 4 条模板：`reached Level (\d+)!`、`(.+) \(Rank (\d+)\)`、`Main Story: (.+)`、`You finished: (.+)`

清单展示条目命中率 31/31 = 100%，全量词典扫描确认用户数据零泄漏。

版本号递增至 `0.3.8.22`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,584 条、模板 43 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、开场剧情仅玩家名、`pageerror` 0。

## SEASON N 白名单拦截修复（2026-12-26 第二十三轮）

用户截图反馈「当前 SEASON 3」「预设 SEASON 4」未翻。根因不是漏词，而是引擎 `KEEP`/`KEEP_INLINE`/`WHITELIST_LATIN` 三处保留了 `Season \d+`，在精确词典与正则模板之前就把整串原样放行，导致既有 `^Season (\d+)$`→「第 $1 赛季」模板永远不可达；`glossary.md` 也把 `Season 3` 误列为绝对保留，与必译表「Season→赛季」自相矛盾。

修复：三处白名单移除 `Season \d+|`，模板 flags 改为 `i`（大小写不敏感），`dict/fix_season.json` 统一 `Season 1–5` 译法（原 `Season 4`→第四赛季 与模板「第 4 赛季」不一致），全部 7 个验证脚本同步移除该白名单，`glossary.md` 登记 `Season N`→第 N 赛季。现 `SEASON 3`→第 3 赛季、`SEASON 4`→第 4 赛季、`Season 12`→第 12 赛季。

版本号递增至 `0.3.8.21`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,536 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、开场剧情仅玩家名（顶部赛季标签已显示「第 3 赛季」）、布局 272/272、`pageerror` 0。

## Profession 最终定译「技艺」（2026-12-26 第二十二轮）

用户将上一轮「专长→天赋」改为「技艺」，顺带消除了与 `Talent`＝天赋 的同名撞车。基于 `dict/fix_term_talent.json` 的 152 条原「专长」源条目生成 `dict/fix_term_profession.json` 精确回改，绝不误伤 146 条 `Talent`／`Talent Tree`／`Keystone` 译文；3 条两系统并列句恢复为「技艺、天赋」。《术语表》定译 `Profession`→技艺、`Talent`→天赋，`tools/fix_abbr_all.py` 与 `Requires N profession XP in this rank` 模板同步回改「技艺」。

版本号递增至 `0.3.8.20`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,526 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、开场剧情仅玩家名、布局 272/272、`pageerror` 0。

## On Hit 触发标签与通知标题全量补齐（2026-12-26 第二十一轮）

用户截图反馈 `ON HIT` 未翻。根因：主 bundle 中 `t.triggerType === 'crit' ? 'On Crit' : 'On Hit'` 渲染为 `<span>` 并由 CSS `uppercase` 显示为全大写，词典已有 `On Hit:`→命中时：与 `On Crit`→暴击时，却缺独立 `On Hit` 键。

新增 `dict/fix_on_hit.json` 39 条：收编 `On/ON/on Hit`、`On Crit:`、`On Cooldown`、`On Miss`、`On Kill`、`On Attack`、`On Damage`、`On Cast`、`On Block`、`On Parry`、`On Evade`、`On Death`、`On Equip`、`On Tick`、`On Rest` 等触发时机标签，并顺带把 bundle 中 295 条 `addNotification` 标题全量对账后补齐剩余 21 条（`Cannot Enchant`→无法附魔、`Dungeon Cleared!`→地下城已通关！、`Item Bricked!`→物品已损毁！等）。通知标题现 **295/295 全命中**。

版本号递增至 `0.3.8.19`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,526 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、开场剧情仅玩家名、布局 272/272、`pageerror` 0。

## Profession 定译改为「天赋」（2026-12-26 第二十轮）

用户要求将「专长」统一改为「天赋」。全库 152 条含「专长」译文（其中 120 条源自 `Profession`）通过 `tools/fix_term_talent.py` 生成 `dict/fix_term_talent.json` 全量替换，`Prof. XP`→天赋经验、`PROF SPD/EFF`→天赋速度／天赋效率、正则模板 `Requires N profession XP in this rank`→「此阶位需要 N 点天赋经验」，构建链 `tools/fix_abbr_all.py` 与 `glossary.md` 同步更新。

注意：游戏内另有 `Talent`（战斗天赋树，146 条译文），与 `Profession` 同名。3 条将两系统并列的更新日志做最小区分（把 `Talent` 侧写作「天赋树」或「天赋系统」），避免「天赋、天赋」的重复表述；成品脚本内联词典中「专长」出现次数为 0。

版本号递增至 `0.3.8.18`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,489 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、开场剧情仅玩家名、布局 272/272、`pageerror` 0。

## 工具提示连词短语节点与 Luck 术语统一（2026-12-26 第十九轮）

用户截图反馈「运气 also applies to 闪避评级.」半英半中。根因：整句 `Luck also applies to Evasion Rating.` 虽在词典中，但 tooltip 把关键词拆成独立节点渲染，其中 `also applies to` 没有独立词条，导致退化为逐节点翻译时该短语裸奔；同时 `Luck` 在词典中分裂为「运气」（2 条）与「幸运」（37 条）两种译法。

修复：`dict/fix_final.json` 补 `also applies to`→同样作用于、`applies to`→适用于、`also`→同样、`Spell Dodge Rating`→法术闪避评级等连词短语节点，并统一 `Luck`→幸运；顺带收编 10 条低频展示短语（先天弱点、镶嵌宝石、产出百分比等）。`glossary.md` 登记 Luck 定译。

版本号递增至 `0.3.8.17`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,488 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、`pageerror` 0。

## Requires ... 运行时插值解锁要求整族修复（2026-12-26 第十八轮）

用户截图反馈 `Requires Fellowship Rank 1` / `Requires Fellowship Rank 3` 未翻。根因：主 bundle 中为 `` `Requires Fellowship Rank ${a}` `` 与 `` `Requires Fellowship Rank ${a} (Tavern)` `` 运行时插值，静态词典只有带尾空格的前缀 `Requires Fellowship Rank `，但 `phrasePass` 按空格拆词时 `Fellowship` 无独立词条，导致整句被 `clean()` 判半英半中回退为英文。

修复：`dict/fix_final.json` 补 `Fellowship`→同伴、`Fellowship Rank`→同伴阶位（统一「阶级/阶位」为「阶位」），`glossary.md` 同步登记；`tools/build_userscript.js` 新增 18 条 `Requires ...` 整族正则模板（同伴阶位、角色等级、技能精通、声望等级、金币、专长经验、钥匙、武器与盾牌等），模板总数 21 → 39。

版本号递增至 `0.3.8.16`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 13,468 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 2 条重量单位白名单、开场剧情仅玩家名、布局 272/272、`pageerror` 0。

## Bundle 全量词法总对账与缩写译文回归修复（2026-12-26 第十七轮）

用户要求「一步到位，直接对比 bundle 与词典」。新增 `tools/audit_bundle_full.py` + `.mjs`：逐字符法扫描全部 36 个 `_nuxt` JS 的单/双/反引号字面量，按 `${...}` 插值与换行切分为静态片段，过滤代码/CSS/路径/图标/音效/调试断言后用成品脚本的 `translate()` 逐条判定命中；`tools/audit_summary.py` 按 `label/name/description` 等展示字段汇总残留。

对账结果：17,550 个候选，原命中 11,210（63.16%）。查明三项系统性问题并一次修净：
1. **0.3.8.13 缩写白名单收紧的连锁回归**：旧译文 137 条含 `HP/MP/AC/XP/MF/CD/DPS/Lv.` 被 `clean()` 判半英半中而静默回退；另有 `MP/CD/DPS/Prof.` 无独立词条。新增 `dict/fix_abbr_all.json` 145 条全量替换，静态覆盖率从 82.98% 回升至 84.35%。
2. **高置信展示文本 1,223 条**：7 片并行补译（`dict/out/bshard_*.json`、`b2shard_*.json`），覆盖技能/敌人/地名/成就/描述/更新日志与单词标题式短标签；另手工收尾 12 条（`dict/fix_final.json`）。
3. **引擎健壮性**：`lookup()` 增加 `typeof` 判定，修复 `__proto__` 字面量触发对象字面量原型语义导致 `translate()` 抛异常；构建器分片正则加注释防止再次误写成 `tsshard_`。

终态：词典 13,466 条、模板 21 条，bundle 候选命中 12,618（71.90%），display-key 维度残留仅 38 条（Vue/Nuxt 组件名、音效键、meta 标签、调试断言，展示叙事 100% 覆盖）；半英半中 0、占位符不一致 0；主流程 0、悬停全扫仅 2 条重量单位白名单（`0.3 kg`、`2.4 kg`）、开场剧情仅玩家名、布局 272/272、`pageerror` 0。

版本号递增至 `0.3.8.15`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。

## 名册展开/收起 tooltip 与同族短标签补齐（2026-12-26 第十六轮）

用户截图反馈多角色侧栏的 `EXPAND ROSTER` / `COLLAPSE ROSTER` tooltip 未翻。定位到主 bundle 中 `collapse-tooltip: M(f) ? "Collapse Roster" : "Expand Roster"`，属自定义 tooltip 组件的 `content` prop，此前 DOM 提取未覆盖该组件。

顺带用静态扫描把 bundle 中全部 47 条「动作 + 名词」短语与 16 条全大写短标签与现有词典对账，一次补齐 28 条（`dict/fix_dom7.json`）：`EXPAND/COLLAPSE ROSTER` → 展开/收起名册、`Hide Compare` → 隐藏对比、`Open Slot` → 开启槽位、`Unlock Act` → 解锁幕次、`Upgrade Cost` → 升级费用、`PASSIVE SETS` → 被动技能组、`RUNE SETS` → 符文组、`TALENT SETS` → 天赋组、`SKILL PRESETS` → 技能预设、`CRAFTING SUCCESS` → 锻造成功、`ITEM CRAFTED` → 物品已锻造、`NO CRIT` → 未暴击、`PENALTY ACTIVE` → 惩罚生效中、`NOT SUPPORTED` → 不支持等。`Roster → 名册` 已回写 `glossary.md`。

版本号递增至 `0.3.8.14`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 12,161 条、模板 21 条，半英半中 0、占位符不一致 0；主流程 0 残留、悬停全扫仅 3 条白名单（`0.3 kg`、`2.4 kg`、`SHIFT`）、开场剧情仅玩家名、布局 A/B 272/272、`pageerror` 0。

## 全量属性缩写收编（159 项，2026-12-26 第十五轮）

用户截图反馈 `CDR` 未翻。用 `tools/check_abbr.py` 提取主 bundle 全部 `abbreviation:` 注册表（157 项）+ 全大写 `shortLabel`（16 项），发现除 `STR/DEX/INT/WIS/CON/CHA` 外，还有 `CDR`、`CRIT`、`BLOCK`、`PARRY`、`EVADE`、`MF`、`XP`、`HP5`、`MP5`、`INV`、`SPR`、`FRT`、`INS`、`PRI`、`SEC`、`SPD` 等一百余项未译。

新增 `dict/abbr.json` 全量收录 **159 项**缩写（含 `Lv.`→等级），`dict/fix_abbr_notes.json` 修订 12 条含 `HP5/MP5/Lv.` 的旧译文；引擎与验证脚本的 `KEEP`/`WHITELIST_LATIN` 移除 `HP/MP/AC/XP/MF/CD/DPS/Lv.` 等展示缩写白名单，新增血条数值模板 `/ (\d+) HP|MP`，`glossary.md` 同步更新绝对保留清单。

版本号递增至 `0.3.8.13`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 12,134 条、模板 21 条，159/159 缩写全部命中，半英半中 0、占位符不一致 0，主流程 0 残留、悬停全扫仅 3 条白名单（`0.3 kg`、`2.4 kg`、`SHIFT`）。

## 缩写 TEN 误译为数词修复与韧性术语统一（2026-12-26 第十四轮）

用户指出此前「图标 + +4%」实际是 `TEN`（Tenacity 韧性缩写），却被误译成数词「十」。根因：`TEN` 作为数词进入词典，且 `Tenacity` 在不同分片分别译作「坚韧」/「韧性」，术语不统一。

新增 `dict/fix_dom6.json`：`TEN`/`Ten`/`TENACITY`/`Tenacity` 统一为「韧性」，`SPIRIT`→精神（伤害类型总类，叙事性 `Spirit` 仍译「灵魂」），`PHYSICAL`→物理，`Capped at 80%.`→上限 80%。全库扫描确认无其他数字词误译；规则回写 `glossary.md`。

版本号递增至 `0.3.8.12`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 12,004 条，半英半中 0、占位符不一致 0，主流程/开场剧情/中英切换回归通过。

## 构建器分片正则修复与全量词典回编（2026-12-26 第十三轮）

用户截图反馈 `PROTECTION` 未翻。追查发现更严重的构建缺陷：`tools/build_userscript.js` 的分片正则误写为 `/^(?:t|ss|e)hard_\d+\.json$/`，只匹配了 `sshard_*`，导致此前已翻译的 **986 条模板片段（`tshard_00..02`）与 518 条叙事补漏（`eshard_00..01`）共 1,373 条从未编入成品**——这正是用户反复从真实 DOM 抓到模板碎片的原因。

修复正则为 `/^(?:ts|ss|es)hard_\d+\.json$/`，并补 `PROTECTION`→防护等全大写标签到 `dict/fix_dom5.json`。成品词典从 10,626 条跃升至 **11,999 条**（1,004,716 字节），`PROTECTION`、` Armour Mastery`、` Attribute Points`、冒险事件叙事等全部生效。版本号递增至 `0.3.8.11`。

全量回归通过：半英半中 0、占位符不一致 0、悬停全扫仅 4 条白名单、主流程 0 残留、开场剧情仅玩家名、布局 272/272、`pageerror` 0。跟版纪律：每次构建后必须核对成品 `dictSize` 与分片并集一致。

## 英文连词节点与 tooltip 碎片补齐（2026-12-26 第十二轮）

用户实机截图反馈「决定你减免或抵抗所受🔥火焰 or 🌿酸蚀 伤害。」与多处 `of` 残留。根因：bundle 中 `z('span', ..., ' or ')`、`join(' or ')`、`join(' and ')` 等把英文连词作为**独立文本节点**插入，词典未收录这些带空格连词节点。

新增 `dict/fix_dom5.json` 共 97 条：`' or '`→`' 或 '`、`' and '`→`' 与 '`、`' of '`→`' 的 '` 及裸词 `or/and/of`，加上 139 条清单中的 90+ 条机制/tooltip 碎片与 `damage.`→「伤害。」。全库扫描中文译文确认 `of`/`or` 残留归零。

版本号递增至 `0.3.8.10`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 10,626 条，半英半中 0、占位符不一致 0；悬停全扫仅 4 条白名单，主流程/开场剧情/中英切换回归通过。

## 属性简称与 tooltip 碎片全量汉化（2026-12-26 第十一轮）

用户 168 条清单并特别提醒「属性简称记得也翻一下」。核查发现 `WIS` 已译「感知」，但 `STR/DEX/CON/CHA` 全大写简称未作为独立键入词典，同类统计缩写 `PHY/ELE/NAT/DOT/DEF/RES/REP/EHP` 与 `AUTO SLOTS/COST EFFIC/CAST SPD/PROF SPD/PROF EFF` 亦未译。

新增 `dict/fix_dom4.json` 共 126 条：六项属性简称（STR→力量、DEX→敏捷、INT→智力、WIS→感知、CON→体质、CHA→魅力）、13 项统计/槽位缩写、以及 100+ 条属性/技能 tooltip 拆分碎片（含 `Uses your`→使用你的，避免被 phrasePass 拆成「使用次数 你的」）。统一规则回写 `glossary.md`。

版本号递增至 `0.3.8.9`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 10,529 条，半英半中 0、占位符不一致 0；悬停全扫仅 4 条白名单，主流程/开场剧情/中英切换回归通过。

## 叙事来源核查与全量补漏（2026-12-26 第十轮）

用户询问「其他冒险叙事是否因服务器下发而抓不到」。核查结论：**全部静态硬编码在主 bundle**（事件注册表 `pet`/`met` 等），`/api/` 仅用于图标与账号找回，Firebase/Firestore 仅用于可选云存档与账号恢复，不存在服务端下发的游戏叙事。

用 `tools/extract_events_all.py` 对主 bundle 全部展示字段做全量对账：3,501 条静态片段中 518 条未译（此前提取器过滤过严误杀）。分 2 片并行翻译 518 条并合并进成品；`tools/verify_events.py` 复验覆盖率 **3,462/3,501 = 98.89%**，剩余 39 条全为音效名（`1H Axe chop impact`）、图标名（`i-lucide:*`）与调试断言，展示叙事 100% 覆盖。

版本号递增至 `0.3.8.8`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。全量回归通过：半英半中 0、占位符不一致 0、悬停全扫仅 4 条白名单、主流程 0 残留、开场剧情仅玩家名、布局 272/272。

## 冒险事件叙事与设置项补齐（2026-12-26 第九轮）

用户 3 张冒险事件截图 + 190 条真实 DOM 清单：新增 `dict/fix_dom3.json` 共 77 条，覆盖 3 条整句冒险事件叙事（暴涨河水冲垮石桥、山崩阻断道路、逃难家庭路边乞讨）及其被拆开的前后片段，以及战利品缓冲栏说明、命中/受伤机制提示、敌人变种名（嗜血狐、狂暴野兔等）、音频静音与设置项、赛季/幕次、账户按钮等。清单展示条目 100% 覆盖；用户邮箱/UID/角色名零泄漏（已全量扫描 `dict/`）。

版本号递增至 `0.3.8.7`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。词典 10,403 条，半英半中 0、占位符不一致 0；悬停全扫仅 4 条白名单，主流程/开场剧情/中英切换回归通过。

## 开场剧情逐词动画半英半中修复（2026-12-26 第八轮）

用户截图反馈「The 王国 of 阿比加德 is not 正在倒下」式半英半中。根因：开场剧情每个词包在独立 `<span>`、词间空格由 CSS `flex gap` 承担，DOM 文本直接拼合为 `TheKingdomofAbilegard...`，整句模板失配，退化为逐词翻译。

修复（`build/engine.js`）：
- 新增 `wordSpanNodes` 识别逐词动画容器，按空格 `' '` 拼合各 `<span>` 原文，命中整句模板后按中文句读分句回填到多个词节点，保留 `flex-wrap` 排版；
- `trNode` 禁止对逐词动画的词节点单独翻译，杜绝半英半中；
- `matchPattern` 同时尝试 `norm(input)` 兼容首尾换行。

验证（`tools/verify_intro.mjs`、`report/intro_zh.png`）：开场剧情残留从 65 条半英半中降至 **1 条**（玩家自定义名 `Hero`，按用户数据保留），文本节点 193 → 99，分句排版纯中文；全量回归通过。版本号递增至 `0.3.8.6`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。

## Allocate / 账号提示 / 动态点数补译与用户数据保护（2026-12-26 第七轮）

用户 3 张实机截图 + 98 条真实 DOM 清单：筛除 `<meta>`/DOM id、逐词动画单字与用户邮箱/角色名后，补译 `Allocate`（分配）、`Allocate All/Refund All/Allocate Max`、`Increase/Decrease`、`Signed in with Google`、`Google Sign-In Failed`、`Invalid Name` 等 24 条同族条目；新增 3 条模板：
- `^No previous save found\. Your new character will be secured with (.+)\.$` → `未找到已有存档。你的新角色将绑定至 $1。`
- `^(\d+) Points? Remaining\s*$` → `剩余 $1 点`
- `^grants you \+(\d+)%$` → `使你获得 +$1%`

**用户数据保护**：邮箱与自建角色名绝不写入词典（`dict/` 全量扫描确认无泄漏），由正则捕获组原样透传；同步调整 `matchPattern` 的 clean 校验——先从输出中剔除捕获组原文再检查模板固定文案是否含未译拉丁字母，避免把合法邮箱当半英半中回退。

版本号递增至 `0.3.8.5`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。回归通过：词典 10,326 条、模板 19 条，半英半中 0、占位符不一致 0，悬停全扫仅 4 条白名单，主流程 0 残留，布局 A/B 272/272。

## Refund / Reclaim 同族补译与版本号递增（2026-12-26 第六轮）

用户实机截图反馈 `REFUND` 按钮与 `Reclaim 1` 未译（仅「声望」已翻）。根因：这两个是属性点分配界面的运行时三元模板（`Spend 1 ${label}.` / `Reclaim 1 ${label}.`）与独立按钮，词典仅有带尾空格的 `Reclaim 1 ` / `Spend 1 `。

`dict/fix_dom.json` 补 9 条同族条目（`Refund/REFUND` → 退还、`Reclaim/RECLAIM` → 领取、`Reclaim 1` → 领取 1、`Spend 1` → 花费 1、`Spend` → 花费、`Refunded` → 已返还、`attribute points.` → 属性点。），并新增 1 条整句模板 `^Refunded (\d+) attribute points\.$` 防止短语匹配把 `points.` 误译为「剩余点数」。版本号递增至 `0.3.8.4`（成品 `@version`、构建器 `VERSION`、漏翻提取器同步）。回归通过：词典 10,313 条、模板 15 条，半译 0、占位符不一致 0，悬停全扫仅 4 条白名单，主流程 0 残留。

## 属性简称全量汉化与版本号递增（2026-12-26 第五轮）

用户要求属性简称 `STR/DEX/INT/WIS/CON/CHA` 在展示层也翻为中文。修订 10 条译文（`dict/fix_dom.json` 6 条 + `dict/hover_fix.json` 4 条），如 `(+1 per 10 CHA above 10)` → `（魅力每超过 10 点 +1）`；`glossary.md` 将六项简称从「绝对保留」移入「必译统一表」；引擎与验证脚本的 clean 白名单移除 `STR|DEX|INT|WIS|CON|CHA` 以严格拦截残留。

版本号递增至 `0.3.8.3`（`@version`、构建器 `VERSION`、`漏翻提取器.user.js` 同步）。全量回归通过：六项属性译文均为纯中文，悬停全扫仅 4 条白名单，布局 A/B 272/272，主流程与中英切换通过，半英半中 0、占位符不一致 0。

## 真实 DOM 漏翻清单补译与版本号递增（2026-12-26 第四轮）

用户提供真实 DOM 提取清单（36 条），筛出 26 条展示文本片段（其余 10 条为 `<meta>` 属性与布尔/主题值，非展示文案，不译）。新增 `dict/fix_dom.json` 补齐 22 条此前被 `<span>` 拆开的拼接片段（如 `A master of stealth...the`、`gets the job done.`、`(+1 per 10 STR/DEX/INT/WIS/CON/CHA above 10)`、`) based on your attribute value.`、`weapons effectively with +2 Hit...` 等），其余 4 条已在既有词典命中。

清单展示条目命中率 **26/26 = 100%**。按用户要求同步递增版本号：`@version` 与 `tools/build_userscript.js` 的 `VERSION` 均为 `0.3.8.2`，`漏翻提取器.user.js` 同步为 `0.3.8.2`。

全量回归：创建页/主界面 0 残留、设置面板仅 1 条 UA、悬停全扫仅 4 条白名单、布局 A/B 272/272 节点一致、英文模式 0 汉字、半英半中 0、占位符不一致 0、`pageerror` 0。

## 属性面板布局回归修复（2026-12-26 第三轮）

用户截图反馈属性面板六项标签竖排挤成一列。根因：上一轮 `trCombined` 递归收集后代文本节点时跨越了块级布局元素，把分散在多个属性格中的文字合并进首个文本节点，导致 CSS 布局塌陷。

修复：
- `collectTextNodes` 仅允许跨越语义内联标签（`SPAN/EM/STRONG/B/I/SMALL/MARK/ABBR/TIME/SUP/SUB/U/S`），遇到块级/布局元素立即中止；
- `trCombined` 只接受**精确整句命中**（`lookup` 或 `matchPattern`），禁止 `phrasePass` 兜底跨节点合并；
- 顺带把 `Sign` 按钮译名从「签名进入」改为「进入」，避免窄按钮四字换行。

A/B 验证（`tools/verify_layout.mjs`，原版 vs 汉化）：文本节点总数 **272 vs 272**、属性标签 **5 vs 5**，各自独立位于对应 `DIV` 内、x 坐标一致；截图 `report/layout/en.png` 与 `zh.png` 布局对齐。悬停层复扫仅 4 条白名单，主流程/中英切换回归通过。

## Tooltip 半英半中实机反馈修复（2026-12-26 第二轮）

用户实机截图指出 tooltip 层出现「盗贼 gets the job done」「ATTRIBUTE EFFECTS」「WRATH MASTERY」等半英半中与漏译。根因与修复：

1. **内联 `<span>` 高亮导致整句失配**：职业描述等句子被 `<span>` 拆开，原 `trCombined` 只拼直接子文本节点，拼出残句 → 退化为逐节点翻译。改为递归收集后代文本节点 + 用 `ORIG` 原文拼合，整句命中后写回首节点、其余置空（仅改 `nodeValue`）；同时允许已部分汉化的混排节点自愈重译。
2. **运行时模板与短标签缺口**：新增 `tools/extract_templates.py`（986 条模板静态片段）、`tools/extract_short.py` + `tools/prep_short.py`（1,321 条短标签），3+4 个分片并行翻译；`dict/hover_fix.json` 收录实机 hover 全扫补译；构建器为带空格片段生成 trim 别名，并把 `STR/DEX/INT/WIS/CON/CHA` 纳入 clean 白名单。

修复后验证：
- 5 张反馈截图中的全部英文文本 **100% 覆盖**（`tools/check_screenshots.js`）
- 创建页 10 个职业卡片 hover tooltip：残留 **0**（`tools/verify_tooltip.mjs`）
- 游戏内 89 个悬停目标全扫：残留仅 4 条白名单（`0.3 kg`、`2.4 kg`、`SHIFT`、`SLASH`），`pageerror` **0**（`tools/verify_tooltip2.mjs`）
- 主流程 / 设置面板 / 深度面板回归：创建页与主界面 **0**，设置面板仅 1 条浏览器 UA，英文模式 0 汉字，中英往返通过
- 静态语料校验：词典 10,275 条，半英半中 **0**，占位符不一致 **0**

## 翻译质量复查与术语统一（2026-12-26 补检）

- 分片冲突：`0`（24 个分片同一原文零异译）；随机抽查 25 条译文，语义准确、无显著机翻腔。
- 「原样保留」条目逐类筛查：931 条疑似项中，绝大多数为音效键（`1H Sword swing whoosh`）、CSS 变量、kebab-case ID、Firebase/Vue 报错码；仅 2 条真实展示片段补译（`servers within the European Union`、`Enemy Afflicted (General Feedback)`）与 1 条 `alt` 文本补译（`Viewport preview`）。
- 术语漂移修订 41 条（只改译文 value，不动 key），统一规则已回写 `glossary.md`：
  - `Tradllway` → 特拉德韦；`Lord Edvard` → 爱德华勋爵；`Abileslum` → 阿比斯勒姆
  - `Mistwood` → 雾林；`Keystone` → 核心天赋（与 `Cornerstone` 基石区分）；`Vitriol` → 矾油
- 深度面板遍历（`tools/verify_deep.mjs`）：6 个面板，残留仅 2 条环境诊断串（`1440x960 · 1.07 MB`、浏览器 UA），`pageerror` 0。
- 审计脚本：`tools/quality_audit.py` → `report/quality_audit.json`。

## 验证结果

- [x] 游戏名定中文译名「卡塞尔放置」，已回写 `glossary.md`、`README.md`、页面 `<title>`、成品文件名；游戏内第三方品牌仍保留原文
- [x] 全量镜像完成：`MIRROR.md5` 984 行，逐文件 MD5，0 下载失败
- [x] 三重扫描执行：运行时巡检（`window.__cathcZH` API 存在、`bootAt: interactive`）、DOM 残留扫描（含属性）、静态碎片扫描（`tools/static_check.mjs`，与成品同源 `translate()`）
- [x] 覆盖全部后期内容：静态语料含全部任务、装备、地下城、专长、赛季与更新日志文本
- [x] 占位符多重集不一致数：`0`
- [x] 半英半中输出数：`0`
- [x] 非展示位置 token 差异：`0`（覆盖层只改展示文本节点与属性，不改 DOM 结构/ID/存档键）
- [x] 术语一致性：24 个分片按同一 `glossary.md` 翻译，占位符 0 偏差；65 条不同英文映射同一中文均为同义短标签，无冲突登记
- [x] 中英切换入口位于**游戏设置面板内**（`[data-cathc-zh-ui="lang"]` 注入在「游戏选项」容器，非角落浮动按钮）；默认中文；`Alt+L` 切英文后 `document.title` 恢复 `CathcIdle`、汉字数 `0`、`lang: en`，往返通过
- [x] 脚本管理器菜单 + `Alt+L` / `Alt+R` 快捷键可用；`@grant GM_registerMenuCommand` 有降级保护
- [x] 玩家数据保护：玩家名动态加入跳过名单；只改文本节点 `nodeValue`，无 `insertBefore` 报错（`pageerror` 0）
- [x] 干净重放：`node tools/build_userscript.js` 输出与交付脚本一致

### 规范例外说明

1. **残局存档**：游戏本体为客户端 localStorage 存档，但本项目交付物是油猴覆盖层而非本地游戏包；改写玩家存档位存在风险且不符合「不改游戏本体」约束。替代证据为「全量 bundle 静态语料校验（10,523 条）+ 真浏览器爬屏遍历截图（`report/zh_*.png`、`report/en_*.png`）+ 完整镜像 MD5」。后期内容已通过静态语料全量覆盖。
2. **切换入口**：游戏确有设置面板（报告 → 游戏选项），故未采用脚本管理器菜单作为唯一入口，而是按全局规范注入设置面板内，并额外提供菜单与快捷键。

## 已知限制与跟版策略

- 图片内嵌文字（像素画/横幅）不在文本层覆盖范围内；本游戏核心文字均为 DOM/文本节点。
- 上游更新改 bundle hash 后，新增字符串需补译；固定步骤见 `docs/汉化方案.md` 第六节。
- 开场剧情逐词打字机动画已整句合译并分句回填，无半英半中；玩家自定义角色名按用户数据保留原文。
- 离线验证通过 Playwright 路由把线上域名映射到本地镜像，未连 Firebase；控制台中 `auth/network-request-failed` 为离线模拟所致，线上正常使用不受影响。

## 发布产物清单

- 成品脚本：`卡塞尔放置-简中汉化.user.js`（MD5 `1070cc493b3c184bfe370656d9b28530`）；辅助脚本 `漏翻提取器.user.js`
- `@name`：卡塞尔放置（CathcIdle）简体中文汉化；`@version 0.3.8.36` 与构建器 `VERSION` 一致
- `@match`：`https://www.cathc-idle.com/*`、`https://cathc-idle.com/*`
- `@icon`：`https://www.cathc-idle.com/favicon.png`（真实 PNG）
- `@run-at document-start`，`@grant GM_registerMenuCommand`
- 发布渠道：本地交付（未上传脚本猫，用户本次未要求发布）
- 项目已整理为 GitHub 就绪：`README.md`、`.gitignore`、`docs/汉化方案.md`、`glossary.md`、`report/acceptance.md`

## 反馈与维护台账（发布后追加）

| 日期 | 反馈原文 | 根因 | 修复条目 | 同族扫描命中 | 回归 | 备注 |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | 暂无反馈 |
