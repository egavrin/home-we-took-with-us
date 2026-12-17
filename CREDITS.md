# Home We Took With Us

## Story, scenes and sound

These original journeys use a camper, a steam train, a wooden launch, a floatplane, a balloon and a submersible. The project includes the route definitions, assembly code for the camper and soft toys, light and water shaders, vegetation generators and local picture slots. The vehicle takes its silhouette, paint, round lamps, spare wheel and roof basket from a reference photograph. The photographs of the van and toys are absent from this distribution. The camper shadow file contains surface coordinates and baked ray visibility. It contains no color images.

The seven sample prints are original miniature illustrations made for this demo. All views and previews here use those illustrations.

The paper boat, fireflies, balloon lantern and glass heart are original 3D models and effects. The lantern uses the same geometry as the balloon over the meadow. The camper journeys share a baked light map for the cabin. The bake used the public camper geometry with neutral colors in the frames. It stores light and visibility only. The approach to indirect lighting drew on [Building Afterlight with Astra](https://developers.openai.com/blog/building-afterlight-with-astra). All lighting and rendering code for these sequences was written for this project.

The original illustrated selector, icon of the camper, twilight backdrop and canopy surface were created for this project with [OpenAI ImageGen](https://openai.com/policies/terms-of-use/). The scene uses true three-dimensional meshes for the camper, its contents, plants, road, hills and mountains. The printed artwork uses textures in actual frames. The sky shader lights cloud textures from three sky surveys. Water uses a reflected camera view.

Both scores are original 180-second arrangements for piano and a synthesized sustained accompaniment. The second score, Lamplight, uses a separate melody and phrasing. Both performances use [Salamander Grand Piano v3](https://github.com/sfzinstruments/SalamanderGrandPiano) by Alexander Holm, distributed under [Creative Commons Attribution 3.0 Unported](https://creativecommons.org/licenses/by/3.0/). The sampled notes from the [Tone.js distribution](https://tonejs.github.io/audio/salamander/) were repitched, enveloped, filtered, mixed and given room reverberation for this recording.

The optional sound of the valley uses four [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) sources from OpenGameArt. They include [VistulaShort.mp3](https://opengameart.org/content/sea-and-river-wave-sounds) by RandomMind, [park_ambience_wind.wav](https://opengameart.org/content/park-ambiences) by Thimras, [3.ogg and 4.ogg](https://opengameart.org/content/rain-loopable) by Ylmir and [rustling.ogg](https://opengameart.org/content/fabric-rustling) by Iochi Glaucus. We trimmed, filtered and blended the recordings, softened bird calls and added original synthesized sounds for the vehicles, room, bakery and water. The player changes the mix as the listener moves.

The river, pine forest and lake trips use the stock Sarah voice from [elevenlabs.io](https://elevenlabs.io/) with Eleven Multilingual v2. The coastal, train, boat and shared world trips use synthetic narration created with [ElevenLabs Voice Design](https://elevenlabs.io/docs/api-reference/text-to-voice/design). All optional Russian lines use the bundled script. There is no voice clone or speech service in the player. The clips are normalized, encoded as MP3 and played at reduced gain. See the [ElevenLabs publication guidance](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform) and [terms](https://elevenlabs.io/terms-of-use). The public demo credits elevenlabs.io in the page title. This is a noncommercial project.

The train, launch, buildings, dolphins, snow globe and pearl are original models. The train, launch and six shared world cards also use OpenAI ImageGen. The floatplane, balloon, submersible, sea life, landmarks and bedside miniatures are original models. The moving scenes use local 3D geometry. The sleeping car and launch use fixed surface coordinates, ambient occlusion and light maps with five bounces of indirect light. These files contain light values and geometry data only. The bake used [xatlas](https://github.com/jpcy/xatlas) for surface coordinates and [Embree](https://www.embree.org/) for ray tracing. The runtime has no dependency on either tool.

## After the rain, the village and the seasons

The nine cards on **Три встречи** and **Истории** and all the stills and video previews are captures from this edition's Three.js renderer. The painted birds, station café, pie, carousel, shed, winch, turntable, sail, projector, plants, tools and drawings of the journeys were made for this project. The optical effects use local geometry, lighting, textures and shaders. The camper bake retains the original visibility data for fixed parts. The wipers now move separately.

The palette for the birds and flowers comes from the two local album pictures. The program samples their colours in memory. The house, garden and birds have authored shapes and motion. The projector shows local pictures and hand-drawn travel sketches.

The wheel sounds in `assets/audio/wheels.mp3` are an original synthesized percussion part. The new Russian lines use an original synthetic voice created with [ElevenLabs Voice Design](https://elevenlabs.io/docs/api-reference/text-to-voice/design). Only the script and voice description were used for narration. The player reads the finished MP3 files locally. The script is in [lines.txt](assets/personal/lines.txt).

## Additions in V17–V22

The bicycle, breakfast basket, landing net, mill stream, lamp, small tender and lighthouse nightlight are original meshes built for the shared bay. The windmill gallery and its braces were studied against [De Walvisch in Schiedam](https://www.molendatabase.nl/molens/ten-bruggencate-nr-01171). No photograph from the reference is included.

The page-turning hand is an original articulated mesh. The people and animals credited below received baked contact shading. Some of the hair shapes were trimmed to keep the eyes visible. The camper bake retains the body and omits the former fixed axles. The scripts assemble its moving gear and the locomotive rods at runtime. The three additional stories reuse licensed voice recordings already in this edition.

## Code and type

- [Three.js r180](https://github.com/mrdoob/three.js/tree/r180) and its RoundedBoxGeometry and BufferGeometryUtils modules, © 2010–2025 Three.js authors. MIT. The add-on imports point at the local distribution. See [the full license](vendor/THREE-LICENSE.txt).
- [fflate 0.8.2](https://github.com/101arrowz/fflate/tree/v0.8.2) by Arjun Barrett, MIT. The [local gzip reader](vendor/gunzip.js) includes the licence and runs only on browsers without native decompression.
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
| enamel | [Blue Metal Plate](https://polyhaven.com/a/blue_metal_plate) | Rob Tuytel |
| varnish | [Coated Pine 02](https://polyhaven.com/a/coated_pine_02) | Charlotte Baglioni and Jenelle van Heerden |
| siding | [Weathered Plank Siding](https://polyhaven.com/a/weathered_plank_siding) | Dimitrios Savva |
| masonry | [Stone Brick Wall 001](https://polyhaven.com/a/stone_brick_wall_001) | Dimitrios Savva and Rico Cilliers |
| slates | [Roof Slates 03](https://polyhaven.com/a/roof_slates_03) | Rob Tuytel |
| powder | [Snow 02](https://polyhaven.com/a/snow_02) | Rob Tuytel |
| outcrop | [Coast Land Rocks 01](https://polyhaven.com/a/coast_land_rocks_01) | Rob Tuytel and Rico Cilliers |

The seven last maps pack surface detail into separate channels. The two vehicle maps also store roughness. The pine bark map above is `pine.webp`.

The two leaf textures [pine.png](https://github.com/dgreenheck/ez-tree/blob/dcf309bd86bd521083d9c70f01f2de45fdc7c457/src/app/public/textures/leaves/pine.png) and [aspen.png](https://github.com/dgreenheck/ez-tree/blob/dcf309bd86bd521083d9c70f01f2de45fdc7c457/src/app/public/textures/leaves/aspen.png) come from [EZ-Tree](https://github.com/dgreenheck/ez-tree/blob/dcf309bd86bd521083d9c70f01f2de45fdc7c457/src/app/public/textures/LICENSE.md). Copyright © 2024 Daniel Greenheck. The [MIT license](assets/materials/EZ-TREE-LICENSE.txt) applies to these files.

### Forest and shore in the shared world

The following sources also use [Poly Haven's CC0 license](https://polyhaven.com/license). The map `woods.webp` combines cutouts from the foliage textures. The map `farwoods.webp` contains distant crowns rendered from the project's branch arrangements. Each of the last three maps stores brightness and two components of a surface normal.

| Local map | Sources | Contributors |
| --- | --- | --- |
| woods | [Fir Tree 01](https://polyhaven.com/a/fir_tree_01), [Pine Tree 01](https://polyhaven.com/a/pine_tree_01), [Fern 02](https://polyhaven.com/a/fern_02), [Grass Medium 01](https://polyhaven.com/a/grass_medium_01) | Rob Tuytel and Rico Cilliers |
| woods | [Shrub 01](https://polyhaven.com/a/shrub_01), [Shrub 02](https://polyhaven.com/a/shrub_02), [Tree Small 02](https://polyhaven.com/a/tree_small_02) | Rico Cilliers |
| woods | [Gazania](https://polyhaven.com/a/flower_gazania) | Jenelle van Heerden and James Ray Cock |
| strata | [Cliff Side](https://polyhaven.com/a/cliff_side) | James Ray Cock, Jenelle van Heerden and Dario Barresi |
| shale | [Rock Face 04](https://polyhaven.com/a/rock_face_04) | Dimitrios Savva |
| tideline | [Coast Sand 02](https://polyhaven.com/a/coast_sand_02) | Rob Tuytel |

### Shoreline models and materials

The meshes in `assets/materials/banks.bin` and their shared atlas `banks.webp` use the following [Poly Haven](https://polyhaven.com/models/nature) assets under [CC0 1.0](https://polyhaven.com/license). Ten selected meshes were reduced in Blender from 180,148 to 9,643 triangles in total. The renderer reuses them at different scales and orientations.

| Source | Contributors | In the scene |
| --- | --- | --- |
| [Rock Moss Set 02](https://polyhaven.com/a/rock_moss_set_02) | Kless Gyzen | Four rock shapes on islands, beaches and slopes |
| [Fern 02](https://polyhaven.com/a/fern_02) | Rob Tuytel and Rico Cilliers | Two ferns under the trees and beside the tracks |
| [Tree Stump 01](https://polyhaven.com/a/tree_stump_01) | Rob Tuytel | The squirrel’s perch and woodland stumps |
| [Dead Tree Trunk](https://polyhaven.com/a/dead_tree_trunk) | Rob Tuytel | Fallen wood on gentle slopes |
| [Grass Medium 02](https://polyhaven.com/a/grass_medium_02) | Rico Cilliers | Grass along the verge |
| [Shrub Sorrel 01](https://polyhaven.com/a/shrub_sorrel_01) | Rico Cilliers | The low cover at the forest stop |
| [Dry River Pebbles](https://polyhaven.com/a/dry_river_pebbles) | Amal Kumar | The combined light and normal map in `shingle.webp`, above and below the waterline |

[CDMX Eagle](https://github.com/nim442/cdmx-eagle) informed the lighting study across the islands. [Sierra Water](https://patch.gg/rehan/sierra-water) informed the study of reflections, clear water over stones and the shape of the wake. Both served as visual and technical references. The shader code here is original.

## Alpine elevation

The lake uses a resampled, rotated and vertically scaled part of the Bernese Alps. The route and shore are fictional. The mesh contains modified data from [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), Skadi tiles [N46E007](https://elevation-tiles-prod.s3.amazonaws.com/skadi/N46/N46E007.hgt.gz) and [N46E008](https://elevation-tiles-prod.s3.amazonaws.com/skadi/N46/N46E008.hgt.gz). See the [provider terms and attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md#digital-terrain-model-over-europe-eu-dem).

Produced using Copernicus data and information funded by the European Union - EU-DEM layers. Global SRTM and GMTED2010 elevation data courtesy of the U.S. Geological Survey. No affiliation or endorsement is implied.

## Visual studies

The following links document visual references only. The project contains no code, music or artwork from [Golden Line](https://starknightt.github.io/golden-line/). Its continuous travel, golden light and changes of viewpoint inspired the camera direction.

The landscape studies used photographs on Wikimedia Commons. The following pages identify the original photographers and the licenses for each reference image. No photograph from this list is distributed with the player.

- The river study used the [Arun](https://commons.wikimedia.org/wiki/File:Arun_journey_-_geograph.org.uk_-_803112.jpg), [willows on the Medway](https://commons.wikimedia.org/wiki/File:Birch_trees_and_a_Weeping_Willow_along_the_River_Medway_-_geograph.org.uk_-_1265807.jpg) and a [weeping willow canopy](https://commons.wikimedia.org/wiki/File:CBG_Lakeside_Gdns_-_Salix_alba_%27Tristis%27_Golden_Weeping_Willow_seen_from_Arch_Bridge_150623_(19708222543).jpg).
- The forest study used [a woodland lane](https://commons.wikimedia.org/wiki/File:Forest-Road.jpg), [Iloo Forest](https://commons.wikimedia.org/wiki/File:Forst_Iloo_Waldweg.jpg) and [the Göhrde](https://commons.wikimedia.org/wiki/File:Pincerno_-_G%C3%B6hrde_-_Forstweg.JPG).
- The alpine study used views of [Rigi](https://commons.wikimedia.org/wiki/File:141010Rigi,_Schwyz,_Switzerland3.jpg), [Stanserhorn](https://commons.wikimedia.org/wiki/File:2024-07-26_Panoramic_view_from_Stanserhorn.jpg) and [Plateau d’Emparis](https://commons.wikimedia.org/wiki/File:Plateau_Emparis-Lac_L%C3%A9ri%C3%A98-6475~2018_07_23.jpg).


The mountain and boat studies used the [Rhaetian Railway](https://www.rhb.ch/en/nostalgic-trips/steam-snow-plough/) and a [1929 Brooke teak launch](https://hscboats.co.uk/boat_for_sale/1929-brooke-teak-launch-for-sale/). The [tree study](https://tympanus.net/codrops/2025/01/27/fractals-to-forests-creating-realistic-3d-trees-with-three-js/), [woodland scene](https://discourse.threejs.org/t/forest-environment-built-with-three-js-and-webgpu/96126), [water simulation discussion](https://discourse.threejs.org/t/make-high-performance-games-with-water-surface-simulations-with-water-bodies/74113) and [ocean demo](https://www.reddit.com/r/threejs/comments/1ylc5a9/what_threejs_and_webgpu_can_achieve_right_in_a/) informed the vegetation, reflections and wake. No code or scene assets from those demonstrations ship in this project.

### Photographs for the shared world

These photographs informed the proportions, materials and movement of the original 3D models. The reference photographs stay outside the distribution.

- The floatplane draws on [a Beaver on floats](https://commons.wikimedia.org/wiki/File:Beaver_floatplane.jpg) and the [DHC-2 in profile](https://commons.wikimedia.org/wiki/File:DHC-2_Beaver_floatplane_%285775350927%29.jpg). The balloon uses the proportions of a [wicker basket](https://commons.wikimedia.org/wiki/File:2013-06-08_hot_air_balloon_basket.jpg).
- The forest follows the canopy and ground cover of [Olympic National Park](https://www.nps.gov/olym/planyourvisit/temperate-rain-forest.htm) and [Sitka](https://www.nps.gov/sitk/learn/nature/plants.htm).
- The underwater studies used [NOAA Fisheries' humpback whale](https://www.fisheries.noaa.gov/species/humpback-whale), Monterey Bay Aquarium's [kelp forest](https://www.montereybayaquarium.org/visit/exhibits/kelp-forest) and [moon jelly](https://www.montereybayaquarium.org/animals/animals-a-to-z/moon-jelly), and the [C-Researcher](https://www.uboatworx.com/model/c-researcher-3).
- The bay takes cues from [Glenfinnan Viaduct](https://commons.wikimedia.org/wiki/File:Jacobite_on_Glenfinnan_Viaduct_2_20211024.jpg), [West Quoddy Head Light](https://commons.wikimedia.org/wiki/File:West_Quoddy_Head_Light.jpg) and [Giessbach Falls](https://www.bls.ch/fr/dienstleistungen/waehrend-der-reise/kundenmagazin-2018-2/fensterblick-giessbach). The castle study used the [Château de Pierrefonds](https://incontournables.oise-valdoise.com/site/centre-des-monuments-nationaux/).

### People and animal animation

The two local packs `assets/materials/folk.bin` and `assets/materials/fur.bin` contain fitted meshes, skin weights, skeletons and sampled motion. The renderer uses the same packs in the interactive journeys, stills and films.

- The human base, facial expressions, hair, clothes, shoes and skin maps come from [MakeHuman and MPFB](https://github.com/makehumancommunity/mpfb2) via [HumanForge v0.5.0](https://github.com/abdulrehman043/humanforge/tree/v0.5.0/assets/human). The [asset manifest](https://github.com/abdulrehman043/humanforge/blob/v0.5.0/LICENSE.ASSETS.md) lists them under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The 17 character variants use new proportions, clothing colours, hats, scarves, accessories, joints and hand poses. `folk.webp` is a reduced atlas of the visible surfaces.
- Two strides from [CMU Graphics Lab, subject 07, trial 04](https://mocap.cs.cmu.edu/subjects/07/) supply the walking rhythm. They were averaged, retimed by distance and fitted to the characters. See the [use conditions](https://mocap.cs.cmu.edu/) and [FAQ](https://mocap.cs.cmu.edu/faqs.php). The capture files are excluded. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
- [Border Collie](https://vinish.dev/free-3d-models/dogs), [Orange Tabby](https://vinish.dev/free-3d-models/cats), [Sheep and Lamb](https://vinish.dev/free-3d-models/farm-animals), [Mute Swan](https://vinish.dev/free-3d-models/water-birds) and [Herring Gull](https://vinish.dev/free-3d-models/birds) by [vinish.dev](https://vinish.dev/free-3d-models/) use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include mesh reduction, fitted skeletons, eye and collar details, resampled clips, foot placement and new poses. The tabby uses the adapted rig and motion with the Grab3D mesh below. `pile.webp`, `wool.webp` and `plume.webp` are reduced material maps. The hind and fawn coats also use a detail layer derived from the collie fur.
- [Tabby Cat](https://grab3d.com/models/animals/cat/), [Rabbit](https://grab3d.com/models/animals/rabbit/), [Red Squirrel](https://grab3d.com/models/animals/squirrel/) and [Red Deer Stag](https://grab3d.com/models/animals/red-deer-stag/) from Grab3D use [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The project uses reduced meshes, new weights and authored motion. `pelts.webp` combines the cat, rabbit and squirrel coats.
- [Red Deer Hind](https://mint.gg/free-3d-models/red-deer-hind) and [Spotted Fawn](https://mint.gg/free-3d-models/spotted-fawn) from Mint use [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The deer share a grazing rig. `deerhide.webp` combines the three coat maps and the adapted fur detail.

### The parcel and the neighbours

The mail wagon, crane, parcel, dock, farm, garden, postboxes, lamps, paper boats and kite are original models. The handoffs, greetings and other interactions were animated for this project. The preview and stills come from the player.

For the collie's white bib, ears and low working posture, see [a working collie at Buttermere](https://www.photographybyfrankie.com/journal/working-collie-buttermere). The rabbit studies used [a side view](https://commons.wikimedia.org/wiki/File:Oryctolagus_cuniculus_-_euqirneto_-_419737670_%28cropped%29.jpeg) and [a resting rabbit in A Coruña](https://commons.wikimedia.org/wiki/File:Oryctolagus_cuniculus.011_-_A_Coru%C3%B1a_%28cropped_2%29.jpg). These photographs served as visual references only. The project includes no copies of them.

### Wildlife in the valley

The distant flock uses a separate instanced model made for this project. The following photographs informed the proportions, posture and colour of the animals. The project includes no copies of these photographs.

- Red deer and calves in [Deeldenatuur’s red deer gallery](https://www.deeldenatuur.nl/tag/cervus%20elaphus)
- Red squirrel [feeding on a stump](https://www.ardeaprints.com/uk-wildlife/red-squirrel-sitting-old-stump-eating-woodland-8707411.html) and [Scottish Highland wildlife](https://www.captureamoment.co.uk/portfolio/scottish-highlands-wildlife)
- Adult mute swan and cygnets from the [Romanian Ornithological Society](https://pasaridinromania.sor.ro/specii/188/lebada-de-vara-cygnus-olor) and [Steve Forman’s photographs at Bruce’s Pond](https://www.svtweb.org/news/nature-sightings/mute-swans-bruces-pond-hudson)
