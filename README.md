# Home We Took With Us

**Домик, который взяли с собой** is a quiet, three-minute road story for two people to watch together. Choose a river bend, a pine road, an alpine meadow or the coast at sunset. The same little camper, blanket and soft toys travel with you. Each trip ends on a still frame. The music fades to silence, and the trip stays there until you return to the menu.

[Open the playable demo](https://egavrin.github.io/home-we-took-with-us/) · [Watch the last light in the cabin](https://egavrin.github.io/home-we-took-with-us/sunset-preview.mp4) · [Look inside the camper](stills/sunset-room.jpg)

![The camper follows the last bend toward the lighthouse at sunset](stills/sunset-follow.jpg)

The demo uses seven original sample prints. Load it in a recent browser and tap one of the four pictures. The page loads the selected route from this site. It needs no account or external service. For fully offline use, download and extract this repository and use the local launcher.

## Watch on a TV

Connect the computer by HDMI or start screen mirroring. Select the TV as the sound output if needed. Use the arrow keys and **Enter**, or click one of the four picture cards. Press **F** during the trip for full screen. Music plays by default. Turn on **Рассказчик** before choosing a trip to hear both short Russian lines.

Move the pointer or tap the picture to reveal the parent controls. The headphones switch to **Только звук**. They also work before departure. Use them again to see the current view.

| [Along the river](stills/river.jpg) | [Through the pines](stills/forest.jpg) | [Across the meadows](stills/lake.jpg) | [Along the coast](stills/sunset.jpg) |
| --- | --- | --- | --- |
| ![Willow bank](stills/river-park.jpg) | ![Woodland clearing](stills/forest-park.jpg) | ![Lake shore](stills/lake-park.jpg) | ![Lighthouse at sunset](stills/sunset-park.jpg) |

## Run the editable project

All runtime files are in this directory. No package install, build, account, API key or internet connection is necessary. Use a recent browser with WebGL 2 and Web Audio. Run Python 3 from this directory.

```sh
python3 launch.py
```

On macOS, double-click **Start.command**. On Windows, run `py -3 launch.py`. The launcher starts a server bound to the local computer and opens the browser. Press **Ctrl+C** in the terminal to stop it. Use `python3 launch.py --no-browser --port 8419` for a fixed address at [127.0.0.1](http://127.0.0.1:8419/). The editable version uses browser modules and needs the launcher. Opening its index file directly can block those modules.

## Along the way

The automatic camera starts high and moves in behind the camper. The film alternates between the steady passenger seat and exterior tracking shots. You can stay in a favourite view, even while paused. Choose **Кино** to return to the edited sequence.

- **Вдоль реки** follows a willow bank. A red train crosses the iron bridge before the camper passes under its stone arch.
- **Через сосновый лес** goes from late snow and wet gravel to a timber crossing beside a cascade. The road ends in sunlight among wildflowers.
- **К озеру через луга** passes hay bales, chalets and a balloon. A sailboat crosses the view from the meadow above the lake.
- **Вдоль заката** follows the coast past windswept pines. A sailboat crosses the reflection of the sun. Gulls glide across the bay. After the van parks, a glass heart in the windshield casts a rainbow across the unicorn and blanket. The reading lamps come on. The last view frames the camper and lighthouse together.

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

A hidden video tab pauses the trip. Audio-only playback can continue if the browser permits background audio. At the end, the small arrow returns to the cards.

## Use your own artwork or voice

Use a separate local copy outside any public repository. Close and reopen the local player after replacing files. The demo and the preview use the sample prints.

- Replace `assets/personal/river.jpg`, `forest.jpg`, `lake.jpg` or `sunset.jpg` with a JPEG for the shelf. Portrait works well by the river and lake. Landscape works well in the forest and on the coast. The picture keeps its proportions.
- Replace any of the four landscape JPEGs in `assets/personal/album/` to change the two small prints above the side shelf. The route chooses the pair.
- The script is in [lines.txt](assets/personal/lines.txt). Record a quiet MP3 for each departure. Use `end.mp3` for the first three arrivals. The coastal trip has its own pair, `sunset.mp3` and `sunset-end.mp3`. Keep each clip under 15 seconds. The first line plays at 3 seconds. The arrival line plays at 152 seconds. A missing or unreadable clip leaves music in its place.
- The player has no upload function. Keep personal replacements, recordings and newly captured media away from public Git history.

## Inside the project

The Three.js scene renders the journey in real time. [Camera direction](src/direction.js) defines the sequence and the paths of the cameras. Each definition in [routes.js](src/routes.js) sets the road, terrain, light, water and stopping place. Each trip has 15 seconds of departure, 90 seconds of travel, 45 seconds of progressively slower approach and 30 seconds parked. A single audio clock drives the camera and wheel travel. Screen updates stop at the end. The [river preview](preview.mp4) and [sunset preview](sunset-preview.mp4) use frames captured from this renderer. The illustrated route cards are separate from the 3D scenes.

### V5 · Last light

Choose **Вдоль заката** and leave the camera on **Кино**. The [view inside the camper](stills/sunset-room.jpg) begins at 2:33. The camera, music and narration use the same timing as the previous edition.

The [cabin lighting](src/camper/last-light.js) combines four precomputed light maps with moving sunlight. One texture holds skylight, two sun angles, light from the lamps and a mask for surfaces that face the prism. The renderer moves the colored light across those surfaces with the story clock. The other routes skip both new textures. On browsers without `DecompressionStream`, the point lights still work, but the rainbow and baked light are absent.

See [credits, source links and licenses](CREDITS.md).
