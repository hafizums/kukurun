# Kukurun | Endless Runner Template

A reusable, sprite-swappable endless runner game template built with plain JavaScript and HTML5 Canvas.

## Quick Start

1.  **Replace Sprites**:
    *   Swap `assets/character/run.png` for your character's run animation.
    *   Swap `assets/character/jump.png` for your character's jump animation.
2.  **Update Config**:
    *   Edit `assets/character/config.json` to match your sprite's dimensions, frame count, and FPS.
3.  **Launch**:
    *   Open `index.html` in any modern web browser.

## Troubleshooting

### "Failed to fetch" Error
If you open `index.html` directly (e.g., `file:///C:/.../index.html`), some browsers may block the `fetch()` request for `config.json` due to security restrictions (CORS).

*   **The game handles this gracefully**: It will log a warning to the console and automatically fall back to a hardcoded default configuration.
*   **To use a custom config**: You must host the game on a local development server (e.g., VS Code Live Server, `npx serve`, or Python's `http.server`).

## Customization

### Character Configuration (`config.json`)

The character behavior is driven by `assets/character/config.json`. Every field is required:

*   `frameWidth`: The width of a single frame in your sprite sheet (pixels).
*   `frameHeight`: The height of a single frame in your sprite sheet (pixels).
*   `frameCount`: The number of animation frames in the sprite sheet.
*   `fps`: The speed of the animation (frames per second).
*   `displayWidth`: The width at which the character should be rendered on the canvas.
*   `displayHeight`: The height at which the character should be rendered on the canvas.
*   `collisionBox`: Defines the hit area relative to the character's top-left.
    *   `x`, `y`: Offset from top-left.
    *   `width`, `height`: Dimensions of the hit area.

### Theme & Assets

You can reskin the entire game by replacing files in the `assets/` directory:

*   **Background**: `assets/backgrounds/corridor.jpg`
*   **Floor**: `assets/backgrounds/floor.png`
*   **Obstacles**: Add/replace PNG files in `assets/obstacles/` (currently logic uses placeholders, but can be easily mapped).
*   **Collectibles**: Add/replace PNG files in `assets/collectibles/`.

### Scoring & Persistence

*   **Points**: Each collectible gives 10 points (configurable in `game.js`).
*   **High Score**: Saved automatically to the browser's `LocalStorage` under the key `runnerBestScore`.

## Features

*   **Responsive Scaling**: The game automatically fits your browser window while maintaining a 16:9 aspect ratio.
*   **Multi-Input Support**: Works with Spacebar, ArrowUp, Mouse Click, and Touch Tap.
*   **Robust Asset Loading**: If an image is missing, the game generates a magenta placeholder and continues running.
*   **Clean Code**: No external libraries or build tools required. Pure ES6+ JavaScript.

## License

MIT License - Feel free to use this template for personal or commercial projects.
