---
outline: deep
---

# Native settings and account

YunLeFun's native Apple apps (iOS, iPadOS, and macOS) follow Apple's Human Interface Guidelines while sharing a consistent information architecture, visual hierarchy, authentication contract, and compliance loop. Instead of mimicking web controls in native lists, screens rely on standard SwiftUI `Form` / `List` containers and Dynamic Type.

## Information architecture for "Me / Settings"

Top-level Settings keeps a predictable section order ("overview at the top level, details in child views"):

1. **Account summary card** (`YunleAccountSummaryRow`): displays the user's real avatar (falling back to a circular symbol avatar when absent or failed), display name, and concise subtitle, reserving fixed space on the trailing edge for busy indicators so rows never jump.
2. **Core product data & sync**: ordered by importance (for example, iCloud sync summary, archive & migration, shared space settings, personal items).
3. **Preferences**: lightweight toggles and display or sound options with concise one-line footers.
4. **Support & About**: consolidated into two clean navigation entries — **"Help & Feedback"** and **"About \<AppName\>"** — avoiding duplicate top-level links.

## Icon and row visual specification

| Level           | Component           | Metrics                                                                                                                   | Semantics                                                                                                                                                           |
| --------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Top-level entry | `SettingsIconBadge` | `29 × 29 pt` continuous rounded badge (`r = 7`), containing a `17 × 17 pt` solid `.fill` white SF Symbol, `12 pt` spacing | One focal symbol per badge with gradient semantic tint; label and optional subtitle top-align automatically at accessibility Dynamic Type sizes                     |
| Child row       | `SupportMenuLabel`  | Frameless `20 pt` outlined SF Symbol or `24 × 24 pt` brand mark, `36 pt` minimum row height                               | Standard actions follow `.tint` / `.primary`, secondary subtitles use `.subheadline`, external links show trailing `arrow.up.right`, destructive actions use `.red` |

## Unified YunLeFun account loop

- **Core & browser handoff**: shared through `YunLeFun/ylf` (`YunleAuth` + `YunleAuthBrowser`). Core single-player features always work without sign-in.
- **Secondary account view (`AccountView`)**:
  - Uses a centered Apple ID style header (`YunleAccountHeaderView`: `72 pt` circular avatar + display name + subtitle);
  - Provides account management link, account switching, and sign-out with destructive confirmation explaining that local device data remains intact.
- **Self-service account deletion (Apple Guideline 5.1.1(v))**:
  - Uses `YunleAccountUI`'s `YunleAccountDeletionView` for native in-app Step-Up re-authentication (`prompt=login` RFC 9470), clear ecosystem impact disclosure, a lightweight sign-out alternative, submission into the 30-day cooling-off period, and status/cancellation support.
- **Lightweight cross-app linkage (`YunleSharedAccountHint`)**:
  - Same-team apps declare `$(AppIdentifierPrefix)fun.yunle.shared.account-hint` after their private default group (`$(AppIdentifierPrefix)$(CFBundleIdentifier)`) and store **only non-sensitive display hints** (`uid`, `displayName`, `avatarURL`, `sourceApp`, `updatedAtMs`) — never access or refresh tokens;
  - Signed-out sibling apps surface `"Continue as「displayName」"` with the cached avatar and still complete per-app PKCE OAuth via `ASWebAuthenticationSession` (leveraging the shared `auth.yunle.fun` session + `skipConsent: true`), while switching accounts passes `switchAccount: true` (`prompt=login`).

## Help, About, and China Mainland ICP filing

- **Help & Feedback (`HelpSettingsView`)**: hosts `YunleSupportUI`'s `SupportBrowser(configuration:)`, feature requests board (`support.yunle.fun/feedback?product=<slug>`), email fallback, and the App Store review prompt (`action=write-review`).
- **About (`AboutView`)**: displays the app's rounded `64 × 64 pt` icon mark (`r = 15`), copyable `version (build)`, privacy policy link, MIIT ICP filing section (`AppFilingSection` linking to `https://beian.miit.gov.cn/`), `SupportAppsSection` (filtering out the current `productID`, preferring in-app `SKStoreProductViewController` on iOS with website fallback), `SupportSocialSection`, and `TestFlightFeedbackSection` when distributed via TestFlight.

## Distribution and acceptance

- **Design guidelines** live in `YunLeFun/design`; **reusable Swift modules** (`YunleAuth`, `YunleAuthBrowser`, `YunleAccountUI`, `YunleSupportUI`) live in `YunLeFun/ylf` and are consumed via pinned SemVer tags/revisions.
- Verify child settings views across **Light, Dark, and Accessibility Dynamic Type (`accessibility5`)** previews.
