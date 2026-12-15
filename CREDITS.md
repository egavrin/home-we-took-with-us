# Home We Took With Us

## Story, scenes and sound

This original interactive short uses one modeled camper, four landscapes and a piano score. The project includes the route definitions, assembly code for the camper and soft toys, light and water shaders, vegetation generators and local picture slots. The vehicle takes its silhouette, paint, round lamps, spare wheel and roof basket from a reference photograph. The photographs of the van and toys are absent from this distribution. The camper shadow file contains surface coordinates and baked ray visibility. It contains no color images.

The seven sample prints are original miniature illustrations made for this demo. All views and previews here use those illustrations.

The paper boat, fireflies, balloon lantern and glass heart are original 3D models and effects. The lantern uses the same geometry as the balloon over the meadow. All four routes share a baked light map for the cabin. The bake used the public camper geometry with neutral colors in the frames. It stores light and visibility only. The approach to indirect lighting drew on [Building Afterlight with Astra](https://developers.openai.com/blog/building-afterlight-with-astra). All lighting and rendering code for these sequences was written for this project.

The illustrated selector, icon of the camper, twilight backdrop and canopy surface were created for this project with [OpenAI ImageGen](https://openai.com/policies/terms-of-use/). The scene uses true three-dimensional meshes for the camper, its contents, plants, road, hills and mountains. The printed artwork uses textures in actual frames. The sky shader lights cloud textures from three sky surveys. Water uses a reflected camera view.

The score is an original 180-second arrangement for piano and a synthesized sustained accompaniment. The performance uses [Salamander Grand Piano v3](https://github.com/sfzinstruments/SalamanderGrandPiano) by Alexander Holm, distributed under [Creative Commons Attribution 3.0 Unported](https://creativecommons.org/licenses/by/3.0/). The sampled notes from the [Tone.js distribution](https://tonejs.github.io/audio/salamander/) were repitched, enveloped, filtered, mixed and given room reverberation for this recording.

The first three trips use the stock Sarah voice from [elevenlabs.io](https://elevenlabs.io/) with Eleven Multilingual v2. The coastal trip uses a new synthetic narrator created with [ElevenLabs Voice Design](https://elevenlabs.io/docs/api-reference/text-to-voice/design). All optional Russian lines use the bundled script. There is no voice clone or speech service in the player. The clips are normalized, encoded as MP3 and played at reduced gain. See the [ElevenLabs publication guidance](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) and [terms](https://elevenlabs.io/terms-of-use). The public demo credits elevenlabs.io in the page title. This is a noncommercial project.

## Code and type

- [Three.js r180](https://github.com/mrdoob/three.js/tree/r180) and its RoundedBoxGeometry and BufferGeometryUtils modules, © 2010–2025 Three.js authors. MIT. The add-on imports point at the local distribution. See [the full license](vendor/THREE-LICENSE.txt).
- [Literata](https://github.com/googlefonts/literata), © 2017 The Literata Project Authors. SIL Open Font License 1.1. The local WOFF file is a subset of the [Google Fonts](https://fonts.google.com/specimen/Literata) medium face with Cyrillic and Latin glyphs. See [the full license](assets/fonts/OFL.txt).

## Surface maps

The following sky, diffuse and tangent-space normal maps come from [Poly Haven](https://polyhaven.com/license) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The project uses local WebP encodings. The shaders mix them at several scales.

| Local map | Source | Contributors |
| --- | --- | --- |
| afterlight | [Industrial Sunset, Pure Sky](https://polyhaven.com/a/industrial_sunset_puresky), upper hemisphere | Sergej Majboroda, Jarod Guest |
| sea-clouds | [Evening Road 01, Pure Sky](https://polyhaven.com/a/evening_road_01_puresky), upper hemisphere | Sergej Majboroda, Jarod Guest |
| skyMap | [Kloofendal 48d Partly Cloudy, Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), upper hemisphere | Greg Zaal, Jarod Guest |
| pasture | [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) | Rob Tuytel |
| hay | [Withered Grass](https://polyhaven.com/a/withered_grass) | Charlotte Baglioni |
| earth | [Gravelly Sand](https://polyhaven.com/a/gravelly_sand) | Dario Barresi |
| gravel | [Gravel Ground 01](https://polyhaven.com/a/gravel_ground_01) | Rob Tuytel |
| ground | [Forrest Ground 01](https://polyhaven.com/a/forrest_ground_01) | Rob Tuytel |
| bark | [Bark Brown 02](https://polyhaven.com/a/bark_brown_02) | Rob Tuytel |
| pine | [Bark Brown 01](https://polyhaven.com/a/bark_brown_01) | Rob Tuytel |
| moss | [Mossy Rock](https://polyhaven.com/a/mossy_rock) | Rob Tuytel |
| gneiss | [Rock Face 03](https://polyhaven.com/a/rock_face_03) | Dario Barresi and Rico Cilliers |
| oak | [Oak Veneer 01](https://polyhaven.com/a/oak_veneer_01) | Jenelle van Heerden |
| leather | [Brown Leather](https://polyhaven.com/a/brown_leather) | Rob Tuytel |
| check | [Wool Boucle](https://polyhaven.com/a/wool_boucle) | colormass and Rico Cilliers |
| fleece and knit | [Knitted Fleece](https://polyhaven.com/a/knitted_fleece) | colormass and Rico Cilliers |

## Alpine elevation

The lake uses a resampled, rotated and vertically scaled part of the Bernese Alps. The route and shore are fictional. The mesh contains modified data from [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), Skadi tiles [N46E007](https://elevation-tiles-prod.s3.amazonaws.com/skadi/N46/N46E007.hgt.gz) and [N46E008](https://elevation-tiles-prod.s3.amazonaws.com/skadi/N46/N46E008.hgt.gz). See the [provider terms and attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md#digital-terrain-model-over-europe-eu-dem).

Produced using Copernicus data and information funded by the European Union - EU-DEM layers. Global SRTM and GMTED2010 elevation data courtesy of the U.S. Geological Survey. No affiliation or endorsement is implied.

## Visual studies

The following links document visual references only. The project contains no code, music or artwork from [Golden Line](https://starknightt.github.io/golden-line/). Its continuous travel, golden light and changes of viewpoint inspired the camera direction.

The landscape studies used photographs on Wikimedia Commons. The following pages identify the original photographers and the licenses for each reference image. No photograph from this list is distributed with the player.

- The river study used the [Arun](https://commons.wikimedia.org/wiki/File:Arun_journey_-_geograph.org.uk_-_803112.jpg), [willows on the Medway](https://commons.wikimedia.org/wiki/File:Birch_trees_and_a_Weeping_Willow_along_the_River_Medway_-_geograph.org.uk_-_1265807.jpg) and a [weeping willow canopy](https://commons.wikimedia.org/wiki/File:CBG_Lakeside_Gdns_-_Salix_alba_%27Tristis%27_Golden_Weeping_Willow_seen_from_Arch_Bridge_150623_(19708222543).jpg).
- The forest study used [a woodland lane](https://commons.wikimedia.org/wiki/File:Forest-Road.jpg), [Iloo Forest](https://commons.wikimedia.org/wiki/File:Forst_Iloo_Waldweg.jpg) and [the Göhrde](https://commons.wikimedia.org/wiki/File:Pincerno_-_G%C3%B6hrde_-_Forstweg.JPG).
- The alpine study used views of [Rigi](https://commons.wikimedia.org/wiki/File:141010Rigi,_Schwyz,_Switzerland3.jpg), [Stanserhorn](https://commons.wikimedia.org/wiki/File:2024-07-26_Panoramic_view_from_Stanserhorn.jpg) and [Plateau d’Emparis](https://commons.wikimedia.org/wiki/File:Plateau_Emparis-Lac_L%C3%A9ri%C3%A98-6475~2018_07_23.jpg).
