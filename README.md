# Bus Manager Tycoon — Web 0.6.0

Browser-first Indonesian bus company management prototype.

## Features
- Responsive dashboard for mobile and desktop browsers.
- Free 3D terminal camera powered by Three.js OrbitControls.
- Automatic in-game time and route operation simulation.
- Purchase bus action and local browser save.
- Route editor: choose Indonesian origin/destination, ticket price, trip duration and service class. New routes feed the automatic operating simulation.

## Run locally
1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Run `npm run dev` and open the local URL shown by Vite.
4. Production build: `npm run build`; deploy the generated `dist` folder.

## Current limitations
This is a single-browser prototype. Save data is local to the browser/device. Authentication, cloud saves, server-authoritative economy, multiplayer, detailed route maps and production 3D bus assets are not implemented yet. The 3D bus and terminal are original placeholder geometry, not licensed Bus Company Manager assets.


## Build 0.4.0
- Driver recruitment with hiring cost and daily payroll.
- Garage facility upgrades up to level 5.
- Higher garage levels reduce simulated fuel and crew operating costs.
- These systems are currently local prototype simulation features.

## Build 0.4.1
- Expanded the Indonesian terminal scene with marked bus bays, a covered passenger platform, ticket counters, lighting and tropical landscaping.
- Reworked the coach model with passenger glazing, mirrors, front fascia, lamps, wheel hubs, roof air-conditioning and company livery details.
- Added a second parked coach to the terminal scene.


## Build 0.6.0 — Hybrid gameplay
- Added a direct driving mode alongside company management.
- Touch controls for steering, acceleration and reverse/braking.
- Keyboard controls (WASD / arrow keys) for desktop.
- Speed HUD and camera tracking while driving.
- This is an early local driving prototype; online multiplayer is not included.

## Cloudflare Workers deployment
- Vite builds the site into `dist/`.
- `wrangler.jsonc` configures Workers Static Assets to deploy `./dist`.
- Workers Builds settings: build command `npm run build`; deploy command `npx wrangler deploy`; root directory `/`.

## Visual upgrade — 0.8.0
- Replaced the coach's flat extruded body with a smooth multi-section shell and tapered end profiles.
- Increased shadow-map resolution and rendering pixel-ratio cap while retaining a mobile performance limit.
- Next visual passes: curved glazing, more authentic front fascia, wheel/tyre proportions, and a richer terminal environment.


## Visual upgrade — 0.9.0: Indonesian coachbuilder lineup
- Added distinct configurable coach profiles inspired by popular Indonesian body styles: Jetbus 5 SHD, Legacy SR3, Avante H8, and a double-decker configuration.
- Each profile varies roof height, shoulder contour, window proportions, windscreen rake, and upper-deck glazing where applicable.
- Expanded the terminal showcase with multiple coach silhouettes and updated fleet labels.
- Models remain original procedural Three.js geometry; this is not a reproduction of proprietary Bus Company Manager assets.


## 0.10.0 — Living Indonesian terminal grounds
- Added a marked access road, lane dividers, pedestrian crossing and curb edges.
- Added a PO entrance gate with security post and barrier arm.
- Added diesel dispensers, a workshop facade and a bus-wash gantry.
- Kept the changes on the feature branch; production `main` is unchanged.


## 0.11.0 — Portrait-first immersive gameplay shell
- Reworked the mobile web layout around a full-viewport portrait 3D gameplay scene.
- Removed introductory hero copy from the phone gameplay viewport; management panels now follow below the game scene in the scrollable page.
- Added safe-area-aware positioning for the management/driving HUD and brand overlay.
- Increased the desktop gameplay viewport; bus assets and management systems remain under active development.


## 0.13.0 — Terminal traffic and rendering

- Added a moving coach on the public terminal road, separate from manual driving mode.
- Added procedural sky-based reflections for coach paint, glass and metal trim.
- Added fine asphalt texture and tuned mobile shadow-map cost.


## 0.14.0 — Driving and road pass

- Chase camera now follows the coach heading during turns.
- Driving bounds extend from the terminal bays to the outer road corridor.
- Added centre lines, edge lines, directional arrows and drainage details.
- Reduced shadow casting on small decorative terminal geometry for mobile performance.


## 0.15.0 — Coach driving utilities

- Added switchable forward headlight beams.
- Added left and right indicator controls with synchronized blinking lamps.
- Added a short synthesized horn cue activated by player input.
