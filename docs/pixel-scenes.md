# Pixel scenes

Four original landscapes generated with the built-in imagegen tool for PortfolioForge. No external artwork is bundled. Distributed under this repository's MIT terms.

Choose **Hero → Scene → Pixel scenes** in the builder. The picture replaces the games; choosing **None** restores them. Every picture picker also offers these scenes. Built-in scenes are decorative in the hero; uploaded pictures keep their own alt text or decorative setting.

The final artwork is stored as 1440 × 480 WebP data URLs in `packages/engine/src/pixel-scenes.ts`, following the self-contained game-art pattern. Images and downloaded SVGs need no external files or network requests and work under any hosting sub-path. Each scene keeps its own colours in both light and dark mode.

## Generation prompts

One built-in imagegen call per scene, with an opaque background:

### pixel-scene-alpine-lake

Use case: stylized-concept. Asset type: panoramic pixel-art banner for an open-source portfolio template. Create one original detailed pixel-art landscape: A vast alpine lake at blue hour, layered jagged snowy mountains, drifting low clouds, tiny forested islands and still reflections; a small anonymous seated traveler on a rocky ledge at the far right. Slate blue, muted sage and silver mist. Composition: very wide landscape, approximately 3:1 aspect ratio, scenic full bleed with a clear horizon and layered depth. Style: carefully placed crisp square pixels, retro high-end adventure-game background, intricate environmental detail, atmospheric color ramps and limited palette; visible pixel clusters, no smooth painting or vector look. A calm contemplative mood inspired by scenic pixel art, not a copy of any existing work. No text, no logo, no watermark, no border or interface. Keep the important landscape readable when shown as a shallow wide banner.

### pixel-scene-forest-waterfall

Use case: stylized-concept. Asset type: panoramic pixel-art banner for an open-source portfolio template. Create one original detailed pixel-art landscape: An ancient mossy forest with a tall waterfall pouring between rocky cliffs into an emerald pool, shafts of warm sunlight through dense foliage, ferns and a small wooden footbridge. Deep teal, moss green, warm gold. Composition: very wide landscape, approximately 3:1 aspect ratio, scenic full bleed with a clear horizon and layered depth. Style: carefully placed crisp square pixels, retro high-end adventure-game background, intricate environmental detail, atmospheric color ramps and limited palette; visible pixel clusters, no smooth painting or vector look. A calm contemplative mood inspired by scenic pixel art, not a copy of any existing work. No text, no logo, no watermark, no border or interface. Keep the important landscape readable when shown as a shallow wide banner.

### pixel-scene-desert-sunset

Use case: stylized-concept. Asset type: panoramic pixel-art banner for an open-source portfolio template. Create one original detailed pixel-art landscape: A sweeping desert of layered dunes and distant sandstone mesas at sunset, a tiny anonymous traveler beside a sheltered camp on a foreground ridge, huge warm sky and a crescent moon. Terracotta, dusty lavender, amber. Composition: very wide landscape, approximately 3:1 aspect ratio, scenic full bleed with a clear horizon and layered depth. Style: carefully placed crisp square pixels, retro high-end adventure-game background, intricate environmental detail, atmospheric color ramps and limited palette; visible pixel clusters, no smooth painting or vector look. A calm contemplative mood inspired by scenic pixel art, not a copy of any existing work. No text, no logo, no watermark, no border or interface. Keep the important landscape readable when shown as a shallow wide banner.

### pixel-scene-rainy-city

Use case: stylized-concept. Asset type: panoramic pixel-art banner for an open-source portfolio template. Create one original detailed pixel-art landscape: A quiet fictional canal city at rainy twilight, cozy glowing windows, brick buildings and a small arched bridge reflected in wet water, distant skyline and soft rain. Indigo blue, plum, warm amber lights. No real landmarks or readable signage. Composition: very wide landscape, approximately 3:1 aspect ratio, scenic full bleed with a clear horizon and layered depth. Style: carefully placed crisp square pixels, retro high-end adventure-game background, intricate environmental detail, atmospheric color ramps and limited palette; visible pixel clusters, no smooth painting or vector look. A calm contemplative mood inspired by scenic pixel art, not a copy of any existing work. No text, no logo, no watermark, no border or interface. Keep the important landscape readable when shown as a shallow wide banner.
