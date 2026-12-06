# Third-party assets

Every 3D asset in this site is a real, downloaded asset rather than something
drawn in CSS. This file records where each one came from and under what terms,
so the licences travel with the repo.

## Spaceship — `public/models/ship.glb`

- **Source:** "Striker", from the Ultimate Space Kit by **Quaternius**.
- **Obtained from:** the Threlte documentation repository, which vendors the
  kit at `apps/docs/public/models/spaceships/Striker.gltf`.
- **Licence:** CC0 1.0 (public domain dedication). No attribution required.
- **Processing:** converted from a 2.7 MB self-contained `.gltf` to a 160 KB
  `.glb` with `gltf-transform optimize --compress quantize --texture-compress
  webp --texture-size 512`. The mesh is unchanged at 4,530 triangles; almost
  all of the saving came from re-encoding the 1.8 MB baked PNG atlas.

## Galaxy backdrop — `public/textures/space/milkyway.webp`

- **Source:** *The Milky Way panorama*, **ESO/S. Brunier** (ESO image
  `eso0932a`) — a real 360° photographic mosaic of the night sky.
- **Licence:** CC BY 4.0. **Attribution is required**, and is shown in the
  site footer.
- **Processing:** resized from 6000×3000 to 4096×2048 and re-encoded as WebP
  (8.2 MB → 1.1 MB). It is used as an equirectangular scene background and as
  the environment map that lights the ship.

## Planet surface maps — `public/textures/planets/*.webp`

- **Source:** the planetary texture maps published by **James Hastings-Trew**
  (Planet Pixel Emporium), mirrored in the MIT-licensed
  `jeromeetienne/threex.planets` repository. They are built from NASA and
  JPL imagery.
- **Terms:** free to use in personal and commercial work; they may not be
  redistributed as a texture pack in their own right.
- **Processing:** resized to 1024px wide and re-encoded as WebP. Saturn's ring
  is a composite: the colour strip supplies RGB and the separate greyscale
  pattern was merged in as the alpha channel, which is what lets the gap in
  the rings actually show through.

## Libraries

`three`, `@react-three/fiber`, `@react-three/drei` and
`@react-three/postprocessing` — all MIT.
