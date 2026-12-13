# Changelog

## 0.7.0-dsh030.1 — 2026-12-13

首个 fork 版本，对应上游 `dsh-univer-office@0.7.0`，代码零改动：

- 新增 `engines.dsh: ^0.3.0-rc.1` —— DSH 0.3.0-rc.1 的版本门只认这个字段；上游 8 个
  `@deepseek-ai/dsh-*` peer 区间只到 `^0.2.2-rc.1`，会被判 `incompatible-version`，bundle `rows` 为空。
- 8 个 peer 区间各并上 `|| ^0.3.0-rc.1`，保持声明与实测一致。
- `version` 改为 `0.7.0-dsh030.1`，避免与上游版本混淆。
- 实测（DSH 0.3.0-rc.1 / Windows）：`list_bundles` 无 error、`rows:[{rowId:"univer"}]`，
  `include:univer` 为 active；`univer_new / worktree / unit / execute / export / inspect` 真实调用全部通过，
  CSV 导出内容正确。
- 已知坑：`link:` 安装不会把 fork 的运行时依赖装进 profile，必须在 fork 目录内
  `pnpm install --prod`，否则宿主报 `ERR_MODULE_NOT_FOUND: Cannot find package '@puppeteer/browsers'`。
