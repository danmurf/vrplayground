# VR Playground

Built for VR. Open the secure site in your headset and choose **Enter VR**. Desktop and phone browsers provide a preview.

## Earls Colne Flight

[Take the right seat at Earls Colne](https://danmurf.github.io/vrplayground/#egsr) for a 2 minute 48 second sightseeing circuit. Face forward while seated before entering VR. Pull the trigger, press Space or use the flight button to start, pause or replay. Drag to look around on a screen. H hides the overlay.

Look right during takeoff for the hangars and parked aircraft. On the first turn, look just ahead of the wing for the river and village. Watch the heading, speed and height change on the instrument panel as the aircraft turns back towards runway 06. The route and landscape are illustrative. See the [flight notes](earls/README.md) for details.

## Apollo 11 Launch · 16 July 1969

Choose **Apollo 11 Launch** in Places or [open Pad 39A](https://danmurf.github.io/vrplayground/#apollo11). Start the countdown for the final 20 seconds before liftoff and the first 90 seconds of powered flight at real-time speed. Space starts or pauses. Move the pointer or tap to reveal controls. Drag to look around, walk with WASD or tap open ground to move. The browser view follows the ascent until you turn away. Use **10×** to find and track the Saturn V again.

In WebXR, stand at the railing and look straight out over the water. Pull a trigger to start, pause or replay. Look up to follow the rocket. Use the left stick to move along the bank or squeeze a grip to choose a place.

This is a simulation. Browser and headset share a 3D shoreline with cameras, folding chairs, a countdown clock, animated water, and a model of Pad 39A about 4.85 km away. The sky dome uses the existing Poly Haven panorama. The flight profile and scenery are illustrative. Synthesized engine noise arrives about 14 seconds after visible ignition.

## Tranquility Base · Apollo 11

Open [Tranquility Base](https://danmurf.github.io/vrplayground/#moon) (the default place) to explore the Sea of Tranquility during the lunar EVA on 21 July 1969 UTC. Walk up to the ladder on Eagle’s forward leg or follow the boot tracks to the flag, TV camera and experiments. Use **Find Earth** to look up without changing magnification, then **Back to view** to restore your direction. In VR, face west along the ladder's outward direction and look about 60° up. Step clear of the spacecraft for an unobstructed view.

One world unit is one metre. With a headset, the local floor and your physical height determine eye level. Desktop and touch use 1.65 m. The lunar module spans about 9.4 m including its footpads and stands about 7.3 m tall including antennas. The flag represents a 3 by 5 ft flag on a partly extended crossbar. The flat-screen field of view is 65° vertically. Earth spans about 1.9° at a simulated distance of 100 scene units on a moving sky dome. Libration near 03:30 UTC places the sub-Earth point near 7.3° W, 2.2° N, about 31° away from the landing site.

The scene is an exterior reconstruction. NASA's model was scaled and adapted with baked ambient occlusion, thermal blankets, new surface materials, windows and markings. The terrain, rocks, lighting, tracks, instruments and placement of equipment are artistic approximations. Little West Crater is represented east of Eagle. The Earth photograph illustrates a gibbous Earth. Cloud cover and the visible continents do not reproduce that instant. This is a walking experience with a 70 m exploration radius. There is no simulated spacesuit motion or reduced-gravity jumping.

- [NASA 3D Resources, Apollo Lunar Module](https://github.com/nasa/NASA-3D-Resources/tree/11ebb4ee043715aefbba6aeec8a61746fad67fa7/3D%20Models/Apollo%20Lunar%20Module) supplies the source mesh for `moon/eagle.glb`.
- [NASA 3D Resources, Earth (B)](https://github.com/nasa/NASA-3D-Resources/tree/11ebb4ee043715aefbba6aeec8a61746fad67fa7/Images%20and%20Textures/Earth%20(B)) supplies the cropped, rotated and shaded Earth photograph. Dust and foil maps were generated procedurally.
- [Apollo 11 Lunar Surface Journal](https://www.nasa.gov/history/alsj/a11/a11.html) provides historical context. Approximate libration and distance were calculated using [Astronomy Engine](https://github.com/cosinekitty/astronomy).

## RMS Titanic

Open [RMS Titanic](https://danmurf.github.io/vrplayground/#titanic) or select it in Places. Choose **Begin descent** to start just below the North Atlantic surface or **Skip to wreck** to begin at the bow. The 10 minute 55 second tour includes both hull sections and the debris field. It stops at the stern. Play again to descend from the surface.

The browser and headset share the same cabin. The submersible stays level as it descends, turns and rises over the wreck. Look ahead through the panoramic window, up through the roof at the surface or down past the instruments to see the decks beneath you. The sub's floodlights illuminate the water ahead and below.

- In a browser, choose **Look down** or press **V** to turn toward the lower window. The button lights up when a landmark passes below. Choose **Look ahead** or press **V** again to face forward. In VR, just look down through the glass.
- Drag with the mouse or a finger, or use the arrow keys, to turn your head. Use **WASD** to lean forward, back or sideways, and **Q / E** to lower or raise your viewpoint. Scroll to zoom. Press **R** or use the crosshair to recenter.
- **Space** pauses or resumes. Select the chapter name to jump, use **[** and **]** to move between chapters, or scrub the timeline. Change speed from half to four times normal. The sun button cycles through three floodlight settings.
- **H** toggles the overlay. During the tour, move the pointer or touch the window to reveal the controls. The sound button enables optional cabin ambience.
- Use the map or **M** to switch places. In WebXR, face forward as you enter. Head tracking lets you look and lean from your seat. Trigger pauses or resumes, right stick left or right jumps between chapters and grip opens Places. Enter VR from a secure context.

### What the model represents

One world unit represents one metre. Scale references include the liner’s original 269 m length and 28.2 m beam, a roughly 140 m surviving bow, a wreck depth near 3,800 m and approximately 600 m between the two main sections. The bow is partly buried. The foremast lies across the bridge and the funnels are missing. The stern has collapsed decks, exposed reciprocating machinery and two wing screws.

This is a hand-built interpretation. It uses neither survey data nor a scan. Damage, fittings, corrosion, debris locations, exact heights and the path of the submersible are illustrative. The configurable lighting uses approximate colour attenuation, suspended particles and backscatter. The depth readout follows the submersible’s height relative to a nominal seabed. Descent and transit times are compressed.

The geometry, corrosion maps, ocean, submersible and sound are generated specifically for this scene. Three.js 0.185.1 is bundled locally under [MIT](vendor/THREE-LICENSE.txt). WebGL 2 with hardware acceleration is recommended.

## Apollo 11 · Lunar Module Eagle

Open [Lunar Landing](https://danmurf.github.io/vrplayground/#eagle) or select it in Places to start at undocking. At normal speed the flight takes 2 h 33 min 40 s. The clock shows hours, minutes and seconds since launch. Choose a phase or scrub to skip the long coast. **Powered descent** starts 12 min 35 s before touchdown.

- Drag to look and use WASD to move. Tap inside the cabin on the floor to move there. Use **H** to hide or restore controls and **M** for Places.
- Select a viewpoint or use **1** for the commander, **2** for the pilot, **3** to see Columbia overhead at separation from the docking port, **4** to lean in and look down and **5** for the full panel. During inspection, return to the commander's window. The cabin has standing stations.
- Use Space for play/pause, and **[** or **]** for adjacent phases when the viewport has focus. Playback speeds range from 1× to 120×. The clock advances with elapsed wall time, including time spent in a background tab. Pause before leaving to hold your place.
- In immersive WebXR, locomotion uses the same sticks as Colchester. Left trigger toggles playback and right trigger advances one phase. Grip opens Places.
- Day and night are simulated. Around the windows-up roll the forward windows can face black sky for several minutes. Use the phase selector to reach approach.

To see the dust, select **Final descent** and use **4** to look below the window. The engine sweeps thin streams of dust across the ground below 32 m. The effect uses two low, translucent surfaces moving at different apparent speeds, timed to the mission clock. It fades as the engine cuts off. The dust is an illustration of the spray in lunar vacuum.

### What the flight models

The experience follows a scripted path. It does not simulate piloting, guidance computer operation, or every instrument. Times use an Apollo 11 mission chronology with undocking at 100:12:00, descent orbit insertion at 101:36:14, powered descent at 102:33:05 and touchdown at 102:45:40. The Moon has a mean radius of 1,737.4 km. The orbital coast and powered descent are approximations with interpolated altitude, speed and attitude. The final position is near 0.674° N, 23.473° E. The command module's position during inspection, lighting, Earth, cabin layout and dimensions are visual reconstructions. One cabin unit represents a metre. Distant geometry is depth-scaled to preserve rendering precision.

- [Apollo Lunar Surface Journal](https://www.nasa.gov/history/alsj/a11/a11.landing.html) and [Apollo Flight Journal](https://www.nasa.gov/history/afj/ap11fj/index.html) provide historical context.
- `eagle/orbit.png` packs equatorial height and reflectance samples. Red stores elevations at 80 m intervals from −10,000 m, derived from [LOLA data via lunar-window](https://github.com/adqm0001/lunar-window/tree/HEAD/web/public/data) at 16 samples per degree. Green stores reflectance derived from the [NASA CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) LROC color map via [MoonVis](https://github.com/akshaj99/MoonVis/tree/HEAD/data). Credit NASA GSFC, MIT and Arizona State University.
- `eagle/approach.png` covers 21–43° E, 2° S–3° N, using [Jaanga NE](https://github.com/jaanga/moon-heightmaps-256p-ne) and [SE](https://github.com/jaanga/moon-heightmaps-256p-se) lunar height tiles at 256 samples per degree, about 118 m apart. Samples are quantized to 24 m elevation steps from −4,000 m.
- `eagle/relief.png` supplies synthetic fine relief and gradients. The immediate landing area, including craters representing West and Little West, dust and rocks, is illustrative. The close-up view is not a site survey.

Run `node eagle/flight.test.mjs` with Node 24 to check phase times, altitude and speed consistency and the touchdown state.

## Walk the Plank

Open [Walk the Plank](https://danmurf.github.io/vrplayground/#plank) or choose it in Places. This fictional rooftop challenge uses the Manhattan at Sunset skyline from a nearby building, about 130 m above West 49th Street. The four-metre plank, street layout, animated traffic and rooftop equipment are illustrative.

Stay seated or stand still in a clear play space. Use the controls for the whole walk. There is no need for a physical plank. The game limits virtual steps to the plank and roof, while headset movement stays free.

- **Quest** — Use the left stick to walk. At the tip, pull the trigger to photograph the intersection. Squeeze a grip and select **Return to roof** to see your print beside the railing.
- **Desktop** — Use WASD and drag to look. Press Space at the tip to take a photo and R to return.
- **Touch** — Drag to look down and tap the board to move along it. Choose **Take photo**, then **Return to roof**.

The camera points down at the street. Time the shutter to catch a yellow cab. The latest print lasts until the page reloads. Audio starts after interaction.

## Manhattan at Sunset

Open [Manhattan at Sunset](https://danmurf.github.io/vrplayground/#manhattan) or select **Manhattan at Sunset** in Places. Look south towards the Empire State Building, cross to the other side for Central Park, or walk to either end for river views. Squeeze a grip and point at one of the four terrace views, then pull the trigger to jump there. The same shortcuts are available in the browser preview. Scroll to zoom on desktop. The binocular stands are scenery.

This is an independent interpretation of the view from the upper observation terrace at 30 Rockefeller Plaza. It has no affiliation with the building owners or observation deck operators.

The scene uses a metre scale, with the upper terrace about 60 by 8 m. Surveyed Midtown geometry is combined with selected newer towers, simplified building footprints farther away and illustrative development across the rivers. The park layout, deck fittings, bridge structures, some tower profiles and the New Jersey shoreline are approximations. Facades, lighting and sky are procedural. The surveys are from different dates, so the scene does not represent any single date.

- [NYC DoITT 3D Building Model](https://github.com/rolyatmax/nyc-buildings/tree/master/models) supplies the nearby roof and wall surfaces.
- [NYC Open Data Building Footprints](https://data.cityofnewyork.us/City-Government/Building-Footprints/5zhs-2jue) via [Manhattan 3D](https://github.com/anchitjaincfa/manhattan-3d) supplies the additional Manhattan building outlines and roof heights.
- [NYC borough boundaries](https://github.com/dwillis/nyc-maps/blob/master/boroughs.geojson) supply the island outlines and city shorelines.
- The terrace uses the Poly Haven concrete pavers also used in Colchester. See [skyline build instructions](manhattan/tools/README.md) for the data pipeline.

## Colchester

[Walk around Jumbo Water Tower in Colchester](https://danmurf.github.io/vrplayground/#jumbo)

Start on the approach from Balkerne Gate, with the Mercury Theatre on your right. Walk towards the tower, go through the open west gate and look up between the arches. You can circle the tower on all four sides. The information stand is beside the south lawn.

Turn around at the starting point and follow the brick paving west for about 20 metres to **The Hole in the Wall**. You can walk into the beer garden, through the surviving arch of **Balkerne Gate** and back towards Jumbo. To see the three gables of the **Mercury Theatre**, follow the road south between the theatre and the tower.

- **Desktop** — Drag to look, use WASD to walk and hold Shift to move faster. Click clear ground to teleport. H hides or restores the overlay.
- **Touch** — Drag to look and tap clear ground to move in either scene.
- **Quest** — Open the link in the headset browser and select **Enter VR**. Walk with the left stick, turn 30° with the right stick, or point at clear ground and pull the trigger. Squeeze a grip to open Places.
- **Reset** — Choose the current place again in Places (M on desktop).

## About the Jumbo reconstruction

One world unit is one metre. Jumbo is a ground-level architectural reconstruction. The tower, trees and nearby streets are modelled in Three.js. The surrounding buildings, landscaping and distances are approximate. The scene combines a leafy season with the modern theatre frontage. The west and south gates are deliberately open, and temporary work fencing is omitted. The tower staircase, roof, pub and theatre interiors are inaccessible. Posters, menus and information boards use original artwork and illustrative text. They do not show current events or opening hours.

- [North Essex Heritage’s history of Jumbo](https://jumbo.org.uk/jumbos-history/) gives a height of 40.05 m, the 1883 opening date, brick count and capacity. The model uses 40.05 m to the tip of the vane.
- [Historic England’s Grade II* listing](https://historicengland.org.uk/listing/the-list/list-entry/1123669) describes the approximately 70 ft arches, plinths, service pier, blind and open windows, corbels and roof. The model uses a 21.34 m arch crown.
- The [2014 property description](https://uniquepropertybulletin.org/unique-property-bulletin-22-june-2014/) gives about 280 m² at tank level. A square of that area suggests a width of about 16.7 m. Other proportions are visual estimates.
- [Aerial photograph published by Time Out](https://media.timeout.com/images/106224007/image.jpg), [Visit Colchester](https://www.visitcolchester.com/blog/post/celebrate-colchesters-elephant-history-on-elephant-day/), [CSES photography](https://cses.org.uk/education/275-centenary-photo-competition-winners-announced) and [British Listed Buildings](https://gb.britishlistedbuildings.co.uk/101123669-municipal-water-tower-jumbo-colchester-castle-ward/maps) informed the elevations, ironwork and views up through the tower.
- [Mercury Theatre heritage assessment](https://colchesterheritage.co.uk/api/LibraryLinkWebServiceProxy/FetchResource/4243/full_4243.pdf#page=21) (pp. 21–31), the [theatre’s visitor guide](https://www.mercurytheatre.co.uk/wp-content/uploads/2024/11/MERCURY-GENERAL-SOCIAL-STORY.pdf#page=2), [satellite view](https://www.google.com/maps/@51.88945,0.8950,19z/data=!3m1!1e3) and [Street View on Balkerne Gate](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.8896501,0.8945952&heading=119&pitch=17) informed the surroundings. No map tiles or Street View photographs are distributed with the scene.

The second pass used the March 2026 Street View panoramas of [the pub and arch](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.8896392,0.8941467&heading=276&pitch=6), [the Mercury entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.8896501,0.8945952&heading=216&pitch=6), [the corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.8895353,0.8948202&heading=224&pitch=8) and [the gabled side](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.8893049,0.8949577&heading=266&pitch=16). These informed the rooflines, windows, planting, signs and street furniture.

## Extending the walk

Jumbo is the origin, with +X east, +Z south and +Y up. For a neighbouring street, add a builder in `jumbo/` and a touching or overlapping entry in the `areas` array in `jumbo/index.js`. Each entry specifies bounds in metres in the order west, north, east, south. Use `block(x,z,width,depth)` for obstacles. The builders share materials, collision checks and a ground shadow map. Each area is batched separately so the renderer can skip geometry outside the view. Check the ground coverage, directional shadow bounds and camera range when increasing the site extent.

Use `worlds.js` for separate destinations with their own starting points. The desktop and VR menus both read that list.

## Materials

The WebP maps in `jumbo/maps` are converted from [Poly Haven CC0 assets](https://polyhaven.com/license). Texture filenames match their asset IDs, with `-normal` for OpenGL normal maps. The panorama is [Kloofendal 48° Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky). It supplies sky lighting context and is illustrative of the weather.

## Local preview

Serve the directory with `python3 -m http.server 3000` and open [the local scene](http://localhost:3000/#jumbo). Three.js and its GLTFLoader are served locally. WebXR requires a secure context such as the published HTTPS site.
