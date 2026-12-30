---
outline: deep
---

# Application migration {#应用迁移}

This page tracks migration from application specific styles to YunLeFun Design. System changes, npm publication, dependency upgrades and deployment are separate steps.

## Xiaoyun avatar fallback in `@yunlefun/vue@0.12.0` {#cloud-avatar}

[YlfAvatar](/en/vue/components/avatar/) now shows Xiaoyun immediately when an image is missing, loading or unavailable. The previous 200 ms delay is gone. To keep initials, pass them through `fallback`. Use `size="xs"` for a 22 px avatar.

Import `ylfAvatarSky` from `@yunlefun/vue` and pass the result of `ylfAvatarSky(userId)` to `sky`. The helper preserves the main site's eight palettes and keeps the color stable across name changes. Applications still validate image URLs and display membership badges.

## Composer and inline controls in `@yunlefun/vue@0.11.0` {#composer}

Use [Composer](/en/vue/components/composer/) for editable messages. Keep the draft and send action in the application. Replace navigation indicator overrides with `appearance="pill"` on horizontal `YlfNavigation`. `YlfInput` and `YlfSelect` accept `appearance="inline"` for short edits in a sentence. Existing form and navigation defaults remain available.

## Cloud app navigation in `@yunlefun/ui@0.6.0` {#cloud-navigation}

With Vue 3.5 and Vue Router 4 or 5, import `CloudNavigationBar` from `@yunlefun/ui/navigation/vue` and load `@yunlefun/ui/navigation.css` after your theme. Pass the tabs, menu and appearance in `config`. The web app keeps its controls visible until the iOS host confirms that it has installed the same navigation.

Other frameworks can use `@yunlefun/ui/navigation` directly. All existing CSS imports still work. Vue dependencies are optional. [See the example](https://github.com/YunLeFun/design/blob/main/packages/ui/README.md)

## `@yunlefun/ui@0.5.0`: native UnoCSS Wind4 preset & font stack {#unocss-wind4}

- **`@yunlefun/ui/unocss` converges on UnoCSS Wind4**: `presetYunlefun()` now emits Wind4 theme keys (`colors`, `radius`, `font`, `shadow`) and `z-ylf-*` rules directly, dropping legacy Wind3 keys (`borderRadius`, `fontFamily`, `boxShadow`, `zIndex`). Applications using `presetWind4()` can pass `presetYunlefun()` directly after upgrading to `@yunlefun/ui@^0.5.0` and delete any local Wind4 theme adapters. Radius classes use the canonical `rounded-ylf-2xs` / `xs` / `sm` / `rounded-ylf` / `lg` / `xl` / `pill` scale (no `rounded-ylf-md`).
- **System Latin fonts first**: `--ylf-font-heading`, `--ylf-font-body`, and `--ylf-font-ui` order system Latin fonts (`-apple-system`, `BlinkMacSystemFont`, `'Segoe UI'`, `Roboto`) ahead of CJK fallbacks, with `system-ui` placed after `'Segoe UI'`.

## Site navigation extraction (2026-10-04) {#站点导航回流-2026-10-04}

The spacing and state rules validated on the main site now live in `YlfNavigation`, `YlfNavigationLink` and `YlfNavigationTrigger`; see [Navigation](/en/vue/components/navigation/). This is new Design source, not a published npm release. The main site still uses its local implementation.

After release, upgrade to a pinned package version, wrap existing `NuxtLink` instances with `YlfNavigationLink as-child`, replace the site-switch trigger, then remove local navigation CSS. Preserve routing, menu contents, authentication slots and drawer behavior. Recheck adjacent current/focus states, focus restoration, themes and mobile layout.

## Floating controls and workbenches {#glass}

Upgrade to `@yunlefun/ui@0.4.0`, `@yunlefun/vue@0.10.1` and `vitepress-theme-yunlefun@0.5.2` together. The existing `--ylf-glass-bg`, `--ylf-glass-blur` and UnoCSS `ylf-glass` remain available. Add `draft` to exhaustive `Record<YlfStatus, …>` mappings.

Use `ylf-glass-chrome` for floating navigation, `ylf-glass-popover` for standalone menus and `ylf-glass-hud` for small controls over media. Each UnoCSS rule pairs the corresponding `--ylf-glass-<role>-bg` and `--ylf-glass-<role>-blur` tokens. Use `--ylf-glass-hud-text` over the dark HUD and `--ylf-c-stage` for the stage.

Apply a single backdrop filter to the container, following [Apple’s layering guidance](https://developer.apple.com/videos/play/wwdc2025/219/). Keep text, lists and forms opaque. Reduced transparency, higher contrast, forced colors and browsers without filter support all select opaque backgrounds and disable blur. Reduced motion controls animations separately.

## Current status {#当前状态}

| Scope                             | Status                                                                                              |
| --------------------------------- | --------------------------------------------------------------------------------------------------- |
| Repository/documentation name     | Repository: Design; Chinese brand: 云乐坊; English: YunLeFun                                        |
| Design/UI boundaries and packages | Documented in this library                                                                          |
| Shared theme                      | Sky blue with vivid solid accents                                                                   |
| Vue and documentation             | Shared tokens with brand display variants                                                           |
| npm and online Registry           | Tokens/components published; Registry accepted per release                                          |
| Main site                         | Loads `@yunlefun/ui/css`; retains business `App*` wrappers                                          |
| Other applications                | Dependency and visual acceptance not yet completed individually                                     |
| Documentation domain              | `design.yunle.fun`; the legacy domain redirects with HTTP 301, preserving the path and query string |

## Main site differences to converge {#主站需要收敛的差异}

| Area              | Current implementation                                  | Target                                                             |
| ----------------- | ------------------------------------------------------- | ------------------------------------------------------------------ |
| Brand             | Main site sky blue; shared library formerly iris purple | Shared sky blue from the same source                               |
| Variables         | Shared CSS plus business theme variables                | Map reusable framework variables to tokens; retain business values |
| Font roles        | ZCOOL XiaoWei display and local subsets                 | Consistent heading/body roles; explicitly scoped brand fonts       |
| Controls          | `AppButton` and other legacy API adapters               | Gradual page migration to public `Ylf*` APIs                       |
| Clouds/membership | Business coupled `SkyScene`, `SkyHero`, `MemberPass`    | Separate presentation data before proposing shared brand modules   |

## Variable adaptation {#变量适配}

Load shared styles first, then compatible aliases at the application theme boundary. This is a **mapping example**, not a released adapter:

```css
:root,
.dark {
  --ui-primary: var(--ylf-c-brand);
  --ui-bg: var(--ylf-c-bg);
  --ui-bg-muted: var(--ylf-c-bg-soft);
  --ui-bg-elevated: var(--ylf-c-surface);
  --ui-text: var(--ylf-c-text);
  --ui-text-muted: var(--ylf-c-text-2);
  --ui-border: var(--ylf-c-border);
  --ylf-surface: var(--ylf-c-surface);

  --background: var(--ylf-c-bg);
  --foreground: var(--ylf-c-text);
  --primary: var(--ylf-c-brand);
  --primary-foreground: var(--ylf-c-text-on-accent);
}
```

Map shared tokens to framework variables in one direction to avoid cycles. Remove conflicting hardcoded values and check CSS order, nested themes and Portals. Appending aliases alone does not complete migration.

## Migration order {#迁移顺序}

1. Publish and pin shared versions; install themes and verify light/dark and style order.
2. Validate brand expression on home, cards/filters on explore, and forms/states in settings.
3. Refine public APIs and composition on real pages before expanding to authentication, profiles, membership and wallets.
4. Record scope, verification and exceptions per application, then remove unused legacy styles and wrappers.

Applications retain authentication, payment state machines, permissions and data fetching. The library receives presentation props/state and emits actions for the application to handle.
