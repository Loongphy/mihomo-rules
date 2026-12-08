# Mihomo 分流规则

自用，仅作为学习用途，针对常用网站和软件分流。

> [!CAUTION]
> Cursor 使用 Claude 模型需开启 TUN 模式，非 Windows 用户需要调整 PROCESS-NAME 规则。

## DNS

DNS 配置我更倾向于在客户端配置，请参考 [dns.yml](./dns.yaml) 自行配置。

目前使用的是：

- 桌面端 [Sparkle](https://github.com/xishang0128/sparkle)
- 安卓端 [FClash](https://github.com/chen08209/FlClash)

## 端口分流

- 目的：为特定应用指定线路
- 场景：你希望指纹浏览器走香港节点，同时又希望某个游戏客户端走日本节点以获得更低的游戏延迟。
- 实现：

1. 在指纹浏览器的代理设置中，将代理服务器设置为 SOCKS5 代理 127.0.0.1:42000。
2. 在游戏加速工具（如 Proxifier）或游戏客户端内置的代理设置中，将代理服务器设置为 127.0.0.1:42001。

效果：两个应用通过连接不同的端口，实现了自动分流，互不干扰，无需编写复杂的域名或进程名规则。

```yaml
listeners:
  - { name: hk-port, type: mixed, port: 42000, proxy: 🇭🇰 香港自动 }
  - { name: jp-port, type: mixed, port: 42001, proxy: 🇯🇵 日本自动 }
```

## 微软分流

> [!WARNING]
> **历史白名单方案已废弃**：原白名单方式因 Bing Rewards、Xbox / Game Pass、Microsoft Store、Copilot 等业务依赖大量跨子域的认证、地区判定与风控接口（如 `prod.rewardsplatform.microsoft.com`、`emerald.xboxservices.com`、`fpt.microsoft.com`、`commerce.microsoft.com`），漏收其中一环即会导致出口 IP 不一致或触发异常，且每新增业务域都需要抓包补全、维护成本高；改为黑名单制后，微软域名家族整体走 `Ⓜ️ Microsoft` 即可保证业务链路出口一致，只需把大流量下载与 CDN 放进直连规则集。

```yaml
rule-providers:
  ms-direct:
    type: http
    behavior: classical
    format: yaml
    url: "https://cdn.jsdelivr.net/gh/Loongphy/mihomo-rules@main/ms-direct.yaml"
    path: ./rules/ms-direct.yaml
    interval: 86400

rules:
  # 遥测/埋点直接拒绝（须在 ms-direct 与 microsoft 之前）
  - GEOSITE,microsoft@telemetry,REJECT
  - DOMAIN-SUFFIX,aria.microsoft.com,REJECT
  - DOMAIN-SUFFIX,clarity.microsoft.com,REJECT
  - DOMAIN-SUFFIX,bat.bing.com,REJECT
  - DOMAIN-SUFFIX,bat.bing.net,REJECT
  - DOMAIN-SUFFIX,arc.msn.com,REJECT

  # github 必须在 microsoft 之前（geosite:microsoft 包含 github）
  - GEOSITE,github,🚀 默认

  # 下载/更新/CDN/同步直连列表 + Edge 地区判定直连（必须在 microsoft 之前）
  - RULE-SET,ms-direct,DIRECT
  - DOMAIN-SUFFIX,edge.microsoft.com,DIRECT
  - DOMAIN,config.edge.skype.com,DIRECT
  - DOMAIN-SUFFIX,api.cdp.microsoft.com,DIRECT

  # 整个微软家族（含 Bing Rewards / Xbox / M365 / Copilot / openai.azure.com）统一走 Ⓜ️ Microsoft
  - GEOSITE,microsoft,Ⓜ️ Microsoft
  - DOMAIN-SUFFIX,microsoftrewards.com,Ⓜ️ Microsoft  # geosite:microsoft 漏收

  # 其余海外 AI 兜底（排在 microsoft 之后，避免抢走微软 AI / Azure OpenAI）
  - GEOSITE,openai,💬 OpenAI
  - GEOSITE,category-ai-!cn,💬 OpenAI
```

### 规则说明

| 分类 | 规则 / 域名 | 策略 | 作用说明 |
|---|---|---|---|
| Edge Copilot 开关 | `edge.microsoft.com` `config.edge.skype.com` `api.cdp.microsoft.com` | `DIRECT` | `msedge.exe` 定期拉取 ECS 功能开关并按请求 IP 下发地区配置；直连返回 CN 配置从而隐藏 Copilot 侧栏图标，注释或删除这 3 条落入 `Ⓜ️ Microsoft` 即可恢复图标（`Local State` 的 `variations_country` 需重启 Edge 后随下次下发刷新） |
| 遥测 / 埋点拦截 | `microsoft@telemetry` `aria.microsoft.com` `clarity.microsoft.com` `bat.bing.com` `bat.bing.net` `arc.msn.com` | `REJECT` | 拦截纯上报与广告跟踪通道（ARIA 管道、Clarity、Bing 广告跟踪、MSN 广告上报），不影响业务功能 |
| 网络连通性检测 | `msftncsi.com` `msftconnecttest.com` | `DIRECT`（`ms-direct`） | Windows 系统网络连通性（NCSI）探测，防止误判无网络连接 |
| 系统 / Store / Xbox 分发 | `delivery.mp.microsoft.com` `dsp.mp.microsoft.com` `storeedgefd.dsx.mp.microsoft.com` `storeedge.microsoft.com` | `DIRECT`（`ms-direct`） | Windows Update、传递优化（DO）及 Microsoft Store / Xbox 游戏安装包高速下载分发 |
| 系统与官方下载 | `windowsupdate.com` `update.microsoft.com` `download.microsoft.com` `download.prss.microsoft.com` `software-download.microsoft.com` `adl.windows.com` `emdl.ws.microsoft.com` `wdcp.microsoft.com` | `DIRECT`（`ms-direct`） | 系统补丁、官方镜像、VSCode/Playwright 安装包（`download.prss`）、Edge/商店元数据与 Defender 云特征库下载 |
| 软件源 / 容器镜像 | `packages.microsoft.com` `mcr.microsoft.com` | `DIRECT`（`ms-direct`） | Linux 软件仓库与 Microsoft 容器镜像拉取 |
| 开发工具与扩展 | `download.visualstudio.microsoft.com` `vsassets.io` `vscode-cdn.net` `update.code.visualstudio.com` `code.visualstudio.com` `nuget.org` `powershellgallery.com` `cdn.winget.microsoft.com` | `DIRECT`（`ms-direct`） | VS 安装器、VS/VSCode 扩展市场与更新、NuGet 包、PSGallery 模块及 WinGet 源 |
| Office / OneCDN / 静态 CDN | `officecdn.microsoft.com` `officecdn-microsoft-com.akamaized.net` `cdn.office.net` `resources.office.net` `osi.office.net` `static.microsoft` `sfx.ms` `msocdn.com` `msecnd.net` `msedge.net` `wcpstatic.microsoft.com` `uhf.microsoft.com` `cdn-dynmedia-1.microsoft.com` `img-s-msn-com.akamaized.net` `assets.msn.*` `img-s.msn.cn` | `DIRECT`（`ms-direct`） | Office Click-to-Run 更新、OneCDN / Teams / MSN / 官网门户纯静态资源与图片 CDN |
| OneDrive / SharePoint 同步 | `storage.live.com` `api.onedrive.com` `1drv.com` `1drv.ms` `sharepoint.com` `sharepointonline.com` | `DIRECT`（`ms-direct`） | OneDrive 客户端文件同步、短链下载与 SharePoint 文件传输 |
| Azure 存储与 CDN | `blob.core.windows.net` `azureedge.net` | `DIRECT`（`ms-direct`） | VS / OneDrive 分片大文件等 Azure Blob 与 CDN 下载落地 |
| Xbox / Store 静态图片 | `dlassets*.xboxlive.com` `images-eds-ssl.xboxlive.com` `assets1/2.xboxlive.com` `images-ssl.xbox.com` `m-img.xbox.com` `cms-assets.xboxservices.com` `store-images.*microsoft.com` | `DIRECT`（`ms-direct`） | 游戏封面、截图、商品图与布局静态资源，不涉及账号与购买接口 |
| 文档与跳转短链 | `learn.microsoft.com` `support.microsoft.com` `aka.ms` `go.microsoft.com` | `DIRECT`（`ms-direct`） | 微软官方文档、支持页面及下载跳转短链 |
| 微软全家族业务兜底 | `GEOSITE,microsoft` `microsoftrewards.com` | `Ⓜ️ Microsoft` | 统一代理 Bing 搜索 / Rewards、Xbox / Game Pass、MSA / AAD 登录态、OneDrive 网页壳（`onedrive.live.com`）、M365 门户、Copilot 与 `openai.azure.com`；安卓端 [fclash-override.js](./fclash-override.js) 直接使用 `GEOSITE,microsoft -> Ⓜ️ Microsoft` |

> [!WARNING]
> `ms-direct.yaml` 严禁加入 `mp.microsoft.com`（会误杀 Store/Xbox 购买与许可 API）、`onedrive.live.com`（大陆被 DNS 投毒，直连超时）、业务根域（`live.com`/`bing.com`/`microsoft.com`/`xboxservices.com`/`office.com`/`cloud.microsoft`）或 `PROCESS-NAME` 规则。

## 额外说明

- Gemini 与 Google 使用同一分组：🔍 Google 。因为 Gemini 不要求 IP 质量，但要求某些 Google 相关域名同 Gemini 请求 IP 一致，建议日用 🔍 Google 选择美国自动。
- Youtube 可单独选择分组，不必与 Google 一致。
- 非 Windows 用户需要调整 PROCESS-NAME 规则。
