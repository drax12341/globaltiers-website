# Original GlobalTiers armory

These nine PNG stills were captured from GlobalTiers' own procedural Three.js models in `src/graphics/ArenaCanvas.tsx`, using `scripts/capture-flagship.mjs`. Interface controls and labels are hidden during poster capture, so the fallbacks contain no nonfunctional baked buttons. Each mode requests only its own poster.

The meshes, materials, floor shader, Fresnel core and deterministic particle layout are original project code. No reference website model, screenshot, texture, font, video or source code is used in this scene. The environment is generated locally by the installed Three.js `RoomEnvironment` addon (MIT). Poster capture is normal browser rendering, not AI image generation.

`studio.pmrem.bin` is a gzip-compressed, locally baked r156 half-float CubeUV reflection atlas made from Three.js RoomEnvironment (MIT), using `scripts/bake-environment.mjs`. It contains a 12-byte width/height/revision header and linear RGBA half-float pixels. No remote HDRI or reference-site texture is used.
