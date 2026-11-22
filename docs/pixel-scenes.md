# Panoramic scenes

Twenty original 3:1 panoramas: twelve scenic landscapes and eight anime-style illustrations in black and red or black and white. Generated with the built-in imagegen tool for PortfolioForge; no externally sourced artwork. Licence and terms: see "AI-generated artwork" in [assets.md](assets.md).

Choose **Hero → Scene** in the builder: **Scenic landscapes**, **Anime · Black & red** or **Anime · Black & white**. The picture replaces the games; choosing **None** restores them. Each scene has matching rain, snow, leaves, embers or mist, clipped to that banner. Pause/Resume controls the motion, which stops for reduced motion, motion none, off-screen banners and hidden tabs. Other pictures on the page stay still. Every picture picker offers the panoramas and shows a preview. Older portraits, primitive covers, marks and pixel backgrounds remain readable in saved configs but are no longer offered. Built-in hero scenes are decorative; uploaded pictures keep their own alt text or decorative setting.

The final artwork is stored as 1440 × 480 WebP data URLs in `packages/engine/src/pixel-scenes.ts` and `packages/engine/src/landscapes.ts`, following the self-contained game-art pattern. Images and downloaded SVGs need no external files or network requests and work under any hosting sub-path. Each scene keeps its own colours in both light and dark mode. SVG downloads are still pictures; the weather is a separate layer on the website.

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

## Additional panoramic artwork

Eight originals generated with built-in imagegen and saved as 1440 × 480 WebP data URLs in `packages/engine/src/landscapes.ts`.

### scene-autumn-garden

Use case: stylized-concept. Asset type: original built-in artwork for an open-source portfolio builder. Create one panoramic 3:1 landscape, full bleed. An original autumn woodland garden with a winding stone path across a small bridge, a reflective pond, rich golden maple canopy, a quiet distant pavilion and layers of mist. Detailed atmospheric pixel art with crisp fine pixel clusters like the existing alpine-lake and rainy-city scenes, never coarse 16x16 blocks. Warm amber, moss and soft slate. Leave the lower foreground readable; no people. High visual quality and careful composition. No text, lettering, logos, watermark, frames, user interface, contact sheets or panels. Deliver a single finished image.

### scene-winter-cabin

Use case: stylized-concept. Asset type: original built-in artwork for an open-source portfolio builder. Create one panoramic 3:1 landscape, full bleed. An original snowy alpine valley at twilight with a small cozy timber cabin tucked among fir trees, amber windows, frosted peaks, a frozen stream and delicate snowfall. Detailed atmospheric pixel art, very fine crisp pixel clusters, rich cinematic environmental detail, never coarse chunky blocks. Cool steel blue, pearl and warm amber. No people. High visual quality and careful composition. No text, lettering, logos, watermark, frames, user interface, contact sheets or panels. Deliver a single finished image.

### scene-coastal-lighthouse

Use case: stylized-concept. Asset type: original built-in artwork for an open-source portfolio builder. Create one panoramic 3:1 landscape, full bleed. An original remote coastal headland with a modest lighthouse above slate cliffs, a winding grassy path, ocean swell, sea mist and pastel dawn clouds. Detailed atmospheric pixel art, fine crisp pixel clusters, rich environmental detail, never coarse chunky blocks. Sea teal, slate, peach light. No lettering, no people, no real landmark. High visual quality and careful composition. No text, lettering, logos, watermark, frames, user interface, contact sheets or panels. Deliver a single finished image.

### scene-sakura-stream

Use case: stylized-concept. Asset type: original built-in artwork for an open-source portfolio builder. Create one panoramic 3:1 landscape, full bleed. An original spring riverside garden: graceful flowering cherry trees framing a shallow stream with stepping stones, a small timber footbridge, distant mountains and morning mist. Detailed atmospheric pixel art with very fine crisp square clusters and luxurious layered environmental detail, never coarse chunky blocks. Blush, sage, mist blue. No people. High visual quality and careful composition. No text, lettering, logos, watermark, frames, user interface, contact sheets or panels. Deliver a single finished image.

### scene-crimson-spartan

Use case: stylized-concept. Create one premium ANIME-STYLE PANORAMIC PORTFOLIO BANNER, very wide landscape exactly 3:1 aspect ratio, full bleed. An original solitary Spartan-inspired warrior in a crested helmet and long crimson cloak, shown small at the right of a vast rugged mountain pass overlooking distant ancient fortifications. A huge red sun, rolling storm clouds, drifting ash and dramatic wind. Black, charcoal, ivory highlights and deep crimson only. Epic anime key visual with refined ink linework, rich atmospheric depth, elegant silhouettes and cinematic negative space. No combat, blood or gore. No resemblance to a named film or game character. This is a long scenic banner, with a wide establishing-shot composition, never a square portrait or an object product shot. No pixelation, no text, no logos, no watermark, no border, no contact sheet, no panels or interface.

### scene-ink-ronin

Use case: stylized-concept. Create one premium ANIME-STYLE PANORAMIC PORTFOLIO BANNER, very wide landscape exactly 3:1 aspect ratio, full bleed. An original wandering ronin, small on a mountain-side path framed by windswept pines and tall bamboo, overlooking layered misty peaks, an empty footbridge and a pale moon. Strict black, white and grey palette, exquisite manga-inspired ink linework and atmospheric wash, elegant negative space, cinematic environmental composition. No combat, no readable text, no known anime character. This is a long scenic banner, with a wide establishing-shot composition, never a square portrait or an object product shot. No pixelation, no text, no logos, no watermark, no border, no contact sheet, no panels or interface.

### scene-crimson-rooftops

Use case: stylized-concept. Create one premium ANIME-STYLE PANORAMIC PORTFOLIO BANNER, very wide landscape exactly 3:1 aspect ratio, full bleed. An original futuristic nighttime city from a high rooftop, an anonymous coat-wearing silhouette at the far left, dense layered fictional skyline, distant elevated trains, reflective rain puddles and a huge crimson moon. Black, charcoal, white highlights and vivid crimson neon only. Sophisticated anime environment painting with intricate clean linework, cinematic depth and dramatic negative space. No recognizable character, no readable billboards, no real skyline. This is a long scenic banner, with a wide establishing-shot composition, never a square portrait or an object product shot. No pixelation, no text, no logos, no watermark, no border, no contact sheet, no panels or interface.

### scene-ink-dragon

Use case: stylized-concept. Create one premium ANIME-STYLE PANORAMIC PORTFOLIO BANNER, very wide landscape exactly 3:1 aspect ratio, full bleed. An original graceful serpentine sky dragon coiling through enormous clouds above jagged mountains, a tiny empty clifftop shrine and a winding river far below. Wide epic environment, dragon framed across the middle distance, not a close-up. Strict black, white and silver-grey palette, refined hand-drawn anime and manga ink illustration, detailed scales, controlled lines, atmospheric depth and balanced negative space. No recognizable franchise creature, no humans, no lettering. This is a long scenic banner, with a wide establishing-shot composition, never a square portrait or an object product shot. No pixelation, no text, no logos, no watermark, no border, no contact sheet, no panels or interface.

## More anime and seasonal panoramas

Eight additional original banners generated with built-in imagegen, stored with the other artwork in `packages/engine/src/landscapes.ts`. Each final image is 1440 × 480 WebP.

### scene-storm-dragon

Use case: stylized-concept. Asset type: original PANORAMIC PORTFOLIO BANNER. Create exactly one very wide 3:1 landscape, full bleed, with an expansive establishing-shot composition. An original immense dark dragon with broad wings gliding above a stormy volcanic coast, distant jagged sea stacks and an ancient ruined fortress under a thin scarlet eclipse. Long establishing landscape, dragon in middle distance, delicate rain and ash, deep atmosphere. Strict charcoal, black, pale ivory highlights and crimson only. Refined anime ink linework and hand-painted cinematic depth. No recognizable franchise creature. Keep the scene readable as a shallow wide website banner. No text, lettering, logos, watermark, frame, UI, collage or panels. No close-up portrait, no isolated product, no pottery, no abstract object.

### scene-moonlit-samurai

Use case: stylized-concept. Asset type: original PANORAMIC PORTFOLIO BANNER. Create exactly one very wide 3:1 landscape, full bleed, with an expansive establishing-shot composition. An original solitary samurai with a sheathed katana and windswept cloak, small at the left beside a waterfall and an empty arched bridge, a still lake reflecting an enormous pale moon, layered pines and mountain ridges. Wide quiet establishing scene. Strict black, white and silver-grey only. Refined manga ink linework with exquisite mist, water textures and atmospheric washes. No combat, no known character. Keep the scene readable as a shallow wide website banner. No text, lettering, logos, watermark, frame, UI, collage or panels. No close-up portrait, no isolated product, no pottery, no abstract object.

### scene-spartan-coast

Use case: stylized-concept. Asset type: original PANORAMIC PORTFOLIO BANNER. Create exactly one very wide 3:1 landscape, full bleed, with an expansive establishing-shot composition. An original ancient Spartan-inspired sentinel with a crested helmet and round shield, small at the far left on a rocky headland, gazing over a vast stormy sea toward distant ruined stone columns and an illuminated fortress on another cliff. Wind stretches the crimson cloak; grey surf, dark clouds and a subtle crimson horizon glow. Long environmental composition, black, charcoal, ivory and deep crimson only. Premium anime key-visual linework, intricate architecture and cinematic atmosphere. No combat, no blood, no resemblance to a named film or game character. Keep the scene readable as a shallow wide website banner. No text, lettering, logos, watermark, frame, UI, collage or panels. No close-up portrait, no isolated product, no pottery, no abstract object.

### scene-dragon-sanctuary

Use case: stylized-concept. Asset type: original PANORAMIC PORTFOLIO BANNER. Create exactly one very wide 3:1 landscape, full bleed, with an expansive establishing-shot composition. An original graceful winged dragon resting atop a weathered stone sanctuary over a winding river valley; tiny empty temple courtyards, tall cypress trees, distant craggy peaks and sweeping layered clouds. The dragon and architecture form a small part of an expansive beautiful panorama. Strict black, white and grey only, sophisticated detailed manga ink illustration, controlled lines and atmospheric wash. No humans, no recognizable franchise creature. Keep the scene readable as a shallow wide website banner. No text, lettering, logos, watermark, frame, UI, collage or panels. No close-up portrait, no isolated product, no pottery, no abstract object.

### scene-aurora-lake

Use case: stylized-concept. Asset type: original PANORAMIC PORTFOLIO BANNER. Create exactly one very wide 3:1 landscape, full bleed, with an expansive establishing-shot composition. A quiet winter night beside a frozen alpine lake: snow-laden firs, a very small amber-lit cabin on the distant bank, jagged silver mountains and a luminous green-and-violet aurora spread gracefully across the starry sky. Long serene establishing composition, layered reflections and rich atmospheric detail. Premium hand-painted anime environment illustration with delicate fine textures, crisp environmental details and sophisticated color; no coarse pixel blocks, no people. Keep the scene readable as a shallow wide website banner. No text, lettering, logos, watermark, frame, UI, collage or panels. No close-up portrait, no isolated product, no pottery, no abstract object.

### scene-autumn-shrine

Use case: stylized-concept. Asset type: original PANORAMIC PORTFOLIO BANNER. Create exactly one very wide 3:1 landscape, full bleed, with an expansive establishing-shot composition. A secluded mountain shrine in autumn: an ascending stone path and lanterns curve through fiery red and golden maple forests, a simple red gate and a small timber sanctuary in the middle distance, huge layered misty mountains beyond. Long cinematic landscape, warm sunlight against cool distant haze, exquisite leaves and moss. Premium hand-painted anime environment illustration with fine textures and rich natural detail, no coarse pixel blocks, no people. Keep the scene readable as a shallow wide website banner. No text, lettering, logos, watermark, frame, UI, collage or panels. No close-up portrait, no isolated product, no pottery, no abstract object.

### scene-spring-meadow

Use case: stylized-concept. Asset type: original PANORAMIC PORTFOLIO BANNER. Create exactly one very wide 3:1 landscape, full bleed, with an expansive establishing-shot composition. An expansive spring countryside: gently rolling hills covered in lavender, buttercups and tiny white wildflowers, blossoming orchard trees, a winding stream, a distant small windmill and stone cottages, huge luminous soft clouds above blue mountains. Long peaceful panoramic composition with a broad open sky and layered depth. Premium hand-painted anime environment illustration, warm fresh greens and pastel light, fine natural textures, no coarse pixel blocks, no people. Keep the scene readable as a shallow wide website banner. No text, lettering, logos, watermark, frame, UI, collage or panels. No close-up portrait, no isolated product, no pottery, no abstract object.

### scene-summer-islands

Use case: stylized-concept. Asset type: original PANORAMIC PORTFOLIO BANNER. Create exactly one very wide 3:1 landscape, full bleed, with an expansive establishing-shot composition. A sunlit summer island bay: turquoise clear water, lush islands and distant layered sea cliffs, a winding pale-stone coastal path with bougainvillea and a tiny unbranded white cottage on the near headland, soft gold light and enormous beautiful cumulus clouds. Long airy environmental composition, varied vegetation, exquisite water and deep atmosphere. Premium hand-painted anime environment illustration with fine natural textures and sophisticated colors, no coarse pixel blocks, no people, no real landmark. Keep the scene readable as a shallow wide website banner. No text, lettering, logos, watermark, frame, UI, collage or panels. No close-up portrait, no isolated product, no pottery, no abstract object.
