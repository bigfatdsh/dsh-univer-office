# dsh-univer-office（清单级 fork，仅用于 DSH 0.3.0-rc.1）

上游：[dream-num/dsh-univer-office](https://github.com/dream-num/dsh-univer-office) v0.7.0（Apache-2.0）。
本仓库**不含**上游 152 MB 产物，只保存让它在 DSH 0.3.0-rc.1 上能被加载的那些声明改动。

## 问题

`dsh-univer-office@0.7.0` 的 `peerDependencies` 把 DSH 依赖写成：

```
"@deepseek-ai/dsh-tools": "^0.2.0-rc.1 || ^0.2.1-rc.3 || ^0.2.2-rc.1"
```

DSH 0.3.0-rc.1 起，加载前会做版本门校验。以上区间不含 `0.3.x`，于是：

```
error.code = incompatible-version
runtimeVersion = 0.3.0-rc.1
rows: []          ← 一个插件行都没插入
```

`rows: []` 意味着 Host 插件与 Web 客户端都没挂载：14 个 `univer_*` 工具、内联预览、浮动 Worktree 窗口全部消失，
而 UI 上只会表现为"插件像是没装"。

上游截至 2026-12-13 还没发适配 0.3.x 的版本（npm `latest` = 0.7.0，GitHub 最新 tag `v0.7.0`）。

## 改动（三处，代码零改动）

| 字段 | 上游 | 本 fork |
|---|---|---|
| `version` | `0.7.0` | `0.7.0-dsh030.1` |
| `engines.dsh` | 无 | `^0.3.0-rc.1` |
| 8 个 `@deepseek-ai/dsh-*` peer | 到 `^0.2.2-rc.1` 为止 | 各并上 `\|\| ^0.3.0-rc.1` |

`engines.dsh` 一旦存在就**单独决定**版本门（peer 区间不再参与判定），peer 的放宽只是让声明保持诚实。

判定依据是"声明过期"而不是"接口破坏"：它用到的 15 个 `@deepseek-ai/*` 包在 0.3.0-rc.1 里全部存在，
`ctx.tools.register/restrict`、`tools/change`、`tools/post-execute`、`agent/created` 均未变，
包内也没有 0.3.0 改名/移除项（`environment → exec-host`、`client-ui-rewind`、`cachedPredecessorTitle`）的引用。

## 怎么用

```bash
# 1) 取上游产物（离线包也在 diannao-yonghu-beifen 仓库的 plugins/registry/ 下）
npm pack dsh-univer-office@0.7.0 --registry=https://registry.npmmirror.com
tar -xzf dsh-univer-office-0.7.0.tgz
# 2) 应用本 fork 的声明
node scripts/apply-fork.mjs --pkg ./package            # 先看改前/改后
node scripts/apply-fork.mjs --pkg ./package --write
# 3) link: 装法不会替 fork 装依赖，必须在 fork 目录里装一次运行时依赖
cd ./package && pnpm install --prod --registry=https://registry.npmmirror.com
# 4) 装进 DSH profile（先把 registry 版 remove_bundle 掉）
plugin_manager install_bundle  target: <fork 目录的绝对路径>
```

装好后 `list_bundles` 里 `dsh-univer-office` 的 `error` 应为空、`rows` 里出现 `univer` 行，`list_plugins` 里
`include:univer` 为 `fiberPhase: "active"`。

## 何时弃用

上游发布支持 `0.3.x` 的版本后，删掉本 fork、重新 `install_bundle` 上游包即可，**不要**把这个声明改动回灌给上游之外的任何地方。

## 许可

上游代码与产物归 DreamNum Co., Ltd.，Apache-2.0；本仓库只包含本 README、许可证、清单覆盖件与一个应用脚本。
