# Implementation Plan

## 1. Approved Design Summary
This document defines the ordered, traceable implementation tasks for the endless runner game template as described in the Requirements, System Analysis, and System Design documents. The system is a pure frontend game built with vanilla JavaScript and HTML5 Canvas. It consists of a single `index.html` file that loads a single `game.js` file, with all assets stored locally. The design separates concerns into modules: Game Engine Core, Asset Manager, Entity System, Input Handler, Renderer, Score & Storage Manager, Configuration Manager. Placeholder rendering and robust error handling ensure a developer-friendly experience. Tasks are tracked against design modules and requirement IDs to guarantee full coverage.

## 2. Development Phases
The implementation is split into five sequential phases to mirror the dependency chain of the modules:

1. **Foundation** – Project skeleton, HTML, canvas, base game loop scaffolding.
2. **Configuration & Asset Loading** – Configuration parsing, asset preloading, placeholder system.
3. **Core Gameplay** – Character, obstacles, collectibles, physics, collision, spawn logic.
4. **UI & Controls** – Input handling, rendering (background, UI, game-over screen), responsive scaling.
5. **Persistence, Polish & Documentation** – High score storage, restart logic, error handling, README.

Each phase must be completed before moving to the next to ensure a stable foundation. The phases are further broken down into traceable tasks below.

## 3. Task Breakdown (Traceable to Design)

### Phase 1: Foundation
| Task ID | Description | Traced Design Module(s) | Traced Requirement(s) |
|---------|-------------|-------------------------|------------------------|
| T-1.1   | Create `index.html` with minimal structure: `<canvas id="gameCanvas"></canvas>` and `<script src="game.js"></script>`. Add basic CSS to center canvas and set background. | System Design §16, §7 | IR-03, IR-04 |
| T-1.2   | In `game.js`, create a `GameEngine` singleton that initializes a `requestAnimationFrame` loop with a `loading` state, and a placeholder `update()` and `render()` method. | Design §4.1, §15, GoF Singleton | FR-01, NFR-02 |
| T-1.3   | Implement a basic canvas context retrieval and set a fixed internal logical resolution (e.g., 960×540) but leave viewport scaling for later. | Design §4.5, §7.1 | UX-07 |
| T-1.4   | Add a simple text rendering function to verify the loop works (e.g., draw “Loading…”). | Design §4.5 | – |

### Phase 2: Configuration & Asset Loading
| Task ID | Description | Traced Design Module(s) | Traced Requirement(s) |
|---------|-------------|-------------------------|------------------------|
| T-2.1   | Implement `ConfigManager` module: fetch `assets/character/config.json`, parse JSON, validate required fields (`frameWidth`, `frameHeight`, `frameCount`, `fps`, `displayWidth`, `displayHeight`, `collisionBox`) with types and positive values. If invalid, stop loading and show error on page. | Design §4.7, §11, §12 | FR-12, AC-08 |
| T-2.2   | Implement `AssetManager` module: load images from defined paths (`run.png`, `jump.png`, background, obstacles, collectibles) using `Image` objects. Track loading progress. Resolve when all images are loaded or have failed. | Design §4.2, §6.1 | FR-11, FR-14 |
| T-2.3   | In `AssetManager`, implement `getPlaceholderSprite()`: create an offscreen canvas, fill with magenta rectangle, draw white text with the missing filename. Return as an `Image`-like object. On image load error, assign placeholder and log console warning. | Design §4.2, §11, §12 | FR-11, FR-15, AC-07 |
| T-2.4   | Integrate `ConfigManager` and `AssetManager` into the game initialization sequence in `GameEngine`. After loading, store config and asset objects in game state. | Design §4.1 | FR-12 |
| T-2.5   | Add a visual “Loading…” indicator during asset loading. If all assets fail, the game must still transition to `playing` with placeholders. | Design §12 | – |

### Phase 3: Core Gameplay
| Task ID | Description | Traced Design Module(s) | Traced Requirement(s) |
|---------|-------------|-------------------------|------------------------|
| T-3.1   | Implement `EntitySystem` base: define an entity factory for obstacles and collectibles (GoF Factory). Each entity has `x`, `y`, `width`, `height`, `sprite`, `collisionBox`. | Design §4.3, §18 | FR-04, FR-05 |
| T-3.2   | Implement character entity: read config for display size and collision box. State includes `x` (fixed horizontal position), `y`, `velocityY`, `isJumping`, `animationFrame`, `animationTimer`. | Design §4.3, §18 | FR-03, FR-12 |
| T-3.3   | Implement jump physics: gravity constant, jump velocity constant. On jump, set `velocityY` to negative jump velocity; apply gravity each frame until `y` returns to ground level, then clear `isJumping`. No double jump allowed. | Design §4.1, §18 | FR-03, FR-18, FR-19 |
| T-3.4   | Implement character animation: based on config `fps`, frame sizes, and frame count. The run animation cycles through frames while not jumping; during jump, use jump sprite sheet. Use GoF Strategy for animation state. | Design §4.3, §18 | FR-01, FR-11, FR-12 |
| T-3.5   | Implement scrolling background and floor: load a background image (or layer) and a repeating floor tile. Move the floor tile leftwards; when a tile goes fully off-screen, wrap it to the right. | Design §4.3, §4.5 | Feature #6, #7 |
| T-3.6   | Implement obstacle and collectible spawning: create a `SpawnController` (part of `GameEngine` or separate) that spawns entities at random intervals using fixed constants (e.g., every 2 seconds ± random). Use object pooling: reuse dead entities instead of creating/destroying. | Design §4.1, §4.3, §15 | FR-04, FR-05 |
| T-3.7   | Move obstacles and collectibles left each frame at constant speed. Remove them when they pass the left edge of the screen (or return to pool). | Design §4.1 | FR-04, FR-05 |
| T-3.8   | Implement AABB collision detection between character’s collision box and each obstacle/collectible’s box. On obstacle collision, set state to `gameOver`. On collectible collision, remove collectible and increment score by a fixed amount (different per type). | Design §4.3, §4.1 | FR-04, FR-05, FR-16 |
| T-3.9   | Implement score increment logic: define a mapping of collectible type to points (e.g., document=10, stamp=15, etc.) as constants in code; update current score in Score Manager. | Design §4.6 | FR-05, FR-16, FR-06 |
| T-3.10  | Draw all entities on canvas during render phase: background, floor, obstacles, collectibles, character (with current animation frame). Use config `displayWidth`/`displayHeight` for character rendering; for other entities, use their image dimensions. | Design §4.5 | FR-06 |
| T-3.11  | Display current score on screen (top-left corner) using Canvas text rendering. Update every frame. | Design §4.5, §7.1 | FR-06, UX-02 |

### Phase 4: UI & Controls
| Task ID | Description | Traced Design Module(s) | Traced Requirement(s) |
|---------|-------------|-------------------------|------------------------|
| T-4.1   | Implement `InputHandler` module: attach event listeners to the canvas for `keydown`, `mousedown`, `touchstart`. For Space and ArrowUp keys, and for mouse click/touch, set a `jumpRequested` flag. Call `preventDefault()` on those events to stop page scroll/zoom. | Design §4.4, §12, §14 | FR-18, FR-19, FR-20 |
| T-4.2   | In `GameEngine`, consume the `jumpRequested` flag at the start of every update. If flag is true and character is not jumping, start jump and clear flag. Ignore repeated flags. | Design §4.1, GoF Observer | FR-03 |
| T-4.3   | Implement responsive canvas scaling in `Renderer`: on window `resize`, calculate scale factor to fit viewport while preserving aspect ratio (16:9). Use `ctx.setTransform()` with scaling and translation so all internal game coordinates remain constant. | Design §4.5, §15 | UX-07, AC-09 |
| T-4.4   | Implement game-over overlay rendering: when state is `gameOver`, draw a semi-transparent dark rectangle over the full canvas, display “Game Over” text, final score, and a “Restart” button (a rectangle with text). The button must be clickable/tappable (detect clicks/touches on that area). While game over, pause entity updates but keep rendering. | Design §7.2 | FR-07, UX-03, UX-04 |
| T-4.5   | In `InputHandler`, when game over, listen for clicks/taps on the Restart button area. When detected, call `engine.restart()`. All other inputs are ignored during game over. | Design §4.1, §4.4 | FR-21, AC-10 |
| T-4.6   | Placeholder rendering: in `Renderer`, if an entity’s sprite is flagged as placeholder, draw the placeholder canvas (generated in T-2.3) instead of the image. | Design §4.5 | FR-11, FR-15, AC-07 |

### Phase 5: Persistence, Polish & Documentation
| Task ID | Description | Traced Design Module(s) | Traced Requirement(s) |
|---------|-------------|-------------------------|------------------------|
| T-5.1   | Implement `ScoreManager` module: define `loadBestScore()` (read from LocalStorage key `"runnerBestScore"`, parse integer, default 0 if missing/corrupt) and `saveBestScore(score)` (write if current > stored). Handle exceptions silently. | Design §4.6, §5, §12 | FR-08, BR-03, AC-05 |
| T-5.2   | On game start, call `loadBestScore()`. On game over, call `saveBestScore()` with the final score before displaying the overlay. | Design §4.1 | FR-08 |
| T-5.3   | Implement `restart()` method in `GameEngine`: reset character position, velocity, animation state; clear active obstacles/collectibles (return to pool); reset score to 0; set state to `playing`. Do not reload assets or config, preserve high score. | Design §4.1 | FR-21, FR-22, AC-10 |
| T-5.4   | Add validation for missing `config.json`: if fetch fails or JSON invalid, display error message in DOM (e.g., “Error: Cannot load config.json. Ensure the file exists and is valid JSON.”) and halt loop. | Design §11, §12 | AC-08 |
| T-5.5   | Test and handle edge cases: rapid jump attempts after landing (no double jump), LocalStorage unavailable (silent fail), non‑integer values in storage reset to 0, viewport resize during jump, and browser back/forward. | Design §11, §12 | NFR-03, NFR-06 |
| T-5.6   | Write `README.md` with sections: project overview, quick start (how to swap sprites and config), folder structure, config.json keys explained, how to change background/theme, scoring details, customisation notes, and license. | Design §16, NFR-05 | AC-11 |
| T-5.7   | Final code cleanup: ensure single responsibility in functions, remove dead code, add JSDoc comments where helpful, verify all console messages are appropriate. | Design §1 (Clean Code) | NFR-01 |

## 4. File-Level Change Plan
All changes occur within the project root and `assets/` directory. The following files will be created or modified:

| File | Action | Contents |
|------|--------|----------|
| `index.html` | Create | Minimal HTML with canvas and script tag; CSS for layout. |
| `game.js` | Create | Entire game code, organised in modules (IIFEs or classes) loaded in order: ConfigManager, AssetManager, ScoreManager, InputHandler, EntitySystem, Renderer, GameEngine. |
| `assets/character/config.json` | Create | Default config for the sample character. |
| `assets/character/run.png` | Provide | Sample run sprite sheet. |
| `assets/character/jump.png` | Provide | Sample jump sprite sheet. |
| `assets/backgrounds/corridor.jpg` | Provide | Background image. |
| `assets/backgrounds/floor.png` | Provide | Repeating floor tile. |
| `assets/obstacles/*.png` | Provide | At least one obstacle sprite per type. |
| `assets/collectibles/*.png` | Provide | At least one collectible sprite per type. |
| `README.md` | Create | Documentation as per T-5.6. |

No other files are created. No build tools, configuration files (beyond the game configs), or external libraries are introduced. The `assets/` folder must contain all the necessary default assets; placeholder implementations will ensure the game runs even if some are missing.

## 5. Database Migration Tasks
**Not applicable.** The application uses only LocalStorage; no database schema or migration is required. LocalStorage key `"runnerBestScore"` is used as a simple string; there are no versioned migrations.

## 6. Backend Implementation Tasks
**Not applicable.** The project is entirely frontend; there is no backend server or logic.

## 7. Frontend Implementation Tasks
All tasks listed in the Task Breakdown are frontend tasks; they are not further separated. The `index.html` and `game.js` constitute the entire frontend implementation.

## 8. Integration Tasks
Since all modules reside in a single file and are loaded sequentially, integration is seamless. However, explicit integration tasks are needed:

| Task ID | Description |
|---------|-------------|
| T-8.1   | Wire `ConfigManager` and `AssetManager` outputs into the game state object during initialisation. Confirm that the game loop starts only after both resolve. |
| T-8.2   | Connect `InputHandler` to the canvas element and to the game engine’s jump flag. Verify that multiple input types do not cause double jumps. |
| T-8.3   | Verify that the `GameEngine` correctly passes the config and assets to `EntitySystem` and `Renderer`. |
| T-8.4   | Ensure that game over state correctly pauses updates, triggers `saveBestScore()`, and displays overlay; restart resets state and resumes updates. |
| T-8.5   | Test placeholder rendering end-to-end: delete `run.png` and confirm that the character is drawn as placeholder, game continues, and console warning appears. |

## 9. Validation Implementation Tasks
These tasks implement the validation logic specified in the System Design §11.

| Task ID | Description |
|---------|-------------|
| T-9.1   | In `ConfigManager`, after parsing JSON, check each required field exists and is of correct type (integer for dimensions/FPS, object for collisionBox with integer x,y,width,height). Throw an error with a clear message. Display error in DOM. |
| T-9.2   | In `ScoreManager`, when reading LocalStorage, use `parseInt()` and check for `isNaN`; if invalid, return 0. |
| T-9.3   | In `AssetManager`, attach `onerror` to each `Image` and set a `missing` flag; use that flag in the renderer to draw placeholder. |
| T-9.4   | In `GameEngine`, during jump, only allow jump if character is grounded (`isJumping === false`). |
| T-9.5   | (Optional) Validate that asset images have loaded with expected dimensions if needed, but not required per spec. |

## 10. Error Handling Tasks
Based on System Design §12, implement the following:

| Task ID | Description |
|---------|-------------|
| T-10.1  | Fatal error on invalid/missing `config.json`: stop game loop and display error message on page. |
| T-10.2  | Non-fatal error on missing sprite: switch to placeholder, log console warning, continue. |
| T-10.3  | LocalStorage read/write errors: wrap in try-catch, log warning, default to 0 or no-op. |
| T-10.4  | Unsupported browser detection: before starting game, check for `CanvasRenderingContext2D` existence; if missing, show static fallback message. |
| T-10.5  | General exception handling in the game loop (catch block around update/render) to prevent crash; log errors to console. |

## 11. Security Implementation Tasks
Though the scope is minimal, the following tasks address security concerns (Design §14):

| Task ID | Description |
|---------|-------------|
| T-11.1  | In input handlers, call `event.preventDefault()` for Space, ArrowUp, and touch/mouse events on canvas to stop default browser actions. |
| T-11.2  | Ensure `config.json` is parsed with `JSON.parse` only; no `eval`. |
| T-11.3  | Validate LocalStorage value is a number before using; prevent any script injection (though plain text only). |
| T-11.4  | No external resource loading; verify all paths are local and relative. |

## 12. Logging and Monitoring Tasks
Per Design §13:

| Task ID | Description |
|---------|-------------|
| T-12.1  | Use `console.warn` for missing assets, `console.error` for config validation failures, `console.log` optionally for loading progress (only during development, maybe conditionally compiled out). |
| T-12.2  | Ensure placeholders are visually distinctive to serve as visual logs for developers. |
| T-12.3  | No remote telemetry; no code for analytics. |

## 13. Documentation Tasks
| Task ID | Description |
|---------|-------------|
| T-13.1  | Write `README.md` covering all points in NFR-05: quick start (3 files to replace), config.json explanation, folder structure, how to change theme, license, and tips. |
| T-13.2  | Add inline code comments in `game.js` for module boundaries, function purposes, and important constants. |
| T-13.3  | Include a brief comment at the top of `game.js` explaining the overall architecture and entry point. |

## 14. Developer Notes
- The entire codebase is in `game.js`. Use immediately invoked function expressions (IIFEs) to encapsulate each module and avoid global scope pollution, or use classes if ES6 class syntax is preferred, but keep module separation clear with comments like `// === Asset Manager ===`.
- All configurable constants (gravity, jump velocity, spawn intervals, score values, LocalStorage key) should be gathered at the top of the file inside a `CONSTANTS` object for easy tuning.
- Object pooling: maintain arrays for obstacle and collectible pools; when an entity moves off-screen, reset and push to pool; when spawning, retrieve from pool or create new if pool empty. This avoids garbage collection spikes.
- The internal logical resolution is 960×540 (16:9). All game entity coordinates and sizes are defined in this space. The renderer transforms the canvas to fit the actual viewport. This allows assets designed for 960×540 to be used directly.
- Placeholder sprites are offscreen canvases; they should be cached and reused to avoid creating new canvases each frame.
- Testing: Manually test on latest Chrome, Firefox, Safari, Edge; on iOS Safari and Android Chrome. Use browser dev tools to simulate touch and different viewport sizes.
- No minification or build step is required; the project must be runnable by simply opening `index.html`.

## 15. Definition of Done
A task is considered done when:
- Its code is implemented, reviewed against the design, and committed.
- It does not introduce regressions in previously completed phases.
- It meets the relevant acceptance criteria from the Requirements Document (e.g., AC-01 through AC-12).
- It passes manual testing on target browsers (Chrome, Firefox, Safari, Edge) and mobile (iOS Safari, Android Chrome) for UI/input tasks.
- Placeholder and error scenarios are verified (missing assets, invalid config, etc.).
- All relevant requirement IDs are traced and validated.

For the entire project, Definition of Done includes:
- All tasks in all phases completed.
- The final game runs without errors in the console (except intentional warnings for missing assets).
- The default theme (government building) is presentable and functional.
- The sprite-swappable mechanism is validated by substituting different character assets and config.
- The README contains accurate and complete instructions.
- The project size is under 10 MB total, with assets under 5 MB.

## 16. Stage Gate Checklist
- [x] Development phases are clear
- [x] Tasks are traceable to design
- [x] File-level changes are identified
- [x] Database changes are planned (N/A)
- [x] Backend and frontend tasks are separated (all frontend)
- [x] Definition of Done is clear

## Clean Code Execution Standard
Every task will be implemented with:
- Clear naming: functions and variables use descriptive names.
- Small functions: each function does one thing; split larger functions.
- Single responsibility principle: each module has a single clear purpose.
- No duplicated business logic or logic inside UI components (e.g., score calculation not in renderer, jump physics not in input handler).
- Repositories for data access: ScoreManager acts as the repository for LocalStorage.
- Services for business logic: GameEngine orchestrates gameplay rules.
- Validators for validation: ConfigManager validates config; ScoreManager validates stored score.
- Tests for critical rules: While automated testing is not mandated, critical logic (collision, jump physics) may be manually verified; no formal test suite required for MVP, but code structure should allow easy unit testing in future.

## Handoff to QA Tester
Use this Implementation Plan, System Design Document, System Analysis Document, and Requirements Document as the source for Testing Planning.