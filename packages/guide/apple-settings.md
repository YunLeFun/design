---
outline: deep
---

# 原生设置与账号

云乐坊的 Apple 原生应用（iOS / iPadOS / macOS）以 Apple Human Interface Guidelines 为基础，共享统一的信息架构、视觉层级、认证契约与合规闭环；Web 组件库不强行跨端复刻系统列表，所有原生页面坚持标准 `Form` / `List` 与系统动态字体体验。

## 「我的 / 设置」信息架构

一级首页保持「一屏概览，二级收敛」的固定分区顺序，不把长表单或外链堆在顶层：

1. **账号摘要卡**（`YunleAccountSummaryRow`）：展示真实头像（失败或空值自动回退渐变圆底人物图标）、昵称与简洁副标题；加载态在右侧预留固定占位，避免插入或挤压文字。
2. **核心业务与数据**：按产品重要性排列（如 iCloud 同步状态摘要、存档与迁移、共享配置、个人资产入口）。
3. **偏好设置**：开关、主题或提示音等常用轻量选项，附简短一行解释说明。
4. **支持与关于**：统一收口为两行明确入口——**「帮助与反馈」**与**「关于 \<AppName\>」**，避免顶层同时平铺重复入口。

## 图标与列表视觉规范

| 层级           | 组件                | 视觉规格                                                                                                   | 色彩与语义                                                                                                                                  |
| -------------- | ------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 一级目录入口   | `SettingsIconBadge` | `29 × 29 pt` 连续曲率圆角底框（`r = 7`），内嵌 `17 × 17 pt` 实心（`.fill`）白色 SF Symbol，配 `12 pt` 间距 | 主图标单主体，按功能语义选用系统渐变色；标题 + 右侧值或副标题支持 Dynamic Type 大字体自动顶对齐                                             |
| 二级子页行项目 | `SupportMenuLabel`  | 无底框线框 SF Symbol（`20 pt`）或 `24 × 24 pt` 品牌标识，行最小高度 `36 pt`                                | 常规操作跟随 `.tint` / `.primary`，辅助说明用 `.subheadline` 次级灰，外部链接右侧统一显示 `arrow.up.right`；危险操作（退出、注销）用 `.red` |

## 云乐坊统一账号闭环

- **核心与会话**：统一接入 `YunLeFun/ylf` 的 `YunleAuth`（PKCE + 状态隔离存储）与 `YunleAuthBrowser`（`ASWebAuthenticationSession`）。核心单机功能坚持**免登录可用**，账号作为可选增强能力。
- **二级账号页（`AccountView`）**：
  - 顶部使用 Apple ID 风格居中头图（`YunleAccountHeaderView`，`72 pt` 圆形头像 + 昵称 + 「云乐坊账号」）；
  - 操作区提供「管理云乐坊账号（个人资料与登录方式）」、「切换云乐坊账号」与「退出登录」（破坏性操作需二次确认，明确说明不影响本机离线数据）。
- **账号注销合规（Apple 5.1.1(v)）**：
  - 通过 `YunleAccountUI` 的 `YunleAccountDeletionView` 完成应用内原生态闭环：展示影响范围说明 → 提供「退出登录」轻量化替代 → 触发 `prompt=login` RFC 9470 Step-Up 二次身份核验 → 提交进入 30 天冷静期，支持冷静期查询与随时撤销。
- **跨应用轻量联动（`YunleSharedAccountHint`）**：
  - 同团队应用通过共享 Keychain Access Group（`$(AppIdentifierPrefix)fun.yunle.shared.account-hint`，排在默认私有分组 `$(AppIdentifierPrefix)$(CFBundleIdentifier)` 之后）**仅写入非敏感展示摘要**（`uid`、`displayName`、`avatarURL`、`sourceApp`、`updatedAtMs`），严禁写入或共享任何 Token 与 Refresh 凭据；
  - 其余未登录应用在一级摘要卡与二级账号页识别到同机已登录摘要后，展示头像与「继续使用「昵称」」，点击仍走标准 `ASWebAuthenticationSession` OAuth PKCE 授权（借助 `auth.yunle.fun` 会话态与 `skipConsent: true` 实现零确认平滑续接），切换账号显式传入 `switchAccount: true`（`prompt=login`）。

## 帮助、关于与工信部 App 备案

- **帮助与反馈（`HelpSettingsView`）**：
  - 在线支持中心：调用 `YunleSupportUI` 的 `SupportBrowser(configuration: SupportConfiguration(productID: ..., appName: ...))`；
  - 需求墙（`https://support.yunle.fun/feedback?product=<slug>`）、备用邮件反馈、以及官方 `App Store 评价`（`action=write-review`）。
- **关于页（`AboutView`）**：
  - 顶部居中展示产品**真实圆角 App 图标**（`64 × 64 pt`，连续曲率 `r = 15`，细边框与轻阴影）、产品名与副标题；
  - 版本信息（支持长按复制 `version (build)`）、隐私政策链接；
  - **App 备案（`AppFilingSection`）**：展示工信部独立核发的 App ICP 备案号（支持长按复制）并链接至 `https://beian.miit.gov.cn/`；
  - **云乐坊作品（`SupportAppsSection`）**：自动过滤当前 `productID`，iOS 优先拉起 `SKStoreProductViewController` 应用内商店页并在未上架/无 `appStoreID` 时回落官网介绍页；
  - 社交媒体与官网（`SupportSocialSection`）、以及仅在 TestFlight 包可见的 `TestFlightFeedbackSection`。

## 工程沉淀与验收边界

- **规范文档**统一维护在 `YunLeFun/design`；**跨 App Swift 代码与资源**统一维护在 `YunLeFun/ylf`（`YunleAuth`、`YunleAuthBrowser`、`YunleAccountUI`、`YunleSupportUI`），各消费应用通过 SPM 固定 SemVer Tag / Commit Hash 独立升级。
- 每个设置与支持页面需在 Xcode Preview 同步检查 **浅色 / 深色 / Accessibility 大字体（`accessibility5`）** 下的换行与对齐表现。
