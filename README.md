# Home We Took With Us

**Домик, который взяли с собой** is a collection of six quiet, three-minute journeys to watch together. Take a camper to the river, the pines, a mountain lake or the sunset coast. Take a steam train into the snow or a little wooden boat out to the islands. The blanket and favourite soft toys travel with you. Each trip ends on a still frame. The music fades to silence, and the trip stays there until you return to the menu.

[Open the playable demo](https://egavrin.github.io/home-we-took-with-us/) · [See the train and boat in one minute](https://egavrin.github.io/home-we-took-with-us/rail-and-water.mp4) · [Watch the three inland endings](https://egavrin.github.io/home-we-took-with-us/evenings.mp4) · [Watch the last light in the cabin](https://egavrin.github.io/home-we-took-with-us/sunset-preview.mp4) · [Look inside the camper](stills/sunset-room.jpg)

![A steam train crosses the mountain valley](stills/train.jpg)

The demo uses seven original sample prints. Load it in a recent browser and tap one of the six pictures. The page loads the selected route from this site. It needs no account or external service. For fully offline use, download and extract this repository and use the local launcher.

## Watch on a TV

Connect the computer by HDMI or start screen mirroring. Select the TV as the sound output if needed. Use the arrow keys and **Enter**, or click one of the six picture cards. Press **F** during the trip for full screen. Music plays by default. Turn on **Рассказчик** before choosing a trip to hear both short Russian lines.

Move the pointer or tap the picture to reveal the parent controls. The headphones switch to **Только звук**. They also work before departure. Use them again to see the current view.

| [Along the river](stills/river.jpg) | [Through the pines](stills/forest.jpg) | [Across the meadows](stills/lake.jpg) | [Along the coast](stills/sunset.jpg) |
| --- | --- | --- | --- |
| ![Willow bank](stills/river-park.jpg) | ![Woodland clearing](stills/forest-park.jpg) | ![Lake shore](stills/lake-park.jpg) | ![Lighthouse at sunset](stills/sunset-park.jpg) |
| ![Light on a paper boat](stills/river-room.jpg) | ![Three glowing stars](stills/forest-room.jpg) | ![The balloon lantern](stills/lake-room.jpg) | ![A rainbow from the glass heart](stills/sunset-room.jpg) |

## Train and boat

[Watch one minute of both journeys](rail-and-water.mp4). The preview uses frames from the 3D player. The player runs independently of the movie.

| Train | Boat |
| --- | --- |
| [![By the carriage window](stills/train-window.jpg)](stills/train-window.jpg) | [![At the wooden wheel](stills/boat-helm.jpg)](stills/boat-helm.jpg) |
| [![The steam locomotive](stills/train-side.jpg)](stills/train.jpg) | [![Visitors alongside](stills/boat-pod.jpg)](stills/boat-wake.jpg) |
| [![A snow globe by the blanket](stills/train-room.jpg)](stills/train-park.jpg) | [![The pearl in the cabin](stills/boat-room.jpg)](stills/boat-park.jpg) |

## Run the editable project

All runtime files are in this directory. No package install, build, account, API key or internet connection is necessary. Use a recent browser with WebGL 2 and Web Audio. Run Python 3 from this directory.

```sh
python3 launch.py
```

On macOS, double-click **Start.command**. On Windows, run `py -3 launch.py`. The launcher starts a server bound to the local computer and opens the browser. Press **Ctrl+C** in the terminal to stop it. Use `python3 launch.py --no-browser --port 8419` for a fixed address at [127.0.0.1](http://127.0.0.1:8419/). The editable version uses browser modules and needs the launcher. Opening its index file directly can block those modules.

## Along the way

The automatic camera alternates between a steady view from inside, close tracking shots and wide views of the landscape. You can stay in a favourite view, even while paused. Choose **Кино** to return to the edited sequence.

- **Вдоль реки** follows a willow bank. A red train crosses the iron bridge before the camper passes under its stone arch. A path of gold on the river breaks into ripples around a [paper boat on the blanket](stills/river-room.jpg).
- **Через сосновый лес** goes from late snow and wet gravel to a timber crossing beside a cascade. In a clearing, fireflies rise from the wildflowers. Three of them settle on the [stars sewn on the unicorn](stills/forest-room.jpg).
- **К озеру через луга** passes hay bales, chalets and a balloon. A sailboat crosses the pink reflection of the mountains. Inside, a [little balloon lantern](stills/lake-room.jpg) shines a crescent and stars onto the blanket.
- **Вдоль заката** follows the coast past windswept pines. A sailboat crosses the reflection of the sun. Gulls glide across the bay. After the van parks, a glass heart in the windshield casts a rainbow across the unicorn and blanket. The reading lamps come on. The last view frames the camper and lighthouse together.
- **На поезде в горы** starts beside a glass of tea at the window. The [train](stills/train.jpg) crosses a lake on a stone viaduct. The first snow falls among the firs. At the [station](stills/train-park.jpg), a tiny version of the scene fits inside a [snow globe](stills/train-room.jpg).
- **На кораблике в бухту** leaves a fishing village. The [boat](stills/boat.jpg) passes a lighthouse and small sailing boats. [Dolphins](stills/boat-pod.jpg) surface alongside, and the [wake glows blue](stills/boat-wake.jpg). By the [pier](stills/boat-park.jpg), a shell opens to reveal a [pearl](stills/boat-room.jpg).

## Parent controls

| Control | Action |
| --- | --- |
| Arrows, then Enter | Select and start a trip |
| Space | Pause or resume the trip and its music |
| M | Mute or restore all sound |
| N | Turn narration on or off. If a line has started, enabling narration waits for the next one. |
| A | Switch between the picture and an unanimated dark screen with sound |
| F | Enter or leave full screen |
| Backspace or Escape | Return to the picture cards. The browser may use Escape to leave full screen first. |
| Camera button or C | Cycle through a wide view, front, follow, seat, living space and automatic cinema |
| 1, 2, 3, 4, 5 | Choose the seat, follow, front, living space or wide view directly |
| 0 | Restore the director’s camera sequence |
| Drag the picture | Look around gently. Release it to return to the original view. |

Use **1** for **У окна** on the train or **У штурвала** on the boat. Use **4** for **В купе** or **В каюте**.

A hidden video tab pauses the trip. Audio-only playback can continue if the browser permits background audio. At the end, the small arrow returns to the cards.

## Use your own artwork or voice

Use a separate local copy outside any public repository. Close and reopen the local player after replacing files. The demo and the preview use the sample prints.

- Replace `assets/personal/river.jpg`, `forest.jpg`, `lake.jpg`, `sunset.jpg`, `train.jpg` or `boat.jpg` with a JPEG for the shelf. Portrait works well by the river and lake. Landscape works well in the forest and on the coast. The picture keeps its proportions.
- Replace any of the four landscape JPEGs in `assets/personal/album/` to change the two small prints above the side shelf. The route chooses the pair.
- The script is in [lines.txt](assets/personal/lines.txt). Record a quiet MP3 for each departure. Use `end.mp3` for the first three arrivals. The other three pairs are `sunset.mp3` and `sunset-end.mp3`, `train.mp3` and `train-end.mp3`, and `boat.mp3` and `boat-end.mp3`. Keep each clip under 15 seconds. The first line plays at 3 seconds. The arrival line plays at 152 seconds. A missing or unreadable clip leaves music in its place.
- The player has no upload function. Keep personal replacements, recordings and newly captured media away from public Git history.

## Inside the project

The Three.js scene renders the journey in real time. [Camera direction](src/direction.js) defines the sequence and the paths of the cameras. Each definition in [routes.js](src/routes.js) sets the road, terrain, light, water and stopping place. Each trip has 15 seconds of departure, 90 seconds of travel, 45 seconds of progressively slower approach and 30 seconds at rest. A single audio clock drives the camera and vehicle motion. Screen updates stop at the end. The [river preview](preview.mp4) and [sunset preview](sunset-preview.mp4) use frames captured from this renderer. The illustrated route cards are separate from the 3D scenes.

### V7 · Rail and water

The [camera sequence](src/vehicles/shots.js) gives each new journey 13 views across four scenes. The [train](src/vehicles/train.js) follows the rails one carriage at a time. The [launch](src/vehicles/launch.js) samples the wave height across its hull. The [water surface](src/world/waves.js) combines a moving wave field, reflected scenery, shallow water and a curved wake. It runs in WebGL 2. Compact mode uses a smaller wave grid and reflection target.

The [sleeping car and cabin](src/vehicles/berth.js) use separate baked light maps. The final view settles at 2:51.2. The music fades to silence by 3:00. You can return to the menu at any time.

### V6 · The light we brought inside

Leave the camera on **Кино** for the [three inland endings](evenings.mp4). At 2:30 the camper stops. At 2:40 the view moves inside. The [fourth trip](stills/sunset-room.jpg) still shows the rainbow from the glass heart at 2:33 and ends by the lighthouse.

The [tree shadows](src/world/light.js) follow the sun as it sets. The [cabin](src/camper/last-light.js) uses one texture for skylight, two sun angles, reading lamps and a mask for the prism. The [boat and lantern](src/camper/keepsakes.js) and the [fireflies](src/world/fireflies.js) use the same clock as the camera. The last 8.8 seconds hold the picture while the piano fades. You can still change the view.

Browsers without `DecompressionStream` use point lights. They can show the boat, fireflies and lantern, but they omit baked lighting and the coastal rainbow.

See [credits, source links and licenses](CREDITS.md).
