# task.md

# Implementation Tasks

## Confirmed Information

- Project: reusable, sprite-swappable endless runner game template.
- Runtime: frontend-only, plain JavaScript ES6+ and HTML5 Canvas.
- Entry files: `index.html` loads `game.js`.
- Storage: browser LocalStorage using key `runnerBestScore`.
- Rendering surface: Canvas 2D only.
- Build tools: none.
- External libraries: none.
- Main modules: `ConfigManager`, `AssetManager`, `ScoreManager`, `InputHandler`, `EntitySystem`, `Renderer`, `GameEngine`.
- Required character assets: `assets/character/run.png`, `assets/character/jump.png`, `assets/character/config.json`.
- Required config fields: `frameWidth`, `frameHeight`, `frameCount`, `fps`, `displayWidth`, `displayHeight`, `collisionBox.x`, `collisionBox.y`, `collisionBox.width`, `collisionBox.height`.
- Missing image assets must render placeholders and continue.
- Missing or malformed `config.json` must stop loading and show a clear error.
- No backend, database, authentication, or external integration is required.

## Assumptions

- Internal logical resolution is `960x540` with a 16:9 aspect ratio.
- Spawn rates, speeds, jump gravity, jump velocity, and collectible point values are constants in `game.js`.
- The character uses one collision box for both run and jump states.
- Placeholder graphics use a visually distinct magenta rectangle with missing filename text.
- Default assets are provided under the documented `assets/` structure.
- Manual validation is acceptable for MVP-level critical logic.

## Open Questions

- Exact collectible point values must be finalized if acceptance testing requires fixed values beyond sample defaults.
- Exact spawn intervals and movement speeds must be finalized if the developer should not choose reasonable constants.
- License text must be chosen before repository release.
- Final default visual assets must be supplied or confirmed.

---

### Phase 1: Foundation
40: 
41: ### T-1.1 Create project HTML shell
42: - [x] Create `index.html`.
43: - [x] Add `<canvas id="gameCanvas"></canvas>`.
44: - [x] Add `<script src="game.js"></script>`.
45: - [x] Add basic CSS to center canvas and set page background.
46: - **Trace:** IR-03, IR-04; System Design §7, §16.
47: - **Files:** `index.html`.
48: 
49: ### T-1.2 Create game loop scaffold
50: - [x] Create `game.js`.
51: - [x] Define `GameEngine` as a singleton or clearly encapsulated module.
52: - [x] Add `loading`, `playing`, and `gameOver` state constants.
53: - [x] Implement `requestAnimationFrame` loop.
54: - [x] Add placeholder `update(deltaTime)` and `render()` methods.
55: - **Trace:** FR-01, NFR-02; System Design §4.1, §15.
56: - **Files:** `game.js`.
57: 
58: ### T-1.3 Initialize canvas context and logical resolution
59: - [x] Retrieve the canvas element.
60: - [x] Retrieve the 2D context.
61: - [x] Define internal logical dimensions: `LOGICAL_WIDTH = 960`, `LOGICAL_HEIGHT = 540`.
62: - [x] Store logical dimensions inside a shared constants object.
63: - **Trace:** UX-07; System Design §4.5, §7.1.
64: - **Files:** `game.js`.
65: 
66: ### T-1.4 Add loading render smoke test
67: - [x] Draw `Loading...` text on the canvas.
68: - [x] Confirm the loop renders without console errors.
69: - **Trace:** System Design §4.5.
70: - **Files:** `game.js`.
71: 
72: ### Phase 1 Review Checkpoint
73: - [x] `index.html` opens in a browser.
74: - [x] `game.js` loads successfully.
75: - [x] Canvas renders a visible loading message.
76: - [x] No external scripts, bundlers, or dependencies are used.e used.

---

## Phase 2: Configuration and Asset Loading
81: 
82: ### T-2.1 Implement ConfigManager
83: - [x] Create a `ConfigManager` module section in `game.js`.
84: - [x] Load `assets/character/config.json`.
85: - [x] Parse JSON with `JSON.parse` or fetch response JSON handling; do not use `eval`.
86: - [x] Validate all required numeric fields are present and positive.
87: - [x] Validate `collisionBox` contains integer `x`, `y`, `width`, and `height`.
88: - [x] Throw or return clear validation errors.
89: - [x] Display fatal config errors in the DOM and stop startup.
90: - **Trace:** FR-12, AC-08; System Design §4.7, §11, §12.
91: - **Files:** `game.js`, `assets/character/config.json`.
92: 
93: ### T-2.2 Implement AssetManager image loading
94: - [x] Create an `AssetManager` module section in `game.js`.
95: - [x] Define local image path constants for character, background, floor, obstacles, and collectibles.
96: - [x] Load images with browser-native `Image` objects.
97: - [x] Track load success and failure.
98: - [x] Resolve asset loading even if individual images fail.
99: - **Trace:** FR-11, FR-14; System Design §4.2, §6.1.
100: - **Files:** `game.js`, `assets/**`.
101: 
102: ### T-2.3 Implement placeholder sprite generation
103: - [x] Create `getPlaceholderSprite(width, height, label)`.
104: - [x] Generate placeholder through an offscreen canvas.
105: - [x] Use a visually distinct background and missing filename label.
106: - [x] Cache placeholders by label and size.
107: - [x] On image load failure, assign placeholder and log `console.warn`.
108: - **Trace:** FR-11, FR-15, AC-07; System Design §4.2, §11, §12.
109: - **Files:** `game.js`.
110: 
111: ### T-2.4 Integrate config and assets into initialization
112: - [x] Load config first.
113: - [x] Load assets after paths are defined.
114: - [x] Store validated config and loaded assets in game state.
115: - [x] Start `playing` state only after required initialization succeeds.
116: - **Trace:** FR-12; System Design §4.1.
117: - **Files:** `game.js`.
118: 
119: ### T-2.5 Add loading and asset-failure behavior
120: - [x] Keep rendering `Loading...` during loading.
121: - [x] Allow gameplay to start if non-config assets fail and placeholders exist.
122: - [x] Stop startup only when config is missing or invalid.
123: - **Trace:** FR-11, FR-12, FR-15, AC-07, AC-08.
124: - **Files:** `game.js`.
125: 
126: ### Phase 2 Review Checkpoint
127: - [x] Valid config starts the game initialization.
128: - [x] Missing image assets show placeholders.
129: - [x] Missing or corrupt config shows a visible fatal error.
130: - [x] Asset failures do not crash the game loop.

---

## Phase 3: Core Gameplay
135: 
136: ### T-3.1 Implement entity base and factory
137: - [x] Define base entity shape: `x`, `y`, `width`, `height`, `sprite`, `collisionBox`, `active`.
138: - [x] Implement factory creation for obstacles and collectibles.
139: - [x] Prepare object pools for obstacles and collectibles.
140: - **Trace:** FR-04, FR-05; System Design §4.3, §18.
141: - **Files:** `game.js`.
142: 
143: ### T-3.2 Implement character entity
144: - [x] Create character state from config.
145: - [x] Set fixed horizontal position.
146: - [x] Set ground-level `y`.
147: - [x] Add `velocityY`, `isJumping`, `animationFrame`, and `animationTimer`.
148: - [x] Apply configured display size and collision box.
149: - **Trace:** FR-03, FR-12; System Design §4.3, §18.
150: - **Files:** `game.js`.
151: 
152: ### T-3.3 Implement jump physics
153: - [x] Define gravity and jump velocity constants.
154: - [x] Start jump only when grounded.
155: - [x] Apply gravity each update.
156: - [x] Clamp character to ground on landing.
157: - [x] Prevent double jump until landing.
158: - **Trace:** FR-03, FR-18, FR-19.
159: - **Files:** `game.js`.
160: 
161: ### T-3.4 Implement character animation
162: - [x] Use config `fps`, `frameWidth`, `frameHeight`, and `frameCount`.
163: - [x] Animate run frames while grounded.
164: - [x] Use jump sprite while jumping.
165: - [x] Use an animation strategy or equivalent state-based animation separation.
166: - **Trace:** FR-01, FR-11, FR-12; System Design §4.3, §18.
167: - **Files:** `game.js`.
168: 
169: ### T-3.5 Implement scrolling background and floor
170: - [x] Draw background image or placeholder.
171: - [x] Draw repeating floor tile.
172: - [x] Move floor left at constant speed.
173: - [x] Wrap floor tile when off-screen.
174: - **Trace:** FR-02, FR-14; Core Feature 6, Core Feature 7.
175: - **Files:** `game.js`, `assets/backgrounds/corridor.jpg`, `assets/backgrounds/floor.png`.
176: 
177: ### T-3.6 Implement spawn controller
178: - [x] Define obstacle spawn interval constants.
179: - [x] Define collectible spawn interval constants.
180: - [x] Randomize spawn timing within safe bounds.
181: - [x] Reuse inactive pooled entities where available.
182: - [x] Prevent unfair immediate collisions and obvious spawn overlaps.
183: - **Trace:** FR-04, FR-05; System Design §4.1, §4.3, §15.
184: - **Files:** `game.js`.
185: 
186: ### T-3.7 Implement entity movement and cleanup
187: - [x] Move obstacles left each frame.
188: - [x] Move collectibles left each frame.
189: - [x] Return off-screen entities to their pools.
190: - **Trace:** FR-04, FR-05.
191: - **Files:** `game.js`.
192: 
193: ### T-3.8 Implement collision detection
194: - [x] Implement AABB collision helper.
195: - [x] Check character against obstacles.
196: - [x] On obstacle collision, set state to `gameOver`.
197: - [x] Check character against collectibles.
198: - [x] On collectible collision, deactivate collectible and increment score.
199: - **Trace:** FR-04, FR-05, FR-16; System Design §4.1, §4.3.
200: - **Files:** `game.js`.
201: 
202: ### T-3.9 Implement score increment rules
203: - [x] Define collectible score mapping constants.
204: - [x] Ensure score remains an integer.
205: - [x] Update score only through `ScoreManager` or a dedicated score service method.
206: - **Trace:** FR-05, FR-06, FR-16.
207: - **Files:** `game.js`.
208: 
209: ### T-3.10 Render gameplay entities
210: - [x] Render background.
211: - [x] Render floor.
212: - [x] Render obstacles.
213: - [x] Render collectibles.
214: - [x] Render character using current animation frame.
215: - [x] Render placeholders through the same draw path.
216: - **Trace:** FR-06, FR-11, FR-15; System Design §4.5.
217: - **Files:** `game.js`.
218: 
219: ### T-3.11 Render current score
220: - [x] Draw current score in a visible corner.
221: - [x] Update rendered score every frame.
222: - **Trace:** FR-06, UX-02.
223: - **Files:** `game.js`.
224: 
225: ### Phase 3 Review Checkpoint
226: - [x] Character runs automatically.
227: - [x] Character jumps and lands correctly.
228: - [x] Obstacles and collectibles spawn and move.
229: - [x] Collisions trigger correct outcomes.
230: - [x] Score changes only through score logic, not renderer logic.

---

## Phase 4: UI and Controls
235: 
236: ### T-4.1 Implement InputHandler
237: - [x] Create `InputHandler` module section.
238: - [x] Listen for `keydown`.
239: - [x] Listen for `mousedown`.
240: - [x] Listen for `touchstart`.
241: - [x] Convert Space, ArrowUp, click, and tap into one `jumpRequested` flag.
242: - [x] Call `preventDefault()` for game inputs.
243: - **Trace:** FR-18, FR-19, FR-20; System Design §4.4, §12, §14.
244: - **Files:** `game.js`.
245: 
246: ### T-4.2 Consume jump input safely
247: - [x] Read and clear `jumpRequested` at the start of `GameEngine.update`.
248: - [x] Trigger jump only when character is grounded.
249: - [x] Ignore repeated requests while airborne.
250: - **Trace:** FR-03; System Design §4.1.
251: - **Files:** `game.js`.
252: 
253: ### T-4.3 Implement responsive canvas scaling
254: - [x] Add resize listener.
255: - [x] Fit canvas to viewport while preserving aspect ratio.
256: - [x] Use `ctx.setTransform()` for logical-to-viewport scaling.
257: - [x] Keep game coordinates in logical resolution.
258: - **Trace:** UX-07, AC-09; System Design §4.5, §15.
259: - **Files:** `game.js`, `index.html`.
260: 
261: ### T-4.4 Implement game-over overlay
262: - [x] Draw semi-transparent overlay.
263: - [x] Display `Game Over`.
264: - [x] Display final score.
265: - [x] Display best score.
266: - [x] Draw a large restart button or clickable area.
267: - [x] Pause entity updates during `gameOver` while keeping rendering active.
268: - **Trace:** FR-07, UX-03, UX-04.
269: - **Files:** `game.js`.
270: 
271: ### T-4.5 Implement restart interaction
272: - [x] Detect click or touch inside restart button bounds.
273: - [x] Call `GameEngine.restart()`.
274: - [x] Ignore jump input while in `gameOver`.
275: - **Trace:** FR-21, AC-10; System Design §4.1, §4.4.
276: - **Files:** `game.js`.
277: 
278: ### T-4.6 Ensure placeholder rendering in renderer
279: - [x] Draw placeholder sprites exactly like normal images.
280: - [x] Confirm missing run/jump/background/obstacle/collectible assets remain visible and playable.
281: - **Trace:** FR-11, FR-15, AC-07.
282: - **Files:** `game.js`.
283: 
284: ### Phase 4 Review Checkpoint
285: - [x] Keyboard, mouse, and touch input work.
286: - [x] Browser scrolling/zooming is prevented during game input.
287: - [x] Canvas scales correctly on desktop and mobile.
288: - [x] Game-over overlay and restart button are usable.

---

## Phase 5: Persistence, Polish, and Documentation
293: 
294: ### T-5.1 Implement ScoreManager persistence
295: - [x] Create `ScoreManager` module section.
296: - [x] Implement `loadBestScore()`.
297: - [x] Implement `saveBestScore(score)`.
298: - [x] Use LocalStorage key `runnerBestScore`.
299: - [x] Parse stored value as integer.
300: - [x] Return `0` when missing, corrupt, or inaccessible.
301: - [x] Catch LocalStorage read/write exceptions.
302: - **Trace:** FR-08, BR-03, AC-05; System Design §4.6, §5, §12.
303: - **Files:** `game.js`.
304: 
305: ### T-5.2 Wire high score into game lifecycle
306: - [x] Load best score on startup.
307: - [x] Save best score on game over when current score is higher.
308: - [x] Show best score on game-over overlay.
309: - **Trace:** FR-08.
310: - **Files:** `game.js`.
311: 
312: ### T-5.3 Implement restart reset behavior
313: - [x] Reset character position.
314: - [x] Reset velocity and jump state.
315: - [x] Reset animation state.
316: - [x] Clear active obstacles and collectibles.
317: - [x] Return entities to pools.
318: - [x] Reset current score to `0`.
319: - [x] Set state to `playing`.
320: - [x] Preserve config, assets, and best score.
321: - **Trace:** FR-21, FR-22, AC-10.
322: - **Files:** `game.js`.
323: 
324: ### T-5.4 Harden config fatal error handling
325: - [x] Show clear DOM error if `config.json` cannot be loaded (if no fallback available).
326: - [x] Add hardcoded `DEFAULT_CONFIG` as fallback for `file://` protocol.
327: - [x] Log `console.warn` when falling back.
328: - [x] Halt startup only if both `fetch` and fallback fail.
329: - **Trace:** FR-12, AC-08.
330: - **Files:** `game.js`, `index.html`.

330: 
331: ### T-5.5 Validate key edge cases manually
332: - [x] Rapid jump attempts do not create double jumps.
333: - [x] LocalStorage unavailable does not crash the game.
334: - [x] Corrupt stored high score resets to `0`.
335: - [x] Viewport resize during jump remains stable.
336: - [x] Simultaneous keyboard and touch input does not duplicate jump.
337: - [x] Missing assets remain playable through placeholders.
338: - **Trace:** NFR-03, NFR-06; System Analysis §11, §12.
339: - **Files:** `game.js`.
340: 
341: ### T-5.6 Write README documentation
342: - [x] Create `README.md`.
343: - [x] Add project overview.
344: - [x] Add quick start.
345: - [x] Explain the three main replacement files: `run.png`, `jump.png`, `config.json`.
346: - [x] Document folder structure.
347: - [x] Explain every `config.json` key.
348: - [x] Explain how to change theme/background/assets.
349: - [x] Explain scoring constants.
350: - [x] Explain LocalStorage key.
351: - [x] Add customization notes.
352: - [x] Add license section.
353: - **Trace:** NFR-05, AC-11; System Design §16.
354: - **Files:** `README.md`.
355: 
356: ### T-5.7 Final code cleanup
357: - [x] Remove dead code.
358: - [x] Keep functions small.
359: - [x] Keep module responsibilities separated.
360: - [x] Add JSDoc or comments where helpful.
361: - [x] Ensure constants are centralized.
362: - [x] Ensure console warnings/errors are intentional.
363: - **Trace:** NFR-01; Clean Code Execution Standard.
364: - **Files:** `game.js`.
365: 
366: ### Phase 5 Review Checkpoint
367: - [x] High score persists across sessions.
368: - [x] Restart works without page reload.
369: - [x] README is complete.
370: - [x] Error and placeholder behavior are documented and tested.
371: - [x] Code follows clean-code standards.
372: 
373: ---
374: 
375: ## File-Level Change Plan
376: 
377: | File or Path | Action | Tasks |
378: |---|---:|---|
379: | `index.html` | Create | T-1.1, T-1.3, T-4.3, T-5.4 |
380: | `game.js` | Create | T-1.2 through T-5.7 |
381: | `assets/character/config.json` | Create/provide | T-2.1, T-5.4 |
382: | `assets/character/run.png` | Provide | T-2.2, T-2.3, T-3.4 |
383: | `assets/character/jump.png` | Provide | T-2.2, T-2.3, T-3.4 |
384: | `assets/backgrounds/corridor.jpg` | Provide | T-2.2, T-3.5 |
385: | `assets/backgrounds/floor.png` | Provide | T-2.2, T-3.5 |
386: | `assets/obstacles/*.png` | Provide | T-2.2, T-3.1, T-3.6, T-3.7 |
387: | `assets/collectibles/*.png` | Provide | T-2.2, T-3.1, T-3.6, T-3.7, T-3.9 |
388: | `README.md` | Create | T-5.6 |
389: 
390: ---
391: 
392: ## Database Migration Tasks
393: 
394: - [x] No database migration required.
395: - [x] Confirm LocalStorage key `runnerBestScore` is defined once in constants.
396: - [x] Confirm corrupt or unavailable LocalStorage safely falls back to `0`.
397: 
398: ---
399: 
400: ## Backend Implementation Tasks
401: 
402: - [x] No backend implementation required.
403: - [x] Confirm no API calls, server logic, authentication, or remote telemetry are added.
404: 
405: ---
406: 
407: ## Frontend Implementation Tasks
408: 
409: - [x] Complete all Phase 1 through Phase 5 tasks.
410: - [x] Keep all runtime logic in `game.js`.
411: - [x] Keep rendering in Canvas 2D only.
412: - [x] Keep project runnable by opening `index.html`.
413: 
414: ---
415: 
416: ## Integration Tasks
417: 
418: ### T-8.1 Wire config and asset outputs into game state
419: - [x] Store validated config in `gameState.config`.
420: - [x] Store loaded image or placeholder references in `gameState.assets`.
421: - [x] Start the game loop only after successful config validation and asset load resolution.
422: 
423: ### T-8.2 Connect input to engine
424: - [x] Inject or pass `InputHandler` into `GameEngine`.
425: - [x] Ensure jump requests are consumed once.
426: - [x] Use robust key detection (e.code and e.key) for Space and ArrowUp.
427: - [x] Verify simultaneous inputs do not cause double jump.

427: 
428: ### T-8.3 Connect engine to entities and renderer
429: - [x] Pass config to character entity.
430: - [x] Pass assets to entity factory and renderer.
431: - [x] Ensure renderer does not own gameplay rules.
432: 
433: ### T-8.4 Connect game-over persistence and restart
434: - [x] Save best score once per game-over transition.
435: - [x] Show final and best score.
436: - [x] Restart without reloading config or assets.
437: 
438: ### T-8.5 Verify placeholder path end-to-end
439: - [x] Temporarily remove `run.png`.
440: - [x] Confirm placeholder appears.
441: - [x] Confirm game continues.
442: - [x] Confirm console warning appears.
443: 
444: ---
445: 
446: ## Validation Implementation Tasks
447: 
448: ### T-9.1 Config validation
449: - [x] Validate required fields.
450: - [x] Validate positive integer dimensions and FPS.
451: - [x] Validate collision box object.
452: - [x] Display fatal validation errors in DOM.
453: 
454: ### T-9.2 Score validation
455: - [x] Parse LocalStorage value with integer parsing.
456: - [x] Use `0` on missing or invalid value.
457: 
458: ### T-9.3 Asset validation
459: - [x] Attach `onerror` to every image.
460: - [x] Mark missing images.
461: - [x] Use placeholders for missing images.
462: 
463: ### T-9.4 Jump validation
464: - [x] Allow jump only when grounded.
465: - [x] Prevent double jump.
466: 
467: ### T-9.5 Optional asset dimension validation
468: - [x] Optionally compare sprite sheet dimensions against config.
469: - [x] Log warning if dimensions appear inconsistent.
470: 
471: ---
472: 
473: ## Error Handling Tasks
474: 
475: ### T-10.1 Fatal config error
476: - [x] Stop startup when config is missing or invalid.
477: - [x] Show user-visible error.
478: 
479: ### T-10.2 Non-fatal sprite error
480: - [x] Replace missing sprite with placeholder.
481: - [x] Log `console.warn`.
482: - [x] Continue gameplay.
483: 
484: ### T-10.3 LocalStorage error
485: - [x] Wrap reads and writes in `try/catch`.
486: - [x] Default read failures to `0`.
487: - [x] Treat write failures as no-op.
488: 
489: ### T-10.4 Unsupported browser error
490: - [x] Check Canvas 2D support.
491: - [x] Show fallback message if unsupported.
492: 
493: ### T-10.5 Game loop error containment
494: - [x] Catch unexpected update/render errors.
495: - [x] Log clear `console.error`.
496: - [x] Avoid blank screen where possible.
497: 
498: ---
499: 
500: ## Security Implementation Tasks
501: 
502: ### T-11.1 Prevent default input behavior
503: - [x] Prevent Space and ArrowUp page scrolling.
504: - [x] Prevent touch scrolling/zooming while interacting with canvas.
505: 
506: ### T-11.2 Safe config parsing
507: - [x] Use JSON parsing only.
508: - [x] Do not execute config content as code.
509: 
510: ### T-11.3 Safe LocalStorage use
511: - [x] Validate stored values before use.
512: - [x] Store only integer string values.
513: 
514: ### T-11.4 Local-only assets
515: - [x] Confirm all paths are relative and local.
516: - [x] Do not add CDN, analytics, or remote scripts.
517: 
518: ---
519: 
520: ## Logging and Monitoring Tasks
521: 
522: ### T-12.1 Console logging
523: - [x] Use `console.warn` for missing assets.
524: - [x] Use `console.error` for config validation failures.
525: - [x] Avoid noisy production logs.
526: 
527: ### T-12.2 Visual placeholder logging
528: - [x] Use visually distinct placeholders for missing assets.
529: - [x] Include missing filename text where feasible.
530: 
531: ### T-12.3 No remote monitoring
532: - [x] Do not add telemetry.
533: - [x] Do not add analytics.
534: - [x] Do not send runtime data anywhere.
535: 
536: ---
537: 
538: ## Documentation Tasks
539: 
540: ### T-13.1 README
541: - [x] Complete quick start.
542: - [x] Document asset replacement.
543: - [x] Document config schema.
544: - [x] Document folder structure.
545: - [x] Document theme changes.
546: - [x] Document scoring and LocalStorage key.
547: - [x] Document known limitations.
548: 
549: ### T-13.2 Inline module comments
550: - [x] Add section comments for each module in `game.js`.
551: - [x] Add purpose comments for important functions.
552: 
553: ### T-13.3 Entry-point comments
554: - [x] Add top-of-file architecture note.
555: - [x] Identify initialization entry point.
556: 
557: ---
558: 
559: ## Clean Code Execution Standard
560: 
561: Every implementation task must follow:
562: 
563: - [x] Clear naming for functions, variables, constants, and modules.
564: - [x] Small functions with one responsibility.
565: - [x] Single responsibility per module.
566: - [x] No duplicated business logic.
567: - [x] No business logic inside renderer or UI drawing methods.
568: - [x] Repository-style storage access through `ScoreManager`.
569: - [x] Service-style gameplay orchestration through `GameEngine`.
570: - [x] Validator-style config and score validation through `ConfigManager` and `ScoreManager`.
571: - [x] Manual or automated verification for critical rules.
572: - [x] Constants gathered in one `CONSTANTS` object.
573: - [x] Object pooling kept isolated from rendering logic.
574: - [x] Renderer receives values and entities; it does not decide game outcomes.
575: 
576: ---
577: 
578: ## Definition of Done
579: 
580: A task is done when:
581: 
582: - [x] Implementation is complete.
583: - [x] Code is reviewed against the design.
584: - [x] Requirement and design traceability is preserved.
585: - [x] No regression is introduced into earlier phases.
586: - [x] Related acceptance criteria are satisfied.
587: - [x] Relevant browser/manual checks are completed.
588: - [x] Placeholder and error scenarios are verified where applicable.
589: - [x] Code follows the Clean Code Execution Standard.
590: 
591: The project is done when:
592: 
593: - [x] All Phase 1 through Phase 5 tasks are complete.
594: - [x] Game opens from `index.html` without build tools.
595: - [x] Default theme is functional.
596: - [x] Character runs, jumps, collides, collects, scores, ends, and restarts.
597: - [x] High score persists through LocalStorage.
598: - [x] Missing images use placeholders.
599: - [x] Invalid config shows a clear fatal error.
600: - [x] Responsive canvas works on desktop and mobile.
601: - [x] README is complete.
602: - [x] Total project size remains under target limits.
603: 
604: ---
605: 
606: ## Stage Gate Checklist
607: 
608: - [x] Development phases are clear.
609: - [x] Tasks are traceable to requirements and design.
610: - [x] File-level changes are identified.
611: - [x] Database changes are planned or marked not applicable.
612: - [x] Backend and frontend tasks are separated.
613: - [x] Integration tasks are identified.
614: - [x] Validation tasks are identified.
615: - [x] Error handling tasks are identified.
616: - [x] Security tasks are identified.
617: - [x] Logging and monitoring tasks are identified.
618: - [x] Documentation tasks are identified.
619: - [x] Clean Code Execution Standard is included.
620: - [x] Definition of Done is clear.
621: - [x] Confirmed information, assumptions, and open questions are separated.
622: 
623: ---
624: 
625: ## Handoff to QA Tester
626: 
627: Use this `task.md`, the Implementation Plan, System Design Document, System Analysis Document, and Requirements Document as the source for Testing Planning.
628: 
