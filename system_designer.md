# System Design Document

## 1. Design Input Summary
The System Design is based on the approved **Requirements Document** and **System Analysis Document**. The core objective is to transform these into a technical blueprint for a frontend-only, sprite-swappable endless runner game template using vanilla JavaScript and HTML5 Canvas. Design decisions are explicitly traced to requirement IDs (e.g., FR-01) and analysis items to ensure coverage and compliance.

Key inputs:
- **Separation of logic and visuals** (FR-11–FR-15): Asset replacement is the primary customization mechanism; configuration drives all character behaviour.
- **Self-contained, offline operation** (BR-01, BR-05, IR-01–IR-04): No external dependencies, network access, or build tools.
- **Responsive, multi-input gameplay** (FR-03, FR-18–FR-20, UX-07): Keyboard, mouse, and touch support with canvas scaling.
- **Persistent high score** (FR-08, BR-03): LocalStorage with fallback handling.
- **Placeholder rendering** (FR-11, FR-15, AC-07): Missing assets must not break the game.
- **Performance and size targets** (NFR-02, NFR-04): 60 FPS desktop / 30 FPS mobile, <5 MB default assets.

## 2. Architecture Overview
The game follows a **modular monolithic** architecture, appropriate for a single HTML file application. All code resides in a single JavaScript file loaded via a `<script>` tag in `index.html` (IR-03). The system is split into logical modules with clear responsibilities.

### High-Level Architecture
- **Game Engine Core**: Manages the game loop (requestAnimationFrame), state transitions (running, game-over), and global timing.
- **Asset Manager**: Handles preloading of images and configuration files, reports errors, and provides fallback placeholders.
- **Entity System**: Represents game objects (character, obstacles, collectibles, background layers) and their behaviours (movement, animation, collision).
- **Input Handler**: Listens to keyboard, mouse, and touch events, normalises them into a single “jump” command, and prevents default browser actions.
- **Renderer**: Draws all entities onto the canvas, scales the viewport while preserving aspect ratio, and handles placeholder rendering.
- **Score & Storage Manager**: Manages current score, high score persistence via LocalStorage, and validates stored data.
- **Configuration Manager**: Parses `config.json` and any future game-settings files, validates required fields, and exposes values to other modules.
- **Documentation**: A separate `README.md` (not part of the runtime) provides customisation guidance.

The architecture ensures that **business rules never leak into rendering or input code**. For example, jump physics and collision rules are handled by the game engine, not by the renderer or input handler.

**Diagram (Conceptual)**  
```
[Input Handler] ---> [Game Engine Core] ---> [Entity System]
                         |                         |
               [Score & Storage]            [Asset Manager]
                         |                         |
                      [Renderer]          [Configuration Manager]
                         |
                    (Canvas)
```

## 3. Technology Stack
- **Language**: ES6+ JavaScript (no transpilation)
- **Rendering**: HTML5 Canvas 2D API (IR-04)
- **Storage**: `window.localStorage`
- **Markup**: `index.html` with a single `<canvas>` element
- **Styling**: Minimal inline or embedded CSS for canvas centering and full-viewport scaling
- **Asset Formats**: PNG for sprites, JSON for configuration
- **No build tools, frameworks, or external libraries** (BR-05)

## 4. Module Breakdown
Each module is a loosely coupled JavaScript object or set of functions, with dependencies injected (e.g., canvas context, configuration object) for testability and clarity.

### 4.1 Game Engine Core (`gameEngine.js`)
**Responsibilities**:  
- Implement the main game loop using `requestAnimationFrame`.  
- Manage game state (possible states: `loading`, `playing`, `gameOver`).  
- Integrate updates from Input Handler, Entity System, and Renderer.  
- Control spawn logic for obstacles and collectibles (FR-04, FR-05, analysis gap #2).  
- Enforce game rules: no double jump (FR-03), collision triggers game-over (FR-04), restart resets all runtime state (FR-21).

**Key Functions**:
- `init(config, assets)`: Initialises entities, binds inputs, starts loop.
- `update(deltaTime)`: Advances world, moves entities, checks collisions.
- `render()`: Delegates to Renderer module.
- `restart()`: Resets score, clears entities, changes state to `playing`.

### 4.2 Asset Manager (`assetManager.js`)
**Responsibilities**:  
- Load images from local paths (`assets/character/run.png`, etc.) (FR-11, FR-14).  
- Fetch and parse `config.json` (FR-12).  
- Report loading progress and errors.  
- Provide placeholder generation when assets are missing (FR-15).

**Key Functions**:
- `loadAssets(paths)`: Returns a promise that resolves when all assets are loaded or placeholder flags are set.
- `getPlaceholderSprite(width, height, label)`: Creates an offscreen canvas with magenta rectangle and white text (AC-07, AC-08 style).

### 4.3 Entity System (`entitySystem.js`)
**Responsibilities**:  
- Define entity types: `Character`, `Obstacle`, `Collectible`, `BackgroundLayer`, `Floor`.  
- Handle per-frame update logic (movement, animation frame progression).  
- Provide collision detection (AABB between character and obstacles/collectibles) (FR-04, FR-05).  
- Apply configuration values for animation and display (frameWidth, displayWidth, etc.) (FR-12).

**Character Entity**:
- Holds state: `x`, `y`, `velocityY`, `isJumping`, current animation frame.
- Reads animation parameters from config (frameWidth, frameCount, fps) (FR-12).
- Collision box defined in config.json (single static box as per assumption) (Open Question #8).
- Jump arc defined by fixed gravity and jump velocity constants (not configurable in MVP) (Open Question #7).

**Obstacle / Collectible Entities**:
- Each has a type, sprite, position, and collision box.
- Move left at a constant speed.
- Collectible removal on contact and score increment (FR-05, FR-16).

### 4.4 Input Handler (`inputHandler.js`)
**Responsibilities**:  
- Listen to `keydown`, `mousedown`, `touchstart` on the canvas (FR-18, FR-19).  
- Prevent default actions for game-relevant keys (Space, ArrowUp) and mouse/touch events inside canvas (FR-20).  
- Translate multiple events into a simple `jumpRequested` flag for the character.

**Implementation**:  
- Single event listener functions bound to the canvas element.  
- A method `isJumpPressed()` returns true once per jump cycle; the flag is cleared after being consumed by the game engine.

### 4.5 Renderer (`renderer.js`)
**Responsibilities**:  
- Clear and redraw the canvas each frame.  
- Draw background layers, floor, obstacles, collectibles, character, and UI overlay (score, game-over screen).  
- Apply canvas scaling to fit viewport while maintaining aspect ratio (UX-07, AC-09).  
- Render placeholders for missing sprites (FR-11, FR-15).  
- Draw score display and game-over screen (FR-06, FR-07).

**Key Functions**:
- `drawEntity(entity, sprite, config)`: Draws image or placeholder.
- `drawScore(score)`: Renders text in top corner.
- `drawGameOver(score, bestScore)`: Overlays semi-transparent panel with restart button detection.
- `applyViewportTransform()`: Calculates scaling and translation to center canvas.

### 4.6 Score & Storage Manager (`scoreManager.js`)
**Responsibilities**:  
- Maintain current score.  
- Load best score from LocalStorage on startup (FR-08, AC-05).  
- Save new best score when current > stored.  
- Handle storage unavailability (Edge case: LocalStorage unavailable → silences error, score not saved).  

**Key Functions**:
- `loadBestScore()`: Retrieves `runnerBestScore` (from configurable constant) (Open Question #1 resolved: hardcoded constant).  
- `saveBestScore(score)`.

### 4.7 Configuration Manager (`configManager.js`)
**Responsibilities**:  
- Fetch and parse `config.json`.  
- Validate required fields and types (FR-12, AC-08).  
- Provide defaults or throw clear errors.  
- May be extended in the future to read additional config files (e.g., level config) (Open Question #2, #3).  

**Validation Rules**:  
- Required fields: `frameWidth` (int), `frameHeight` (int), `frameCount` (int), `fps` (int), `displayWidth` (int), `displayHeight` (int), `collisionBox` (object with `x`, `y`, `width`, `height` ints).  
- If invalid, stop loading and show error message on page (not just console) (AC-08).

## 5. Database Design
There is no database in this project (BR-01, BR-02). The only data storage is the browser’s LocalStorage, used as a simple key-value store. The design treats it like a database table for documentation:

- **Table**: `localStorage`  
- **Key**: `"runnerBestScore"` (hardcoded, but modifiable by developer in one place in code)  
- **Value**: String representing a non-negative integer.  
- **Schema**: No formal schema; value must parse as a valid integer. If parsing fails at load time, it is reset to `0`.  
- **Access**: Read on game start, write on new best score. Write attempts catch `QuotaExceededError` or security errors and fail silently (game continues).

## 6. API Design
This is a pure client-side application; there are no server-side APIs. However, “API” can be interpreted as the internal interfaces between modules. These module APIs are defined by method signatures documented in the source code and the design.

- **Input** – The game exposes no external API for integration.
- **Output** – Only the visual display on the canvas.

Since the spec requires “API Design (Method, Path, Request, Response, Validation, Errors)”, we treat this section as **internal function contracts** that would form the basis of the code’s public methods. We will document the key interfaces.

### 6.1 Asset Manager API
| Method | Path (module) | Input | Output | Errors |
|--------|--------------|-------|--------|--------|
| `loadAssets(imagePaths, configPath)` | `assetManager` | `imagePaths`: map of name→path, `configPath`: string | Promise returning `{images, config}` | Rejects with descriptive error if config invalid; on image failure, resolves with placeholder flag. |
| `getPlaceholder(width, height, label)` | `assetManager` | dimensions, label | offscreen canvas | None |

### 6.2 Game Engine API (external to other modules)
| Method | Input | Output | Side Effects |
|--------|-------|--------|--------------|
| `start()` | None | None | Begins game loop, transitions to `playing` state. |
| `restart()` | None | None | Resets runtime state, keeps high score (FR-21, FR-22). |
| `triggerJump()` | None | None | Sets jump flag if not already jumping. |

### 6.3 Configuration Manager Validation
- **Input**: JSON string from `config.json` file.
- **Processing**: Parse JSON, check existence and type of each required field.
- **Success**: Returns configuration object.
- **Error**: Throws an error with message like `"Invalid config: missing frameWidth"`. The game stops loading and displays this error on the page.

The design intentionally avoids building any HTTP API or remote interface, aligning with BR-01.

## 7. UI Screen Design
The game has two main screen states, both rendered on the single canvas. The actual HTML page contains only the canvas, centered and sized to fill the viewport.

### 7.1 Playing Screen
- **Purpose**: Core gameplay (UC-01, UC-02).
- **Components**:
  - Scrolling background layers (floor, corridor walls, ceiling) (FR-06, feature #6).
  - Character sprite (animated run or jump frames).
  - Obstacles and collectibles sprites moving left.
  - Score display in top corner (UX-02).
- **Actions**: Jump input, collecting items, collision detection.
- **States**:
  - Normal running: Automatic rightward scrolling, no user input needed.
  - Jumping: Character rises and falls with gravity.
  - Pause (not in MVP, but engine can support if later added).
- **Responsive**: Canvas scales, all coordinates relative to logical design resolution (e.g., 960x540 for 16:9) (UX-07).

### 7.2 Game Over Screen
- **Purpose**: Display results after collision (FR-07).
- **Components**:
  - Semi-transparent dark overlay covering the whole canvas.
  - “Game Over” text (large).
  - Final score text (FR-07).
  - Best score text.
  - Restart button: a clearly visible rectangle or text “Restart” that reacts to click/tap (UX-04, AC-10).
- **Actions**: Click/tap on restart area triggers `engine.restart()`.
- **States**: The game loop continues running but all entity updates are paused; rendering still occurs (to allow fade-in, etc.).
- **Input locking**: All jump inputs are ignored in this state.

## 8. State Management Design
The entire game state is kept in a single, mutable `gameState` object managed by the Game Engine. This avoids complex state managers and fits the simple scope.

**Core State Object**:
```js
gameState = {
  status: 'loading' | 'playing' | 'gameOver',
  character: { x, y, velocityY, currentFrame, animationTimer, isJumping },
  obstacles: [ array of obstacle entities ],
  collectibles: [ array of collectible entities ],
  entities: [ all active entities for unified update/render ],
  score: integer,
  bestScore: integer,
  spawnTimer: float,  // for obstacle/collectible spawning
  config: { ... },    // validated character config
  assets: { ... },    // loaded images or placeholder flags
}
```

- **Initialisation**: On page load, the engine calls Asset Manager. After assets are ready (or placeholders set), state transitions to `playing` and the loop starts.
- **Updates**: Each frame, the engine updates all entities, applies physics, checks collisions, and updates score.
- **Game Over Transition**: When a collision is detected, `status` becomes `gameOver`. The best score is compared and possibly saved (FR-08). A restart flag is set to false until the restart button is clicked.
- **Restart**: The engine resets all runtime fields (`score`, entities, character position, etc.) but preserves `bestScore` and does not reload `assets` or `config` (FR-21, FR-22).

No global variables are polluting the window scope; all state is encapsulated within the engine closure.

## 9. Authentication Design
Not applicable. The game does not implement user authentication or accounts (BR-02, PR-01). There is no login screen, no user data, and no server-side session.

## 10. Authorization Design
Not applicable. No role-based access controls exist. The only “roles” are the template user and end player, who interact with the system differently (file editing vs. playing). The distinction is purely conceptual and does not require runtime enforcement.

## 11. Validation Design
Validation occurs at multiple layers:

| Context | What is Validated | How | Failure Handling |
|---------|-------------------|-----|------------------|
| **Config loading** | `config.json` existence, JSON syntax, required fields, types, and ranges (e.g., positive integers) (FR-12). | In `configManager`, after fetch. | Stop game loading, display error message on the page (AC-08). |
| **Asset loading** | Image file existence (implicit from network error). | In `assetManager`: onerror event for Image objects. | Log warning to console, flag entity to use placeholder (FR-11, FR-15). Game continues. |
| **High score loading** | Value from LocalStorage must parse to integer. | `parseInt` with fallback to 0. | Silently reset to 0. |
| **User input** | N/A, all inputs are simple triggers. | N/A. | N/A. |
| **Game logic** | Score never negative, jump only when grounded, etc. | Internal assertions in game engine. | Enforced by the engine’s state transitions; no user-facing error. |

## 12. Error Handling Design
Errors are categorised as **fatal** (block game start) or **non-fatal** (game continues with degraded functionality).

| Error Scenario | Category | Handling Strategy |
|----------------|----------|-------------------|
| `config.json` not found or invalid JSON | Fatal | Display error in DOM, stop loading. |
| Required field missing in config | Fatal | As above. |
| Image sprite fails to load (e.g., `run.png` missing) | Non-fatal | Render placeholder sprite (magenta rectangle with filename) (FR-11, AC-07). Emit console warning. |
| All assets missing | Non-fatal | Game becomes entirely placeholder-based but stays playable (Analysis, Edge case). |
| LocalStorage read/write fails (private browsing, quota exceeded) | Non-fatal | Read: default to 0. Write: catch exception, log warning, continue without persistence. |
| Unsupported browser (no Canvas) | Fatal (detected early) | Show static text message in `index.html` before any JS runs. |
| Viewport resize error (rare) | Non-fatal | Engine recalculates scaling on next frame; if resize causes division by zero, fallback to default size. |

All errors are communicated to the console using `console.error` or `console.warn` to aid debugging. Fatal errors display user-visible text directly in the HTML body.

## 13. Logging and Monitoring Design
Since this is a simple client-side game, there is no remote logging or monitoring system (BR-01). The design uses:
- **Console Output**: All errors, warnings, and asset loading status are logged to the browser console. This is the primary debugging tool for template users.
- **Placeholder Graphics**: Visual indicators on the canvas alert developers to missing assets without needing to open the console.
- **No Telemetry**: No performance metrics or usage data are collected.

## 14. Security Design
Security considerations are minimal given the offline, self-contained nature. The main concerns are:

- **Input Sanitisation**: All game inputs are handled internally; there is no risk of injection because no user-supplied code is executed. The `config.json` is parsed with `JSON.parse`, which is safe.
- **LocalStorage**: Data stored locally is under the user’s control; no sensitive information is kept. The game does not trust stored values—they are validated before use (parsed to integer, fallback to 0).
- **No External Resources**: No CDNs, no third-party scripts; the game cannot be compromised by remote code changes.
- **Preventing Unwanted Browser Behaviours**: The input handler ensures `preventDefault()` is called for game-relevant keys and touch events, avoiding page scroll or zoom (FR-20). This also has a security aspect: no unexpected navigation.
- **Placeholder System**: Deliberate design to avoid crashing the game loop; even if an attacker could modify assets, the game would just show placeholders, not execute malicious code.

## 15. Performance Considerations
- **Game Loop**: Use `requestAnimationFrame` with a fixed timestep model (or variable delta-time where appropriate) to provide smooth, consistent animation (NFR-02). Avoid `setInterval`.
- **Canvas Operations**: Minimise global state changes; draw in layers (background first, then entities, then UI). Use offscreen canvases for placeholder creation to avoid runtime cost.
- **Asset Optimisation**: Sprite sheets should be as small as possible; the default assets must be under 5 MB (NFR-04). The design recommends atlas-style sheets where feasible.
- **Object Pooling**: Obstacles and collectibles are constantly created and destroyed. The design suggests object pooling to reduce garbage collection pauses. Inactive entities are reused by resetting their properties.
- **Collision Detection**: Use simple AABB checks, as the number of active entities is low (few obstacles at a time). No spatial hashing needed.
- **Canvas Scaling**: Coordinate transformation is done once per frame using `ctx.setTransform()`, which is efficient. All internal calculations use logical coordinates.
- **Mobile Frame Rate**: Cap updates at 30 FPS if performance is an issue using a frame limiter, but since `requestAnimationFrame` syncs to display, we can skip rendering updates if delta time is small to meet target FPS.

## 16. File and Folder Structure
The project will be distributed as a flat, easily navigable set of files. This supports the “Quick Start” documentation (AC-11).

```
endless-runner-template/
├── index.html                 # Entry point; loads game.js
├── game.js                    # All game logic (module implementations)
├── README.md                  # Extensive documentation for template users
├── assets/
│   ├── character/
│   │   ├── run.png            # Sprite sheet for running animation
│   │   ├── jump.png           # Sprite sheet for jumping animation
│   │   └── config.json        # Character configuration (FR-12)
│   ├── backgrounds/
│   │   ├── corridor.jpg       # Default background layers (feature #6)
│   │   └── floor.png          # Repeating floor tile
│   ├── obstacles/
│   │   ├── cone.png
│   │   ├── barrier.png
│   │   ├── papers.png
│   │   ├── cabinet.png
│   │   ├── roadblock.png
│   │   └── error.png
│   └── collectibles/
│       ├── document.png
│       ├── stamp.png
│       ├── idcard.png
│       └── coin.png
└── (no other files or folders)
```

All asset paths are relative to `index.html`. The `game.js` file should define constants at the top for these paths (or compute them from a base `assets/` folder). The design assumes no subfolder nesting beyond what is shown, keeping it simple.

## 17. External Integrations
None. The game is fully self-contained (BR-01, IR-01). This section intentionally left empty.

## 18. Design Decisions
Every design decision is derived from requirements or analysis.

| Decision | Rationale | Traceability |
|----------|-----------|--------------|
| Single `game.js` file (instead of multiple scripts). | Simplicity, no build step, matches beginner-friendly goal. | BR-05, NFR-01 |
| Fixed aspect ratio (16:9 internal logical canvas). | Maintains consistent gameplay across devices without distortion; easy for template user to design assets. | UX-07, AC-09 |
| Magenta rectangle with white text for placeholders. | Highly visible, unlikely to be confused with intended assets; developers will notice missing files. | FR-15, AC-07 |
| Object pooling for obstacles/collectibles. | Reduces garbage collection and improves performance on low-end devices. | NFR-02 |
| Hardcoded LocalStorage key with a constant. | Allows easy change and documentation; avoids over-engineering a configuration file for one value. | Open Question #1 |
| Jump physics as fixed engine constants (gravity, jump velocity). | MVP scope; making it configurable would require additional fields in `config.json`, adding complexity without clear requirement. | Open Question #7 |
| Single collision box per character, shared across run and jump states. | Simpler to implement and document; no requirement for per-state boxes. | Open Question #8 |
| Immediate game start on page load, no start screen. | Aligns with requirement “starts immediately” (FR-01, UX-01). If a start prompt is later needed, it can be added as an optional prefab. | Open Question #5 |
| Spawn logic using fixed global constants (not external config). | Reduces number of files template user must manage; spawn rates are game design constants that most users will not need to alter. Documented in code comments for easy modification. | Open Question #2, #3 |
| Config validation is strict; missing field stops the game. | Prevents hard-to-debug rendering issues; clear error message guides the developer. | AC-08 |

## 19. Design Risks
| Risk | Impact | Mitigation |
|------|--------|------------|
| Browser differences in Canvas performance or touch handling may cause inconsistent gameplay. | Medium | Test thoroughly on target browsers (NFR-03); use standard 2D API features with fallbacks where possible. |
| Template users may find the single `game.js` file large and hard to navigate. | Low | Provide clear in-code comments and module separation markers; README explains file structure. |
| Fixed jump physics may not satisfy all reskinning needs. | Low | Document how to adjust gravity/jump velocity constants in the code; a future version could add configurable values. |
| LocalStorage key conflict if template is used multiple times on the same origin. | Low | Document the key location in `game.js` and instruct users to change it; the key is stored as a single constant at the top of the file. |
| Asset loading delays on slow networks may cause initial flicker. | Low | Preload all assets before starting the game loop; show a simple "Loading..." message if needed (but MVP assumes fast local loading). |
| Object pooling may increase code complexity. | Medium | Implement only for frequently spawned items (obstacles, collectibles); provide clear comments. |

## 20. Stage Gate Checklist
- [x] Architecture is defined
- [x] Modules are defined
- [x] Data model is defined
- [x] API design is defined
- [x] UI screens are defined
- [x] Validation and error handling are defined
- [x] Security considerations are defined
- [x] Design risks are documented

## Clean Code and GoF Design Review

### Modules needing separation of responsibility
The current module breakdown already separates concerns well, but within each module we must avoid mixing logic further. For example, the `Renderer` must not know about score rules; it only receives a numeric score value. The `InputHandler` must not alter game state directly; it only sets flags that the engine consumes.

Potential risk: The `gameEngine.js` could become a “god module” if not careful. During implementation, ensure that entity management, spawn logic, and state transitions are delegated to separate internal classes (e.g., `EntityManager`, `SpawnController`) defined within the same file but kept logically distinct.

### Business rules to be excluded from UI components
- **Jump mechanics**: Gravity, velocity, and ground detection belong to the Character entity or physics sub-module, never in the Renderer.
- **Score incrementation**: Handled by the Score Manager, not by the Renderer when drawing a collectible.
- **Collision detection**: Computed in the Entity System or Game Engine; only the result (whether collision occurred) is passed to state management.

### Applicable GoF design patterns (and why)
| Pattern | Application | Justification |
|---------|-------------|---------------|
| **Singleton** | Game Engine, Configuration Manager, Score Manager. Only one instance of each is needed. | Ensures a single point of coordination and avoids redundant parsing of `config.json`. |
| **State** | Game state (`loading`, `playing`, `gameOver`). | Clearly separates behaviour and rendering per state; makes adding future states (e.g., pause, menu) easier. |
| **Observer / Pub-Sub** | Input Handler notifying the engine of a jump request. Can also be used for UI updates (score display). | Decouples input sources from game logic, allowing independent testing and future extension (e.g., adding a UI button). |
| **Factory** | Entity creation (obstacles, collectibles). A factory method can instantiate the correct subclass with preset properties. | Centralises spawning and object pooling; reduces duplicated code. |
| **Strategy** | Animation control (different animation speeds per state). | The Character entity can switch animation strategies based on whether it is running or jumping, without conditional clutter. |
| **Proxy** | Placeholder sprite objects when assets are missing. | The Asset Manager can return a proxy image that behaves like a normal loaded image but draws the placeholder. Transparent to the rest of the code. |

### Unnecessary patterns/over-engineering to avoid
- **MVC or MVVM**: Overkill for a single-page game with no complex UI binding. The simple module separation is sufficient.
- **Dependency Injection framework**: All dependencies are passed manually via constructor or init parameters; no DI container needed.
- **Component-Entity System (ECS)**: Too heavy for this scope; object-oriented entities with simple inheritance or composition are adequate and easier to understand for beginners.
- **Event Bus for everything**: While an Observer pattern is useful for input, a global event bus for all inter-module communication can make the flow hard to trace. Direct method calls are simpler for the core loop.
- **Data binding / reactive state**: Unnecessary; the game loop is inherently imperative.

## Handoff to Implementation Planner
Use this System Design Document as the source for creating the Implementation Plan.