# 卡塞尔放置（CathcIdle）简体中文汉化

面向网页放置 RPG **CathcIdle**（<https://www.cathc-idle.com/>）的简体中文用户脚本，运行时覆盖层实现，**不修改游戏源码、存档键与逻辑，零外部请求**。

## 功能

- 默认简体中文，游戏内「报告 → 游戏选项」顶部可一键切换中英；快捷键 `Alt+L` 切语言、`Alt+R` 重扫界面。
- 完整覆盖主界面、背包、装备、技能、天赋、任务、商店、城镇、地下城、更新日志、隐私政策与关于页；保留更新日志中的橙色 `<strong>` 加粗与彩色关键词图标 token。
- 支持运行时装备名组合（272 项词缀前缀/后缀）、怪物变种组合（1,950 种）、相对时间与倒计时（`Last Sync: 13m`、`1H 47M LEFT`、`Next Sync: 27:42`）、动态模板与属性缩写必译。
- 玩家自定义角色名、邮箱等用户数据动态跳过，不写入词典、不改写。

## 安装

浏览器安装 Tampermonkey / ScriptCat 后，直接安装本脚本即可。访问 <https://www.cathc-idle.com/> 并刷新生效。若从管理器更新，请「覆盖全文保存」并硬刷新（`Ctrl+Shift+R`）。

## 源码与反馈

- GitHub：<https://github.com/LinLei0102/cathc-idle-zh>
- 问题反馈：<https://github.com/LinLei0102/cathc-idle-zh/issues>
- 术语表、验收报告与可复跑工具链均在仓库中。

许可：MIT。原游戏及美术、音频、字体版权归原作者所有。
