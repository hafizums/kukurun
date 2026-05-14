# Requirements Document

## 1. Project Overview
The project is to create a reusable, sprite-swappable endless runner game template built with plain JavaScript and HTML5 Canvas. The default theme is a government-building runner featuring a sample character (Kukuro), but the game logic is decoupled from any specific character or theme. By replacing only the sprite sheets (`run.png`, `jump.png`) and adjusting a single `config.json` file, developers can quickly reskin the entire game. The template includes essential gameplay (obstacles, collectibles, scoring, LocalStorage high score), responsive controls (keyboard, mouse, touch), and clear documentation to guide customization. The entire application is frontend-only, runs locally in a browser with no backend or dependencies, and targets beginners and indie developers who need a fast starting point for an endless runner.

## 2. Problem Statement
Creating a polished, generic endless runner requires repeated boilerplate work (game loop, asset loading, input handling, canvas scaling). Existing solutions are often tightly coupled to a single character or theme, require backend services, or use complex frameworks that hinder quick asset swaps. Hobbyists, students, and content creators need a battery‑included, easy‑to‑customize template where only asset files and one config must be changed to produce a completely new runner. This project fills that gap by providing a plain‑JS canvas template that enforces a strict separation between game logic and visual content, with built‑in high‑score persistence and extensive documentation.

## 3. Target Users
- Indie game developers looking for a base to build upon
- Students learning game development or JavaScript
- Hobbyists who want to create a custom runner without deep coding
- Frontend developers prototyping gameplay features
- Content creators needing a themed runner for a project or event
- Small teams that require a lightweight, browser‑based game template

## 4. User Roles
| Role         | Description |
|--------------|-------------|
| Template User | The developer, designer, or hobbyist who customizes the template by replacing sprite assets and configuration, then deploys or shares the resulting game. |
| End Player    | A person who plays the customized runner in a browser on desktop or mobile. |

## 5. Core Features
1. **Endless Runner Gameplay** – character runs automatically to the right; the world scrolls left.
2. **Jump Input** – Space, ArrowUp, mouse click, and mobile tap make the character jump.
3. **Sprite Animation** – uses external sprite sheets for running and jumping; animation parameters (frame size, count, FPS) are read from `config.json`.
4. **Sprite‑Swappable System** – character visuals are replaced by swapping `run.png`, `jump.png`, and `config.json` in the character folder; no code changes required.
5. **Configurable Display & Collision** – `config.json` defines frame dimensions, animation FPS, display size, and collision box per sprite.
6. **Government Building Background** (default theme) – a scrolling urban/office corridor with floor, walls, and ceiling elements provides the backdrop.
7. **Scrolling Floor** – a repeating road or floor visual that moves to simulate forward motion.
8. **Obstacles** – a variety of thematic obstacles (traffic cones, security barriers, paper stacks, filing cabinets, roadblocks, system error signs) appear randomly and must be avoided by jumping.
9. **Collectibles** – documents, approval stamps, ID cards, and coins grant points when collected, encouraging risk‑taking.
10. **Score System** – points are accumulated by picking up collectibles; the current score is displayed during gameplay.
11. **LocalStorage High Score** – the best score is automatically saved and shown on the game over screen and persists across browser sessions.
12. **Game Over & Restart** – collision with an obstacle ends the run; a game over screen shows the final score and a restart button (or input) to begin a new game.
13. **Responsive Canvas** – the game canvas scales to fit different screen sizes while maintaining the correct aspect ratio; layout works on desktops and mobile devices.
14. **Placeholder Rendering** – when an expected asset file is missing, a clearly visible placeholder graphic (e.g., a colored rectangle with text) is drawn in its place, allowing development to continue.
15. **Documentation** – a `README` explains the folder structure, how to swap sprites, the format of `config.json`, and how to change the background theme.

## 6. Functional Requirements
### 6.1 Game Flow
- **FR‑01**: The game starts immediately when the HTML page loads; the character begins running automatically.
- **FR‑02**: The character moves to the right at a constant horizontal speed; the world (background, floor, obstacles, collectibles) scrolls left.
- **FR‑03**: The player can command a jump using any of the defined inputs (Space, ArrowUp, click, tap). During a jump the character rises and falls with a predefined arc; a second jump is not allowed until the character lands.
- **FR‑04**: Obstacles spawn at random intervals and move left across the screen. On collision with an obstacle, gameplay stops and the game over state is entered.
- **FR‑05**: Collectibles spawn periodically and also move left. When the character’s collision box overlaps a collectible, that collectible is removed and the player earns a predefined score amount.
- **FR‑06**: The current score is continuously updated and displayed on the screen.
- **FR‑07**: The game‑over screen displays the final score, the best score (from LocalStorage), and a clearly visible restart button (or input). Using the restart button resets the game without reloading the page.
- **FR‑08**: The best score is stored in `window.localStorage` under a fixed key (to be confirmed). On game start, this value is loaded. At game over, if the final score exceeds the stored best score, the stored value is updated.
- **FR‑09**: The canvas automatically adjusts its drawing area to fit the browser viewport while preserving the game’s intended aspect ratio; all coordinates are internally scaled accordingly.
- **FR‑10**: The game accepts input from keyboard, mouse, and touch events simultaneously without conflict.

### 6.2 Asset Handling & Customization
- **FR‑11**: The character’s run and jump sprite sheets are loaded from `assets/character/run.png` and `assets/character/jump.png`. If either file fails to load, a placeholder graphic is rendered instead, allowing the game to run.
- **FR‑12**: All animation and display parameters for the character are read from `assets/character/config.json`. The required fields are `frameWidth`, `frameHeight`, `frameCount`, `fps`, `displayWidth`, `displayHeight`, and `collisionBox` (with `x`, `y`, `width`, `height`). If the file is missing or malformed, the game must show a clear error message and stop loading.
- **FR‑13**: The game must not contain any hardcoded references to a specific character’s name, sprite dimensions, or theme colors. All such values must originate from configuration files or be abstract enough to work with any replacement assets.
- **FR‑14**: Background, floor, obstacle, and collectible assets are also loaded from configurable paths within the `assets/` folder (exact folder structure to be defined). The README will document how to replace these to switch themes.
- **FR‑15**: Placeholder rendering must be used for any missing background, obstacle, or collectible sprite, ensuring the game remains playable (visually distinguishable from intended assets).

### 6.3 Scoring Rules
- **FR‑16**: Each collectible type grants a different point value. The exact values must be configurable, ideally within a game‑settings config file or as part of the collectible definition.
- **FR‑17**: The score displayed during gameplay is an integer incremented in real time; no score multiplier or combo system is included in the MVP.

### 6.4 Responsive Controls
- **FR‑18**: On desktop, Space, ArrowUp, and mouse click (anywhere on the canvas) cause a jump.
- **FR‑19**: On mobile, tapping the canvas triggers a jump.
- **FR‑20**: The game must prevent default browser actions (scrolling, text selection) when these inputs are used within the canvas.

### 6.5 Restart & Reset
- **FR‑21**: The restart action clears all active obstacles, collectibles, and the current score; resets the character position; and begins a new run without reloading the page.
- **FR‑22**: The high score is not cleared by a restart.

## 7. Business Rules
- **BR‑01**: The game must be entirely self‑contained; no network requests, backend services, or remote assets are permitted.
- **BR‑02**: No user login or user account is required.
- **BR‑03**: The high score is stored locally and is tied to the specific browser and device; no cross‑device or cross‑browser synchronization is provided.
- **BR‑04**: The template may be redistributed, modified, and used for any purpose (license not defined here). This requirement is satisfied by clear open‑source licensing in the final repository.
- **BR‑05**: The game must not depend on any external libraries, frameworks, or build tools. It must run by simply opening an `index.html` file in a modern browser.

## 8. Data Requirements
- **Character Configuration (`config.json`)**:  
  - Fields:  
    - `frameWidth` (integer) – width of a single frame in the sprite sheet.  
    - `frameHeight` (integer) – height of a single frame.  
    - `frameCount` (integer) – number of frames in the animation.  
    - `fps` (integer) – frames per second of the animation.  
    - `displayWidth` (integer) – rendered width of the character on canvas.  
    - `displayHeight` (integer) – rendered height of the character.  
    - `collisionBox` (object) – defines the collision rectangle relative to the character’s top‑left corner (`x`, `y`, `width`, `height`).  

- **High Score Storage**:  
  - Key: to be finalized (e.g., `"endlessRunnerBestScore"`).  
  - Value: integer score.  
  - Read on startup, written on game‑over when a new best is achieved.

- **Asset File Paths**:  
  - Character sprites: `assets/character/run.png`, `assets/character/jump.png`  
  - Background layers, floor tiles, obstacle/collectible sprites: stored under `assets/` in clearly named subfolders (exact layout to be documented).

## 9. Permission Requirements
- **PR‑01**: The game requires no special browser permissions (notifications, microphone, etc.).
- **PR‑02**: The template user (developer) must have read/write permission to the local file system to replace assets and edit configurations.
- **PR‑03**: The end player only needs the ability to open an HTML file in a web browser.

## 10. Integration Requirements
- **IR‑01**: No integration with external services, databases, or APIs.
- **IR‑02**: The project will be distributed as a static set of files (HTML, JS, CSS, assets) with no build step.
- **IR‑03**: The HTML document must load the JavaScript via a `<script>` tag; no module bundlers or package managers are required.
- **IR‑04**: The canvas element is the only rendering surface; the game must not depend on WebGL or other advanced browser features beyond standard Canvas 2D API.

## 11. UI/UX Requirements
- **UX‑01**: The game must be immediately playable upon loading, with no menu or splash screen (unless added later by template user).
- **UX‑02**: The score must be displayed prominently in a corner of the screen during gameplay.
- **UX‑03**: The game‑over screen must overlay the running game; it must show "Game Over", final score, best score, and a "Restart" button (or clearly indicated clickable area). The game must pause all movement and input while the game‑over screen is displayed.
- **UX‑04**: All interactive elements (restart button, canvas for tap/click) must be large enough and spaced appropriately for mobile touch targets (minimum 48×48 dp).
- **UX‑05**: Placeholder graphics must be visually distinct (e.g., a solid magenta rectangle with white text “MISSING: filename.png”) to make it obvious to the developer that an asset is missing.
- **UX‑06**: The default visual theme (government building corridor) must be clean and non‑distracting, with clearly distinguishable obstacles and collectibles.
- **UX‑07**: The game must maintain a consistent 16:9 or similar aspect ratio; on viewport resize the canvas scales to fit either width or height without stretching or letterboxing distortion (maintaining internal pixel aspect).

## 12. Non-Functional Requirements
- **NFR‑01**: **Simplicity** – Code must be written in plain JavaScript (ES6+) with clear comments; folder structure must be flat and intuitive. No minification or obfuscation is required.
- **NFR‑02**: **Performance** – The game must run at a stable 60 FPS on a mid‑range desktop and at least 30 FPS on a typical mobile device (2019 or newer). Asset sizes (especially sprite sheets) should be optimized for quick loading.
- **NFR‑03**: **Cross‑Browser Compatibility** – The game must work in the latest two versions of Chrome, Firefox, Safari, and Edge (Chromium). Mobile Safari and Chrome on iOS/Android must be supported.
- **NFR‑04**: **Lightweight** – Total asset size for the default theme should not exceed 5 MB (excluding optional documentation).
- **NFR‑05**: **Developer Experience** – The README must contain step‑by‑step instructions for swapping sprites, changing theme, editing configuration, and testing locally. Folder paths and config keys must be clearly documented.
- **NFR‑06**: **Error Resilience** – Missing assets must not crash the game; placeholders are shown and a console warning is emitted.

## 13. Out of Scope
The following are explicitly excluded from the MVP:
- Sound effects or music
- Multiple characters or character selection at runtime
- Idle, death, or slide animations
- Power‑ups, shields, or special abilities
- Multiple levels or increasing difficulty curves
- Global leaderboards or any online feature
- Backend, user accounts, or data persistence beyond LocalStorage
- Level editor or customization UI (all done via file replacement)
- Touch joystick or swipe‑based controls beyond simple tap
- Internationalization (i18n) or accessibility beyond basic contrast
- Particle effects or complex animations
- Monetization, ads, or in‑app purchases
- Save/Load game state beyond best score

## 14. Assumptions
1. The template user has basic knowledge of HTML/JavaScript and can locate and modify files in a project folder.
2. The default character and background assets (sprite sheets and config) are provided and adhere to the documented dimensions.
3. All obstacle and collectible sprites are provided and are of uniform size within each category; their collision boxes have a 1:1 relationship with the visual sprite (unless a separate config is added in the future).
4. The canvas aspect ratio is fixed (e.g., 16:9) and the game world is designed for that ratio; when the viewport is a different aspect, the canvas scales to fit within the available space while preserving the aspect ratio, adding empty space (or a padded background) if necessary.
5. The high score key is `"runnerBestScore"` and is stored as a simple integer string; if multiple versions of the template are used on the same domain, the key will need to be changed to avoid conflicts (this is documented).
6. The default config.json fields are exactly as listed; the game will throw a descriptive error if any required field is missing.
7. The README will be the primary documentation; no separate editor or tooling is needed.
8. Placeholder rendering will be a colored rectangle with the file name; no fallback default sprites are bundled.

## 15. Acceptance Criteria
| ID   | Criteria |
|------|----------|
| AC‑01 | When the template is opened in a browser with the default assets, the character runs automatically, the background scrolls, and obstacles/collectibles appear after a short interval. |
| AC‑02 | Pressing Space, ArrowUp, clicking the canvas, or tapping on mobile causes the character to jump; the jump cannot be re‑triggered until landing. |
| AC‑03 | Colliding with any obstacle (using the configured collision box) immediately triggers a game‑over screen, shows the score, and updates the high score if beaten. |
| AC‑04 | Collecting a coin or document increases the displayed score by a visible amount (e.g., +10). |
| AC‑05 | Closing the browser tab and reopening the game restores the previous best score on the game‑over screen and during gameplay (if displayed). |
| AC‑06 | Replacing `run.png`, `jump.png`, and `config.json` with a completely different character (e.g., a robot) while keeping all filenames identical results in the new character being rendered and animated correctly without any code modifications. |
| AC‑07 | Deleting one of the required sprite sheets (`run.png` or `jump.png`) causes the game to display a visible placeholder (e.g., magenta box with "MISSING: run.png") in place of the missing sprite; the game continues to run with the placeholder. |
| AC‑08 | Removing or corrupting `config.json` stops the game from starting and shows a clear error message on the page (not a blank screen). |
| AC‑09 | On a mobile device (e.g., iPhone 12, Chrome), the canvas fills the screen width while maintaining the correct aspect ratio; tap to jump works without zooming or scrolling. |
| AC‑10 | Clicking the restart button on the game‑over screen resets the score, removes all obstacles/collectibles, and begins a new run without a page reload. |
| AC‑11 | The README includes a “Quick Start” section that lists the three files to replace (`run.png`, `jump.png`, `config.json`) and explains the structure of `config.json` with an example. |
| AC‑12 | The total uncompressed size of the project (excluding node_modules or any build artifacts) is less than 10 MB, and the default assets folder is under 5 MB. |

## 16. Open Questions
1. **High Score Key**: What exact key should be used for LocalStorage? Should it be hardcoded (`"runnerBestScore"`) or made configurable from a game settings file? (Current assumption: hardcoded constant documented in the template, with advice to change for multiple instances.)
2. **Obstacle/Collectible Spawn Logic**: Should spawn rates, speeds, and the variety of obstacles be configurable from a separate JSON file (e.g., `levelConfig.json`)? If not, what are the fixed default values? The MVP currently assumes fixed game‑engine global constants with documented commented code.
3. **Scoring Details**: What are the exact point values for each collectible (documents, stamps, ID cards, coins)? Should the mapping be stored in a config file, or is a simple fixed mapping acceptable? (For acceptance testing, we need defined defaults; the template must at least make these obvious constants in code.)
4. **Placeholder Rendering Standard**: Should the placeholder graphic always be a magenta rectangle with text, or is any clearly distinct placeholder acceptable? (The requirement "placeholder rendering when an asset is missing" must be clarified.)
5. **Game Start Behavior**: Should the game immediately begin upon page load, or is a brief “tap to start” / “press Space to start” screen desired? The requirement states "starts immediately" but many templates use a start prompt. Please confirm.
6. **Background and Theme Assets**: What are the exact file names and folder structure for the default background layers, floor tiles, and obstacle/collectible sprites? The MVP requires a concrete `assets/` layout for the README and code. (We assume a flat subfolder structure under `assets/backgrounds/`, `assets/obstacles/`, `assets/collectibles/` but need confirmation.)
7. **Max Height of Character Jump**: Is the jump arc fully defined by fixed game‑engine physics (gravity constant, jump velocity), or should the jump height be configurable per character? The spec mentions only sprite parameters in `config.json`; jumping physics may be considered a game‑design constant. Clarification needed if it must be customizable.
8. **Multiple Collision Boxes**: Does the character need only a single collision box for all states (run, jump) or should the config allow separate collision boxes for run and jump frames (e.g., a crouching jump)? The current `config.json` shows a single `collisionBox`; confirm that one static box is sufficient.

## 17. Stage Gate Checklist
- [x] Project goal is clear
- [x] User roles are identified
- [x] Core features are listed
- [x] Business rules are captured
- [x] Acceptance criteria are defined
- [x] Open questions are resolved or documented (documented with assumptions listed; outstanding questions logged for project sponsor/analyst review)

## Handoff to System Analyst
Use this Requirements Document as the source for System Analysis.