# System Analysis Document

## 1. Requirements Summary
The project is a frontend-only endless runner game template built with plain JavaScript and HTML5 Canvas. It separates game logic from visual assets, allowing developers to reskin the game by replacing sprite sheets (`run.png`, `jump.png`) and a `config.json` file. Core features include automatic scrolling gameplay, jump inputs (keyboard, mouse, touch), sprite animation driven by configuration, obstacles and collectibles with scoring, LocalStorage high score persistence, responsive canvas scaling, and placeholder rendering for missing assets. The system is self-contained, requires no backend or dependencies, and targets template users who customize assets and end players who interact with the runner. Key non-functional requirements emphasize simplicity, performance (60/30 FPS), cross-browser compatibility, and lightweight asset sizes (under 5 MB).

## 2. Current Problem Analysis
Creating endless runner games often involves repetitive boilerplate for game loops, input handling, and canvas management. Existing solutions are frequently tied to specific characters or themes, require backend services, or rely on heavy frameworks, making quick asset swaps difficult. This template fills the gap by providing a generic, battery-included foundation where only asset files and one configuration need to be changed to produce a new runner. The problem is addressed by enforcing a strict separation of logic and content, supporting local high score storage, and offering clear documentation.

## 3. Proposed System Behavior
The system loads an HTML page and immediately starts the game. A character runs automatically to the right, while the world (background, floor, obstacles, collectibles) scrolls left continuously. The player can trigger a single jump using Space, ArrowUp, mouse click, or mobile tap; a jump follows a fixed arc, and no double jump is allowed. Obstacles and collectibles spawn at fixed intervals, move left, and interact with the character via collision detection using a configurable box. Collecting items increments the score, while hitting an obstacle ends the game. A game-over screen overlays the canvas, displaying final score, best score from LocalStorage, and a restart button. The canvas scales responsively to the viewport while maintaining a fixed aspect ratio, and all inputs are processed simultaneously without conflict. Assets are loaded from configurable paths; missing sprites trigger placeholder graphics, and a malformed or missing `config.json` halts loading with an error. The system operates entirely offline, with no network requests.

## 4. User Roles and Responsibilities
- **Template User**: Responsible for replacing sprite sheets and adjusting `config.json` to customize the character; may also swap background, obstacle, and collectible assets. Ensures asset files are correctly named and placed, and validates that the game runs after changes. Relies on documentation for guidance.
- **End Player**: Interacts with the game by jumping to avoid obstacles and collect items. Expects immediate gameplay, clear score display, and simple restart mechanics. No technical knowledge required.

## 5. User Workflows
- **Template User Workflow**:
  1. Locate the default character assets (`run.png`, `jump.png`, `config.json`) in the project folder.
  2. Replace these files with new sprite sheets and adjust `config.json` fields (frame dimensions, FPS, collision box) to match the new character.
  3. Optionally, swap background and other thematic assets following documented folder paths.
  4. Open `index.html` in a browser to test the reskinned game.
  5. If assets are missing or misconfigured, observe placeholder graphics or error messages and correct the files.
- **End Player Workflow**:
  1. Open the provided HTML file in a modern web browser.
  2. The game starts automatically; the character runs and obstacles appear.
  3. Press Space, ArrowUp, click, or tap to jump over obstacles.
  4. Collect items to increase score; view score on screen.
  5. Upon collision, the game stops; review final score and high score on the game-over screen.
  6. Click the restart button to begin a new game without reloading the page.

## 6. Use Cases
- **UC-01: Start Game**
  - **Source**: FR-01, UX-01
  - **Description**: Upon page load, the game initializes and starts without user input. The character runs, and the world scrolls.
- **UC-02: Perform Jump**
  - **Source**: FR-03, FR-18, FR-19
  - **Description**: Player uses Space, ArrowUp, mouse click, or touch to make the character jump. Jump is unavailable until landing.
- **UC-03: Collect Item**
  - **Source**: FR-05, FR-16
  - **Description**: Character overlap with a collectible removes it and adds a predefined score value.
- **UC-04: Collide with Obstacle**
  - **Source**: FR-04, FR-07
  - **Description**: Character hitbox overlap with an obstacle triggers game-over state, stops scrolling, and opens game-over overlay.
- **UC-05: High Score Persistence**
  - **Source**: FR-08, AC-05
  - **Description**: On game over, final score is compared to stored best score; if higher, it updates LocalStorage. Best score is loaded on startup and displayed.
- **UC-06: Restart Game**
  - **Source**: FR-21, FR-22, AC-10
  - **Description**: Player clicks restart button; current score, obstacles, and collectibles are reset, and a new run begins without page reload. High score is preserved.
- **UC-07: Swap Character Sprites**
  - **Source**: AC-06
  - **Description**: Template user replaces `run.png`, `jump.png`, and `config.json`; game renders new character automatically with correct animation.
- **UC-08: Handle Missing Assets**
  - **Source**: FR-11, FR-15, AC-07, AC-08
  - **Description**: If sprite files are missing, placeholders are drawn. If `config.json` is missing or corrupt, game shows error and stops loading.
- **UC-09: Display Responsively**
  - **Source**: AC-09, UX-07
  - **Description**: Canvas scales to fit viewport while preserving aspect ratio; works on mobile and desktop without stretching.
- **UC-10: Load Config**
  - **Source**: FR-12
  - **Description**: Game parses `config.json` on startup; uses fields to set animation and collision parameters. Missing required fields cause an error.

## 7. Data Flow
- **Configuration Loading**: `config.json` is fetched and parsed at game initialization. Its values (frameWidth, frameHeight, etc.) are stored in game state and dictate character rendering and collision.
- **Asset Loading**: Sprite sheets (`run.png`, `jump.png`, background, obstacles, collectibles) are loaded as image objects. Successful load binds images to game entities; failure triggers placeholder graphics.
- **Game Loop**: Input events (keyboard, mouse, touch) update loop state, set a jump flag if conditions are met. On each frame, the character position adjusts (running or jumping arc), world scrolls, obstacles and items move left. Collision checks run between character hitbox and entity boxes.
- **Score Management**: Collectible overlap increments an internal score counter, which updates the on-screen display. On game over, the score is compared to a value from LocalStorage (key `"runnerBestScore"`); if higher, it overwrites the stored value.
- **Restart Flow**: Restart action resets game variables (position, spawn timers, score) without re-reading assets or config. High score remains in LocalStorage.
- **Responsive Rendering**: Canvas coordinate system is scaled internally based on viewport dimensions and target aspect ratio; all game calculations use logical coordinates.

## 8. Business Logic Analysis
- **BR-01**: The game must be entirely self-contained; it cannot make network requests or use remote assets. All file references are local, and logic is offline.
- **BR-02**: No user authentication or account management; the game treats all players identically.
- **BR-03**: High score storage is per-browser/device using LocalStorage. If multiple instances share the same key, conflicts may occur (mitigated by documentation).
- **BR-04**: The template is intended for open-source distribution; licensing must be clear in the repository but does not affect runtime logic.
- **BR-05**: No external libraries or build tools are allowed; only browser-native JavaScript and Canvas 2D API are used. This impacts asset loading and rendering methods.

## 9. Permission and Access Analysis
- **PR-01**: No browser permissions (notifications, location, etc.) are requested; the game runs without user prompts.
- **PR-02**: Template user needs file system write access to replace assets and edit configurations; read access is needed to open the HTML file.
- **PR-03**: End player requires only the ability to open a local HTML file in a browser; no special permissions beyond default browser capabilities.

## 10. Validation Rules
- **Config.json**:
  - File must exist and be valid JSON.
  - Required fields: `frameWidth`, `frameHeight`, `frameCount`, `fps`, `displayWidth`, `displayHeight`, `collisionBox`. All integer fields except `collisionBox` (object with `x`, `y`, `width`, `height` as integers).
  - If validation fails, game displays error and stops loading.
- **Asset Files**:
  - Sprite sheets at expected paths must load successfully; if not, placeholder graphics are rendered, and a console warning is emitted.
  - For background and other assets, missing files trigger placeholders but do not halt the game.
- **High Score Storage**:
  - Key `"runnerBestScore"` is used; value must parse as an integer. If corruption occurs, it resets to `0`.
- **User Input**:
  - All jump inputs must prevent default browser actions (scrolling, selection) to avoid interference.

## 11. Edge Cases
- **Rapid Jump Attempts**: If player presses jump immediately after landing, it registers only once per landing (no cooldown overlap).
- **World State During Jump**: Obstacles and collectibles continue scrolling while character is airborne; collision checks persist.
- **Score Extremes**: Score may grow large; system uses integers and may eventually tie display width limits (no specified cap, but browser number limits apply).
- **LocalStorage Unavailable**: In private browsing or quota-exceeded, write fails silently; game continues without high score persistence.
- **Viewport Resize**: Canvas re-scales dynamically; obstacles spawned at edges may temporarily occupy off-screen positions without breaking.
- **Simultaneous Inputs**: Multiple input methods (e.g., keyboard and touch at same time) do not cause double jumps; input is treated as single trigger.
- **Sprite Sheet Size Mismatch**: If `config.json` frameCount exceeds sprites in sheet, animation may show blank frames; system should handle by clamping or padding.
- **Spawn Overlaps**: Random obstacle and collectible spawns may overlap; system must position them to avoid immediate unavoidable collisions.
- **Restart During Active Frame**: Restart clears all state immediately; no lingering animation or collision checks persist.

## 12. Failure Scenarios
- **Corrupted Config.json**: Game stops loading, shows error message (e.g., "Invalid config: missing frameWidth"). Cannot proceed.
- **Missing Sprite Files**: Game runs with placeholder graphics (magenta rectangles with filename) for character, obstacles, etc.; console logs warning.
- **All Assets Missing**: Game becomes a skeleton of placeholders but remains playable; core loop continues.
- **LocalStorage Access Denied**: High score not saved or loaded; game plays normally but score persistence fails.
- **Unsupported Browser**: If Canvas 2D API is absent, game may not render; system should display a static error message ("Browser not supported").
- **Asset Loading Delay**: If images load slowly, frames may flash empty; a pre-load state could mitigate, but if not, placeholder logic handles it.

## 13. Constraints
- **Technical Environment**: Plain ES6+ JavaScript, no frameworks or libraries. Canvas 2D rendering only, no WebGL.
- **Performance**: Must achieve 60 FPS on desktop, 30 FPS on mobile; optimizations may be needed for asset sizes and loop efficiency.
- **Asset Size**: Total default assets under 5 MB; impacts sprite sheet dimensions and quantity.
- **Aspect Ratio**: Fixed (e.g., 16:9); scaling preserves internal logic coordinates with letterboxing if needed.
- **Offline Operation**: No network access; all assets and logic are local.
- **Distribution**: Single set of files with no build step; opening `index.html` must suffice.

## 14. Dependencies
- **Browser**: Requires Canvas 2D API, LocalStorage, and modern JavaScript (ES6+) support. Tested on Chrome, Firefox, Safari, Edge.
- **File System**: Template user must have access to modify and serve files locally.
- **No External Libraries**: All functionality is self-contained within the template's JS.

## 15. Risks
- **Browser Compatibility**: Variations in Canvas performance or LocalStorage implementation across browsers may affect gameplay or data persistence.
- **Asset Misconfiguration**: Template user errors in config or file naming can cause crashes or unintended placeholders; robust validation reduces severity.
- **Performance on Low-End Devices**: Older mobiles may fail to meet 30 FPS, leading to choppy gameplay.
- **High Score Conflicts**: Hardcoded key may clash if template is used multiple times on same domain; documented mitigation assumes user action.
- **Input Handling**: Preventing defaults on mobile may fail on some browsers, causing page zoom or scroll.
- **Scaling Distortion**: Dynamic resize might cause temporary layout shifts if not handled smoothly.

## 16. Analysis Gaps
- **High Score Storage Key**: Not finalized; currently assumed as `"runnerBestScore"` but open for configuration (Open Question #1).
- **Obstacle/Collectible Spawn Logic**: Spawn rates, speeds, and variety not externally configurable; fixed constants in code assumed (Open Question #2).
- **Collectible Point Values**: Exact values undefined; need defaults for acceptance testing (Open Question #3).
- **Placeholder Standard**: Ambiguity in placeholder design; whether strict magenta/white text or any distinctive rendering is acceptable (Open Question #4).
- **Game Start Behavior**: Specification says "starts immediately," but user expectation for a prompt is common; clarity needed (Open Question #5).
- **Asset Folder Structure**: Layout not confirmed; impacts code paths and documentation (Open Question #6).
- **Jump Physics Configurability**: Currently fixed; if customizable, it must be added to config (Open Question #7).
- **Collision Box Variability**: Single static box assumed; if per-state boxes are needed, config must expand (Open Question #8).

## 17. Stage Gate Checklist
- [x] Main workflows are clear
- [x] Use cases are documented
- [x] Data flow is understood
- [x] Business rules are analyzed
- [x] Edge cases are listed
- [x] Failure scenarios are listed
- [x] Analysis Gaps are documented

## Handoff to System Designer
Use this System Analysis Document and the approved Requirements Document as the source for System Design.