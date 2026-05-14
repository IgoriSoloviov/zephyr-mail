# Spec: PWA Configuration

## Manifest (public/manifest.json)
- name: "Zephyr Mail"
- short_name: "Zephyr"
- display: "standalone"
- theme_color: "#0f0f0f"
- background_color: "#0f0f0f"
- start_url: "/"
- icons: 192x192, 512x512, maskable

## Service Worker (Workbox via next-pwa)
### Cache Strategy
| Resource | Strategy | TTL |
|----------|----------|-----|
| App shell (JS/CSS) | Cache First | Forever (hash-busted) |
| Fonts | Cache First | 1 year |
| Email list API | Stale While Revalidate | 2 min |
| Thread content | Cache First | 1 hour |
| Images/avatars | Cache First | 7 days |

### Offline Mode
- Show cached inbox (last 50 emails)
- Show "Offline" banner
- Queue compose/reply for when back online
- AI features disabled offline (show "AI unavailable offline")
