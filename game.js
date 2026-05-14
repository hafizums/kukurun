/**
 * Kukurun - Endless Runner Template
 * Core Game Engine
 */

"use strict";

const CONSTANTS = {
    LOGICAL_WIDTH: 960,
    LOGICAL_HEIGHT: 540,
    STATES: {
        LOADING: 'loading',
        START: 'start',
        PLAYING: 'playing',
        GAME_OVER: 'game_over'
    },
    ASSET_PATHS: {
        CHARACTER_CONFIG: './assets/character/config.json',
        CHARACTER_RUN: './assets/character/run.png',
        CHARACTER_JUMP: './assets/character/jump.png',
        BACKGROUND: './assets/backgrounds/bg_preview.png',
        FLOOR: './assets/backgrounds/fl2.png',
        OBSTACLE: './assets/obstacles/laser3.png',
        COLLECTIBLE: './assets/collectibles/obb2.png',
        ROCKET: './assets/collectibles/rocket.png',
        PROJECTILE: './assets/projectiles/sword.png'
    },

    GAMEPLAY: {
        GRAVITY: 2500,
        JUMP_FORCE: -950,
        GROUND_Y: 480,
        BASE_SCROLL_SPEED: 350,
        MAX_SCROLL_SPEED: 1100,
        SPEED_RAMP_RATE: 12,
        MIN_SPAWN_TIME: 0.6,
        MAX_SPAWN_TIME: 2.0,
        COLLECTIBLE_POINTS: 25,
        SURVIVAL_POINTS_PER_SEC: 10,
        NEAR_MISS_POINTS: 150,
        COMBO_MULTIPLIER_STEP: 0.1,
        COMBO_TIMEOUT: 2.5,
        ROCKET_DURATION: 6.0,
        ROCKET_SPEED_BOOST: 1.5,
        OBSTACLE_SIZES: [
            { w: 90, h: 90 }
        ],
        NEAR_MISS_DISTANCE: 40,
        PHASES: {
            WARMUP: { minDistance: 0, spawnRateMult: 1.0, swordChance: 0.2, label: "Phase 1: Warmup" },
            MEDIUM: { minDistance: 1500, spawnRateMult: 0.85, swordChance: 0.4, label: "Phase 2: Escalation" },
            HARD: { minDistance: 4000, spawnRateMult: 0.7, swordChance: 0.6, label: "Phase 3: Elite Run" },
            CHAOS: { minDistance: 8000, spawnRateMult: 0.55, swordChance: 0.8, label: "Phase 4: CHAOS MODE" }
        },
        PATTERNS: [
            { id: 'single_low', items: [{ type: 'obstacle', delay: 0 }], weight: 10, minPhase: 'WARMUP' },
            { id: 'double_low', items: [{ type: 'obstacle', delay: 0 }, { type: 'obstacle', delay: 0.8 }], weight: 8, minPhase: 'MEDIUM' },
            { id: 'sword_low', items: [{ type: 'sword', height: 'low', delay: 0 }], weight: 10, minPhase: 'WARMUP' },
            { id: 'sword_mid', items: [{ type: 'sword', height: 'mid', delay: 0 }], weight: 8, minPhase: 'MEDIUM' },
            { id: 'sword_high', items: [{ type: 'sword', height: 'high', delay: 0 }], weight: 6, minPhase: 'MEDIUM' },
            { id: 'jump_then_duck', items: [{ type: 'obstacle', delay: 0 }, { type: 'sword', height: 'mid', delay: 1.2 }], weight: 7, minPhase: 'MEDIUM' },
            { id: 'duck_then_jump', items: [{ type: 'sword', height: 'mid', delay: 0 }, { type: 'obstacle', delay: 1.0 }], weight: 7, minPhase: 'MEDIUM' },
            { id: 'orb_bait', items: [{ type: 'collectible', height: 'mid', delay: 0 }, { type: 'obstacle', delay: 0.4 }], weight: 10, minPhase: 'WARMUP' },
            { id: 'sword_barrage', items: [{ type: 'sword', height: 'low', delay: 0 }, { type: 'sword', height: 'mid', delay: 0.6 }, { type: 'sword', height: 'high', delay: 1.2 }], weight: 5, minPhase: 'HARD' },
            { id: 'chaos_wave', items: [{ type: 'obstacle', delay: 0 }, { type: 'sword', height: 'low', delay: 0.4 }, { type: 'obstacle', delay: 0.8 }, { type: 'sword', height: 'mid', delay: 1.2 }], weight: 3, minPhase: 'CHAOS' }
        ]
    }
};

class Entity {
    constructor(x, y, width, height, sprite, collisionBox) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.sprite = sprite;
        this.collisionBox = collisionBox || { x: 0, y: 0, width: width, height: height };
        this.active = true;
    }

    getCollisionRect() {
        return {
            x: this.x + this.collisionBox.x,
            y: this.y + this.collisionBox.y,
            width: this.collisionBox.width,
            height: this.collisionBox.height
        };
    }

    update(deltaTime, scrollSpeed) {
        // Base movement: scroll left at current speed
        const speed = scrollSpeed || CONSTANTS.GAMEPLAY.BASE_SCROLL_SPEED;
        this.x -= speed * deltaTime;
        if (this.x + this.width < 0) {
            this.active = false;
        }
    }

    render(ctx) {
        if (!this.sprite) return;
        ctx.drawImage(this.sprite, this.x, this.y, this.width, this.height);
    }
}

class Particle {
    constructor(x, y, color, type = 'square') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.vx = (Math.random() - 0.5) * 400;
        this.vy = (Math.random() - 1.2) * 300;
        this.life = 0.8 + Math.random() * 0.5;
        this.maxLife = this.life;
        this.size = 2 + Math.random() * 6;
        this.color = color;
        this.active = true;
    }

    update(deltaTime) {
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        this.vy += 600 * deltaTime; // Gravity for particles
        this.life -= deltaTime;
        if (this.life <= 0) this.active = false;
    }

    render(ctx) {
        ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
        ctx.fillStyle = this.color;
        if (this.type === 'circle') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
        }
        ctx.globalAlpha = 1;
    }
}

class FloatingText {
    constructor(x, y, text, color = '#ffffff', fontSize = 24) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.fontSize = fontSize;
        this.vy = -120;
        this.life = 1.2;
        this.maxLife = this.life;
        this.active = true;
    }

    update(deltaTime) {
        this.y += this.vy * deltaTime;
        this.vy += 200 * deltaTime; // Slight gravity effect
        this.life -= deltaTime;
        if (this.life <= 0) this.active = false;
    }

    render(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
        ctx.fillStyle = this.color;
        ctx.font = `bold ${this.fontSize}px Outfit, sans-serif`;
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 4;
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }
}

class Character extends Entity {
    constructor(config, runSprite, jumpSprite) {
        const groundOffset = config.groundOffset || 20; // compensate for sprite padding
        super(50, CONSTANTS.GAMEPLAY.GROUND_Y - config.displayHeight + groundOffset, config.displayWidth, config.displayHeight, runSprite, config.collisionBox);
        this.groundOffset = groundOffset;

        this.config = config;
        this.runSprite = runSprite;
        this.jumpSprite = jumpSprite;

        this.velocityY = 0;
        this.isJumping = false;

        this.animTimer = 0;
        this.currentFrame = 0;
        this.jumpRotation = 0;

        this.rocketMode = false;
        this.rocketTimer = 0;
    }


    update(deltaTime) {
        if (this.rocketMode) {
            this.rocketTimer -= deltaTime;
            if (this.rocketTimer <= 0) {
                this.rocketMode = false;
                // Transition to falling back down
                this.isJumping = true;
                this.velocityY = 0;
            } else {
                // Fly above obstacles
                const targetY = CONSTANTS.GAMEPLAY.GROUND_Y - this.height - 120 + this.groundOffset;
                this.y += (targetY - this.y) * 10 * deltaTime;
                this.velocityY = 0;
                this.isJumping = false;
                this.jumpRotation = 0;

                // Animation — cycle frames while flying
                this.animTimer += deltaTime;
                const frameDuration = 1 / this.config.fps;
                if (this.animTimer >= frameDuration) {
                    this.animTimer %= frameDuration;
                    this.currentFrame = (this.currentFrame + 1) % this.config.frameCount;
                }
                return;
            }
        }

        // Physics
        if (this.isJumping) {
            this.velocityY += CONSTANTS.GAMEPLAY.GRAVITY * deltaTime;
            this.y += this.velocityY * deltaTime;

            // Spin during jump (full 360° over the arc)
            this.jumpRotation += (Math.PI * 2) * deltaTime * 1.5;

            if (this.y > CONSTANTS.GAMEPLAY.GROUND_Y - this.height + this.groundOffset) {
                this.y = CONSTANTS.GAMEPLAY.GROUND_Y - this.height + this.groundOffset;

                this.velocityY = 0;
                this.isJumping = false;
                this.jumpRotation = 0;
            }
        }

        // Animation — only cycle frames while running (grounded)
        if (!this.isJumping) {
            this.animTimer += deltaTime;
            const frameDuration = 1 / this.config.fps;
            if (this.animTimer >= frameDuration) {
                this.animTimer %= frameDuration;
                this.currentFrame = (this.currentFrame + 1) % this.config.frameCount;
            }
        }
    }

    jump() {
        if (!this.isJumping) {
            this.velocityY = CONSTANTS.GAMEPLAY.JUMP_FORCE;
            this.isJumping = true;
            this.currentFrame = 0;
            this.animTimer = 0;
            this.jumpRotation = 0;
        }

    }

    render(ctx) {
        if (this.rocketMode) {
            const rocketAsset = window.game.assetManager.getAsset('rocket');
            if (rocketAsset) {
                // Draw rocket right below the character
                ctx.drawImage(rocketAsset, this.x + this.width / 2 - 30, this.y + this.height - 20, 60, 60);
            }
        }

        const sprite = this.isJumping && !this.rocketMode ? this.jumpSprite : this.runSprite;
        const columns = this.config.columns || this.config.frameCount;
        const col = this.currentFrame % columns;
        const row = Math.floor(this.currentFrame / columns);
        const frameX = col * this.config.frameWidth;
        const frameY = row * this.config.frameHeight;

        if (this.isJumping && this.jumpRotation !== 0 && !this.rocketMode) {
            // Rotate around the center of the character
            const centerX = this.x + this.width / 2;
            const centerY = this.y + this.height / 2;
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(this.jumpRotation);
            ctx.drawImage(
                sprite,
                frameX, frameY, this.config.frameWidth, this.config.frameHeight,
                -this.width / 2, -this.height / 2, this.width, this.height
            );
            ctx.restore();
        } else {
            ctx.drawImage(
                sprite,
                frameX, frameY, this.config.frameWidth, this.config.frameHeight,
                this.x, this.y, this.width, this.height
            );
        }
    }


}

class Obstacle extends Entity {
    constructor(x, y, width, height, sprite) {
        super(x, y, width, height, sprite);
    }
}

class Collectible extends Entity {
    constructor(x, y, width, height, sprite) {
        super(x, y, width, height, sprite);
    }
}

class RocketItem extends Entity {
    constructor(x, y, width, height, sprite) {
        super(x, y, width, height, sprite);
    }
}

class Projectile extends Entity {
    constructor(x, y, width, height, sprite) {
        super(x, y, width, height, sprite);
        this.speedBoost = 250; // Projectiles travel faster than obstacles
    }

    update(deltaTime, scrollSpeed) {
        const speed = (scrollSpeed || CONSTANTS.GAMEPLAY.BASE_SCROLL_SPEED) + this.speedBoost;
        this.x -= speed * deltaTime;
        
        // Simple rotation for the sword to make it look like it's flying
        this.rotation = (this.rotation || 0) + deltaTime * 10;

        if (this.x + this.width < -100) {
            this.active = false;
        }
    }

    render(ctx) {
        if (!this.sprite) return;

        // Sword warning if offscreen to the right
        if (this.x > CONSTANTS.LOGICAL_WIDTH && this.x < CONSTANTS.LOGICAL_WIDTH + 400) {
            ctx.save();
            ctx.fillStyle = 'rgba(239, 68, 68, 0.8)';
            ctx.font = 'bold 30px Outfit, sans-serif';
            ctx.textAlign = 'center';
            // Flash effect
            const alpha = 0.5 + Math.sin(Date.now() / 50) * 0.5;
            ctx.globalAlpha = alpha;
            ctx.fillText("!", CONSTANTS.LOGICAL_WIDTH - 30, this.y + this.height / 2);
            
            // Red indicator line
            ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
            ctx.fillRect(CONSTANTS.LOGICAL_WIDTH - 40, this.y, 40, this.height);
            ctx.restore();
        }

        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);
        ctx.drawImage(this.sprite, -this.width / 2, -this.height / 2, this.width, this.height);
        ctx.restore();
    }
}


class InputHandler {
    constructor(canvas) {
        this.canvas = canvas;
        this.jumpRequested = false;
        this.init();
    }

    init() {
        // Keyboard
        window.addEventListener('keydown', (e) => {
            const isJumpKey =
                e.code === 'Space' || e.key === ' ' ||
                e.code === 'ArrowUp' || e.key === 'ArrowUp' || e.key === 'Up';

            if (isJumpKey) {
                e.preventDefault();
                this.jumpRequested = true;
            }
        });




        // Mouse
        this.canvas.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.jumpRequested = true;
        });

        // Touch
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.jumpRequested = true;
        }, { passive: false });
    }

    consumeJumpRequest() {
        const requested = this.jumpRequested;
        this.jumpRequested = false;
        return requested;
    }
}

class ScoreManager {
    static STORAGE_KEY = 'runnerBestScore';

    static loadBestScore() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            const score = parseInt(stored, 10);
            return isNaN(score) ? 0 : score;
        } catch (e) {
            console.warn("Failed to read from LocalStorage:", e);
            return 0;
        }
    }

    static saveBestScore(score) {
        try {
            localStorage.setItem(this.STORAGE_KEY, score.toString());
        } catch (e) {
            console.warn("Failed to write to LocalStorage:", e);
        }
    }
}

class LeaderboardManager {
    static STORAGE_KEY = 'runnerGlobalLeaderboard';

    // Simulate a global leaderboard using LocalStorage with a different key.
    // In a real app, this would fetch from/post to a backend API.
    static async getTopScores() {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 300));

        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            let scores = stored ? JSON.parse(stored) : [];
            return scores.sort((a, b) => b.score - a.score).slice(0, 5);
        } catch (e) {
            console.error("Failed to load global leaderboard:", e);
            return [];
        }
    }

    static async submitScore(name, score) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));

        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            let scores = stored ? JSON.parse(stored) : [];
            scores.push({ name: name || "Anonymous", score: score, date: new Date().toISOString() });

            // Keep only top 100 entries to simulate a real DB limit
            scores.sort((a, b) => b.score - a.score);
            scores = scores.slice(0, 100);

            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(scores));
            return true;
        } catch (e) {
            console.error("Failed to submit score to global leaderboard:", e);
            return false;
        }
    }
}


class ConfigManager {


    static DEFAULT_CONFIG = {
        frameWidth: 256,
        frameHeight: 256,
        frameCount: 25,
        columns: 5,
        fps: 12,
        displayWidth: 120,
        displayHeight: 120,
        collisionBox: { x: 20, y: 15, width: 80, height: 100 }
    };



    static async loadCharacterConfig(path) {
        try {
            const response = await fetch(path);
            if (!response.ok) throw new Error(`Failed to load config: ${response.statusText}`);
            const config = await response.json();
            this.validate(config);
            return config;
        } catch (error) {
            console.warn("Falling back to default configuration. Note: fetch() may fail when opening index.html directly via file:// protocol.");
            return this.DEFAULT_CONFIG;
        }
    }


    static validate(config) {
        const requiredFields = ['frameWidth', 'frameHeight', 'frameCount', 'fps', 'displayWidth', 'displayHeight', 'collisionBox'];
        for (const field of requiredFields) {
            if (config[field] === undefined) throw new Error(`Missing required field: ${field}`);
        }

        const numericFields = ['frameWidth', 'frameHeight', 'frameCount', 'fps', 'displayWidth', 'displayHeight'];
        for (const field of numericFields) {
            if (typeof config[field] !== 'number' || config[field] <= 0) {
                throw new Error(`Field ${field} must be a positive number`);
            }
        }

        const cb = config.collisionBox;
        if (typeof cb !== 'object' || cb === null) throw new Error('collisionBox must be an object');
        const cbFields = ['x', 'y', 'width', 'height'];
        for (const field of cbFields) {
            if (typeof cb[field] !== 'number') throw new Error(`collisionBox.${field} must be a number`);
        }
    }
}

class AssetManager {
    constructor() {
        this.assets = new Map();
        this.placeholders = new Map();
        this.totalAssets = 0;
        this.loadedAssets = 0;
    }

    async loadImages(paths) {
        const loadPromises = Object.entries(paths).map(([key, path]) => this.loadImage(key, path));
        await Promise.all(loadPromises);
    }

    loadImage(key, path) {
        return new Promise((resolve) => {
            const img = new Image();
            img.src = path;
            img.onload = () => {
                this.assets.set(key, img);
                this.loadedAssets++;
                resolve();
            };
            img.onerror = () => {
                console.warn(`Failed to load asset: ${path}. Using placeholder.`);
                // We'll generate the placeholder later when dimensions are known or use defaults
                this.assets.set(key, this.getPlaceholder(key, 100, 100)); // Default size
                this.loadedAssets++;
                resolve();
            };
        });
    }

    getPlaceholder(label, width, height) {
        const cacheKey = `${label}_${width}_${height}`;
        if (this.placeholders.has(cacheKey)) return this.placeholders.get(cacheKey);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Magenta background for visibility
        ctx.fillStyle = '#ff00ff';
        ctx.fillRect(0, 0, width, height);

        // Border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(2, 2, width - 4, height - 4);

        // Text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('MISSING', width / 2, height / 2 - 5);
        ctx.fillText(label.substring(0, 10), width / 2, height / 2 + 10);

        const img = new Image();
        img.src = canvas.toDataURL();
        this.placeholders.set(cacheKey, img);
        return img;
    }

    getAsset(key) {
        return this.assets.get(key);
    }
}


class GameEngine {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.state = CONSTANTS.STATES.LOADING;
        this.lastTime = 0;
        this.deltaTime = 0;

        this.config = null;
        this.assetManager = new AssetManager();

        this.character = null;
        this.entities = [];
        this.particles = [];
        this.score = 0;
        this.bestScore = ScoreManager.loadBestScore();
        this.spawnTimer = 0;
        this.floorOffset = 0;
        this.currentSpeed = CONSTANTS.GAMEPLAY.BASE_SCROLL_SPEED;
        this.distanceTraveled = 0;
        this.survivalTimer = 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.screenShake = 0;
        this.isNewHighScore = false;
        this.globalScores = [];
        this.isSubmittingScore = false;

        this.floatingTexts = [];
        this.spawnQueue = [];
        this.currentPhase = 'WARMUP';
        this.stats = {
            nearMisses: 0,
            maxCombo: 0,
            orbsCollected: 0,
            obstaclesDestroyed: 0,
            distance: 0
        };
        this.pacingTimer = 0;
        this.isIntensityWave = false;

        this.inputHandler = new InputHandler(this.canvas);

        this.scale = 1;
        this.offsetX = 0;
        this.offsetY = 0;

        this.init();
    }




    async init() {
        console.log("Kukurun: Initialization starting...");
        // T-4.3 Responsive Scaling
        this.handleResize();
        window.addEventListener('resize', () => this.handleResize());

        // Start game loop immediately for loading animation
        requestAnimationFrame(this.gameLoop.bind(this));

        try {
            console.log("Kukurun: Loading character configuration from:", CONSTANTS.ASSET_PATHS.CHARACTER_CONFIG);
            // T-2.1 Load Config
            this.config = await ConfigManager.loadCharacterConfig(CONSTANTS.ASSET_PATHS.CHARACTER_CONFIG);
            console.log("Kukurun: Config loaded successfully.");

            // T-2.2 Load Assets
            console.log("Kukurun: Preloading all images...");
            const imagePaths = {
                characterRun: CONSTANTS.ASSET_PATHS.CHARACTER_RUN,
                characterJump: CONSTANTS.ASSET_PATHS.CHARACTER_JUMP,
                background: CONSTANTS.ASSET_PATHS.BACKGROUND,
                floor: CONSTANTS.ASSET_PATHS.FLOOR,
                obstacle: CONSTANTS.ASSET_PATHS.OBSTACLE,
                collectible: CONSTANTS.ASSET_PATHS.COLLECTIBLE,
                rocket: CONSTANTS.ASSET_PATHS.ROCKET,
                projectile: CONSTANTS.ASSET_PATHS.PROJECTILE
            };

            await this.assetManager.loadImages(imagePaths);
            console.log("Kukurun: Asset preloading complete.");

            // Initialization complete
            this.character = new Character(
                this.config,
                this.assetManager.getAsset('characterRun'),
                this.assetManager.getAsset('characterJump')
            );

            console.log("Kukurun: Character system initialized.");
            this.state = CONSTANTS.STATES.START;
            console.log("Kukurun: Transitioning to START state.");

            // Initial fetch of global scores
            LeaderboardManager.getTopScores().then(scores => {
                this.globalScores = scores;
                console.log("Kukurun: Global leaderboard updated.");
            }).catch(e => console.warn("Kukurun: Leaderboard fetch skipped.", e));

        } catch (error) {
            console.error("Kukurun: FATAL INIT ERROR:", error);
            this.showFatalError(error.message);
        }
    }


    showFatalError(message) {
        const overlay = document.getElementById('errorOverlay');
        const errorMsg = document.getElementById('errorMessage');
        if (overlay && errorMsg) {
            errorMsg.textContent = message;
            overlay.style.display = 'flex';
        }
        this.state = CONSTANTS.STATES.GAME_OVER; // Stop updates
    }

    handleResize() {
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        const windowRatio = windowWidth / windowHeight;
        const logicalRatio = CONSTANTS.LOGICAL_WIDTH / CONSTANTS.LOGICAL_HEIGHT;

        if (windowRatio > logicalRatio) {
            // Window is wider than game
            this.scale = windowHeight / CONSTANTS.LOGICAL_HEIGHT;
        } else {
            // Window is taller than game
            this.scale = windowWidth / CONSTANTS.LOGICAL_WIDTH;
        }

        this.canvas.width = CONSTANTS.LOGICAL_WIDTH * this.scale;
        this.canvas.height = CONSTANTS.LOGICAL_HEIGHT * this.scale;

        // CSS will handle centering if needed, or we could manually center here.
        // The current CSS already centers the canvas in the viewport.
    }


    gameLoop(timeStamp) {
        // Calculate delta time
        this.deltaTime = (timeStamp - this.lastTime) / 1000;
        this.lastTime = timeStamp;

        this.update(this.deltaTime);
        this.render();

        requestAnimationFrame(this.gameLoop.bind(this));
    }

    update(deltaTime) {
        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(deltaTime);
            if (!this.particles[i].active) this.particles.splice(i, 1);
        }

        // Update floating texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            this.floatingTexts[i].update(deltaTime);
            if (!this.floatingTexts[i].active) this.floatingTexts.splice(i, 1);
        }

        // Screen shake decay
        if (this.screenShake > 0) this.screenShake *= 0.92;
        if (this.screenShake < 0.5) this.screenShake = 0;

        if (this.state === CONSTANTS.STATES.START) {
            this.floorOffset += CONSTANTS.GAMEPLAY.BASE_SCROLL_SPEED * deltaTime * 0.3;
            this.character.update(deltaTime);
            if (this.inputHandler.consumeJumpRequest()) {
                this.restart();
            }
        } else if (this.state === CONSTANTS.STATES.PLAYING) {
            this.updateGameplay(deltaTime);
        } else if (this.state === CONSTANTS.STATES.GAME_OVER) {
            if (this.inputHandler.consumeJumpRequest()) {
                this.restart();
            }
        }
    }

    updateGameplay(deltaTime) {
        // 1. Difficulty & Pacing
        this.updateDifficulty();
        
        // 2. Input
        if (this.inputHandler.consumeJumpRequest()) {
            this.character.jump();
        }

        // 3. Movement
        const speedMult = this.character.rocketMode ? CONSTANTS.GAMEPLAY.ROCKET_SPEED_BOOST : 1.0;
        const targetSpeed = Math.min(
            CONSTANTS.GAMEPLAY.MAX_SCROLL_SPEED,
            CONSTANTS.GAMEPLAY.BASE_SCROLL_SPEED + this.distanceTraveled * CONSTANTS.GAMEPLAY.SPEED_RAMP_RATE / 1000
        ) * speedMult;
        
        this.currentSpeed = targetSpeed;
        const frameDistance = this.currentSpeed * deltaTime;
        this.distanceTraveled += frameDistance;
        this.stats.distance = Math.floor(this.distanceTraveled / 10);

        // Speed Lines Effect
        if (this.currentSpeed > 600) {
            if (Math.random() < 0.2) {
                this.particles.push(new Particle(
                    CONSTANTS.LOGICAL_WIDTH, 
                    Math.random() * CONSTANTS.LOGICAL_HEIGHT, 
                    'rgba(255,255,255,0.1)', 
                    'square'
                ));
                const p = this.particles[this.particles.length-1];
                p.vx = -this.currentSpeed * 1.5;
                p.vy = 0;
                p.size = 20 + Math.random() * 50;
            }
        }

        // 4. Survival Score
        this.survivalTimer += deltaTime;
        if (this.survivalTimer >= 1.0) {
            this.score += CONSTANTS.GAMEPLAY.SURVIVAL_POINTS_PER_SEC;
            this.survivalTimer -= 1.0;
        }

        // 5. Combo Management
        if (this.combo > 0) {
            this.comboTimer -= deltaTime;
            if (this.comboTimer <= 0) {
                this.combo = 0;
            }
        }

        // 6. Character
        this.character.update(deltaTime);
        if (this.character.rocketMode) {
            this.spawnParticles(this.character.x, this.character.y + this.character.height - 10, '#f97316', 2);
        }

        // 7. Entities & Collisions
        this.updateEntities(deltaTime);

        // 8. Spawning
        this.updateSpawning(deltaTime);

        // 9. Background
        this.floorOffset += frameDistance;
    }

    updateDifficulty() {
        const phases = CONSTANTS.GAMEPLAY.PHASES;
        let newPhase = 'WARMUP';
        for (const [key, phase] of Object.entries(phases)) {
            if (this.distanceTraveled >= phase.minDistance) {
                newPhase = key;
            }
        }
        
        if (newPhase !== this.currentPhase) {
            this.currentPhase = newPhase;
            this.addFloatingText(CONSTANTS.LOGICAL_WIDTH / 2, 100, phases[this.currentPhase].label, '#fbbf24', 40);
            this.screenShake = 10;
        }

        // Pacing (Intensity waves)
        this.pacingTimer += this.deltaTime;
        const cycleTime = this.isIntensityWave ? 15 : 10; // Intense for 15s, Calm for 10s
        if (this.pacingTimer > cycleTime) {
            this.pacingTimer = 0;
            this.isIntensityWave = !this.isIntensityWave;
            if (this.isIntensityWave) {
                this.addFloatingText(CONSTANTS.LOGICAL_WIDTH / 2, 150, "WAVE INTENSIFYING!", '#ef4444', 30);
            }
        }
    }

    updateEntities(deltaTime) {
        for (let i = this.entities.length - 1; i >= 0; i--) {
            const entity = this.entities[i];
            entity.update(deltaTime, this.currentSpeed);

            if (!entity.active) {
                this.entities.splice(i, 1);
                continue;
            }

            // Near Miss Logic
            if (!entity.nearMissTriggered && !this.character.rocketMode && (entity instanceof Obstacle || entity instanceof Projectile)) {
                const dist = this.getDistanceToCharacter(entity);
                if (dist < CONSTANTS.GAMEPLAY.NEAR_MISS_DISTANCE) {
                    this.triggerNearMiss(entity);
                }
            }

            // Collision detection
            if (this.checkCollision(this.character, entity)) {
                this.handleCollision(entity, i);
            }
        }
    }

    handleCollision(entity, index) {
        if (entity instanceof Obstacle || entity instanceof Projectile) {
            if (!this.character.rocketMode) {
                this.handleGameOver();
            } else {
                entity.active = false;
                this.stats.obstaclesDestroyed++;
                this.score += 100;
                this.screenShake = 5;
                this.spawnParticles(entity.x + entity.width / 2, entity.y + entity.height / 2, '#ef4444', 20);
                this.addFloatingText(entity.x, entity.y, "+100 SMASH", '#ef4444', 20);
            }
        } else if (entity instanceof RocketItem) {
            entity.active = false;
            this.character.rocketMode = true;
            this.character.rocketTimer = CONSTANTS.GAMEPLAY.ROCKET_DURATION;
            this.score += 250;
            this.screenShake = 10;
            this.spawnParticles(entity.x + entity.width / 2, entity.y + entity.height / 2, '#fbbf24', 30);
            this.addFloatingText(this.character.x, this.character.y - 40, "ROCKET MODE!", '#fbbf24', 35);
        } else if (entity instanceof Collectible) {
            entity.active = false;
            this.stats.orbsCollected++;
            this.combo++;
            this.comboTimer = CONSTANTS.GAMEPLAY.COMBO_TIMEOUT;
            this.stats.maxCombo = Math.max(this.stats.maxCombo, this.combo);
            
            const multiplier = 1 + (this.combo - 1) * CONSTANTS.GAMEPLAY.COMBO_MULTIPLIER_STEP;
            const points = Math.floor(CONSTANTS.GAMEPLAY.COLLECTIBLE_POINTS * multiplier);
            this.score += points;
            
            this.spawnParticles(entity.x + entity.width / 2, entity.y + entity.height / 2, '#38bdf8', 15, 'circle');
            
            if (this.combo % 5 === 0) {
                this.addFloatingText(this.character.x, this.character.y - 60, `COMBO X${this.combo}!`, '#38bdf8', 25);
            }
        }
    }

    updateSpawning(deltaTime) {
        // Process Spawn Queue
        if (this.spawnQueue.length > 0) {
            for (let i = this.spawnQueue.length - 1; i >= 0; i--) {
                this.spawnQueue[i].delay -= deltaTime;
                if (this.spawnQueue[i].delay <= 0) {
                    this.spawnFromQueue(this.spawnQueue[i]);
                    this.spawnQueue.splice(i, 1);
                }
            }
        }

        // If queue is empty and timer is up, pick next pattern
        if (this.spawnQueue.length === 0) {
            this.spawnTimer -= deltaTime;
            if (this.spawnTimer <= 0) {
                this.pickNextPattern();
                
                const speedFactor = this.currentSpeed / CONSTANTS.GAMEPLAY.BASE_SCROLL_SPEED;
                const phaseConfig = CONSTANTS.GAMEPLAY.PHASES[this.currentPhase];
                const intensityMult = this.isIntensityWave ? 0.6 : 1.0;
                
                const adjustedMin = (CONSTANTS.GAMEPLAY.MIN_SPAWN_TIME * phaseConfig.spawnRateMult * intensityMult) / speedFactor;
                const adjustedMax = (CONSTANTS.GAMEPLAY.MAX_SPAWN_TIME * phaseConfig.spawnRateMult * intensityMult) / speedFactor;
                
                this.spawnTimer = Math.random() * (adjustedMax - adjustedMin) + adjustedMin;
            }
        }
    }

    pickNextPattern() {
        const availablePatterns = CONSTANTS.GAMEPLAY.PATTERNS.filter(p => {
            const phaseKeys = Object.keys(CONSTANTS.GAMEPLAY.PHASES);
            return phaseKeys.indexOf(this.currentPhase) >= phaseKeys.indexOf(p.minPhase);
        });

        // Weighted random selection
        const totalWeight = availablePatterns.reduce((sum, p) => sum + p.weight, 0);
        let random = Math.random() * totalWeight;
        
        let selectedPattern = availablePatterns[0];
        for (const p of availablePatterns) {
            if (random < p.weight) {
                selectedPattern = p;
                break;
            }
            random -= p.weight;
        }

        // Add pattern items to queue
        selectedPattern.items.forEach(item => {
            this.spawnQueue.push({ ...item });
        });

        // Occasionally add a random orb or rocket if not in pattern
        if (Math.random() < 0.2) this.spawnQueue.push({ type: 'collectible', delay: 1.0, height: 'mid' });
        if (Math.random() < 0.05) this.spawnQueue.push({ type: 'rocket', delay: 2.0 });
    }

    spawnFromQueue(item) {
        const x = CONSTANTS.LOGICAL_WIDTH + 50;
        const offset = this.character ? this.character.groundOffset : 0;

        switch (item.type) {
            case 'obstacle':
                const sizes = CONSTANTS.GAMEPLAY.OBSTACLE_SIZES;
                const pick = sizes[0];
                const yObs = CONSTANTS.GAMEPLAY.GROUND_Y - pick.h + offset;
                this.entities.push(new Obstacle(x, yObs, pick.w, pick.h, this.assetManager.getAsset('obstacle')));
                break;
            case 'sword':
                const ySword = this.getSwordY(item.height);
                this.entities.push(new Projectile(x, ySword, 60, 60, this.assetManager.getAsset('projectile')));
                break;
            case 'collectible':
                const baseHeight = item.height === 'high' ? -200 : (item.height === 'mid' ? -120 : -40);
                const yColl = CONSTANTS.GAMEPLAY.GROUND_Y + baseHeight + offset;
                this.entities.push(new Collectible(x, yColl, 40, 40, this.assetManager.getAsset('collectible')));
                break;
            case 'rocket':
                this.entities.push(new RocketItem(x, CONSTANTS.GAMEPLAY.GROUND_Y - 140, 50, 50, this.assetManager.getAsset('rocket')));
                break;
        }
    }

    getSwordY(height) {
        const offset = this.character ? this.character.groundOffset : 0;
        if (height === 'low') return CONSTANTS.GAMEPLAY.GROUND_Y - 60 + offset;
        if (height === 'mid') return CONSTANTS.GAMEPLAY.GROUND_Y - 130 + offset;
        return CONSTANTS.GAMEPLAY.GROUND_Y - 200 + offset;
    }

    getDistanceToCharacter(entity) {
        const charRect = this.character.getCollisionRect();
        const entRect = entity.getCollisionRect();
        
        const dx = (charRect.x + charRect.width / 2) - (entRect.x + entRect.width / 2);
        const dy = (charRect.y + charRect.height / 2) - (entRect.y + entRect.height / 2);
        return Math.sqrt(dx * dx + dy * dy);
    }

    triggerNearMiss(entity) {
        entity.nearMissTriggered = true;
        this.stats.nearMisses++;
        this.score += CONSTANTS.GAMEPLAY.NEAR_MISS_POINTS;
        this.addFloatingText(this.character.x, this.character.y - 30, "NEAR MISS!", '#fbbf24', 20);
        this.screenShake = 3;
        // Small speed lines effect could go here
    }

    addFloatingText(x, y, text, color, size) {
        this.floatingTexts.push(new FloatingText(x, y, text, color, size));
    }

    spawnParticles(x, y, color, count, type = 'square') {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color, type));
        }
    }

    async handleGameOver() {
        this.state = CONSTANTS.STATES.GAME_OVER;
        this.screenShake = 15;
        // Death particles
        if (this.character) {
            this.spawnParticles(this.character.x + this.character.width / 2, this.character.y + this.character.height / 2, '#ef4444', 25);
        }

        this.isNewHighScore = this.score > this.bestScore;
        if (this.isNewHighScore) {
            this.bestScore = this.score;
            ScoreManager.saveBestScore(this.bestScore);

            // For global leaderboard, ask for name if it's a significant score
            const playerName = prompt("New High Score! Enter your name for the leaderboard:", "Player");
            this.isSubmittingScore = true;
            await LeaderboardManager.submitScore(playerName, this.score);
            this.isSubmittingScore = false;
        }

        // Fetch top scores to display
        this.globalScores = await LeaderboardManager.getTopScores();
    }

    restart() {
        this.entities = [];
        this.particles = [];
        this.floatingTexts = [];
        this.spawnQueue = [];
        this.score = 0;
        this.spawnTimer = 0;
        this.floorOffset = 0;
        this.currentSpeed = CONSTANTS.GAMEPLAY.BASE_SCROLL_SPEED;
        this.distanceTraveled = 0;
        this.survivalTimer = 0;
        this.combo = 0;
        this.comboTimer = 0;
        this.screenShake = 0;
        this.isNewHighScore = false;
        this.currentPhase = 'WARMUP';
        this.pacingTimer = 0;
        this.isIntensityWave = false;
        this.stats = {
            nearMisses: 0,
            maxCombo: 0,
            orbsCollected: 0,
            obstaclesDestroyed: 0,
            distance: 0
        };

        this.character.rocketMode = false;
        this.character.rocketTimer = 0;
        this.character.y = CONSTANTS.GAMEPLAY.GROUND_Y - this.character.height + this.character.groundOffset;
        this.character.velocityY = 0;
        this.character.isJumping = false;
        this.character.jumpRotation = 0;
        this.state = CONSTANTS.STATES.PLAYING;
    }


    checkCollision(a, b) {
        const r1 = a.getCollisionRect();
        const r2 = b.getCollisionRect();
        return r1.x < r2.x + r2.width &&
            r1.x + r1.width > r2.x &&
            r1.y < r2.y + r2.height &&
            r1.y + r1.height > r2.y;
    }

    spawnEntity() {
        const rand = Math.random();
        const x = CONSTANTS.LOGICAL_WIDTH + 20;

        if (rand > 0.95) {
            // 5% chance for a Rocket powerup
            const size = 50;
            const y = CONSTANTS.GAMEPLAY.GROUND_Y - 120;
            const sprite = this.assetManager.getAsset('rocket');
            this.entities.push(new RocketItem(x, y, size, size, sprite));
        } else if (rand > 0.75) {
            const size = 40;
            const offset = this.character ? this.character.groundOffset : 0;
            // Collectibles at varying heights, adjusted for ground offset
            const heights = [
                CONSTANTS.GAMEPLAY.GROUND_Y - size + offset,
                CONSTANTS.GAMEPLAY.GROUND_Y - 100 + offset,
                CONSTANTS.GAMEPLAY.GROUND_Y - 160 + offset
            ];
            const y = heights[Math.floor(Math.random() * heights.length)];
            const sprite = this.assetManager.getAsset('collectible');
            this.entities.push(new Collectible(x, y, size, size, sprite));
        } else if (rand > 0.25) {
            // Spawn Projectile (Sword)
            const size = 60;
            // Projectiles come at chest height or head height
            const y = CONSTANTS.GAMEPLAY.GROUND_Y - 100 - Math.random() * 80;
            const sprite = this.assetManager.getAsset('projectile');
            this.entities.push(new Projectile(x, y, size, size, sprite));
        } else {
            // Pick a random obstacle size for variety
            const sizes = CONSTANTS.GAMEPLAY.OBSTACLE_SIZES;
            const pick = sizes[Math.floor(Math.random() * sizes.length)];
            const offset = this.character ? this.character.groundOffset : 0;
            const y = CONSTANTS.GAMEPLAY.GROUND_Y - pick.h + offset;
            const sprite = this.assetManager.getAsset('obstacle');
            this.entities.push(new Obstacle(x, y, pick.w, pick.h, sprite));
        }
    }


    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();
        this.ctx.scale(this.scale, this.scale);

        // Apply screen shake
        if (this.screenShake > 0) {
            const shakeX = (Math.random() - 0.5) * this.screenShake;
            const shakeY = (Math.random() - 0.5) * this.screenShake;
            this.ctx.translate(shakeX, shakeY);
        }

        if (this.state === CONSTANTS.STATES.LOADING) {
            this.renderLoading();
        } else if (this.state === CONSTANTS.STATES.START) {
            this.renderStart();
        } else {
            this.renderGameplay();
        }

        this.ctx.restore();
    }

    renderStart() {
        // Draw Background
        const bg = this.assetManager.getAsset('background');
        if (bg) {
            this.ctx.drawImage(bg, 0, 0, CONSTANTS.LOGICAL_WIDTH, CONSTANTS.LOGICAL_HEIGHT);
        } else {
            this.ctx.fillStyle = '#1e293b';
            this.ctx.fillRect(0, 0, CONSTANTS.LOGICAL_WIDTH, CONSTANTS.LOGICAL_HEIGHT);
        }

        // Draw Floor (scrolling slowly)
        const floor = this.assetManager.getAsset('floor');
        if (floor) {
            const floorHeight = CONSTANTS.LOGICAL_HEIGHT - CONSTANTS.GAMEPLAY.GROUND_Y;
            const floorWidth = floor.width ? (floor.width / floor.height) * floorHeight : floorHeight;
            const offset = this.floorOffset % floorWidth;
            const numTiles = Math.ceil(CONSTANTS.LOGICAL_WIDTH / floorWidth) + 1;
            for (let i = 0; i < numTiles; i++) {
                this.ctx.drawImage(floor, i * floorWidth - offset, CONSTANTS.GAMEPLAY.GROUND_Y, floorWidth, floorHeight);
            }
        }

        // Draw Character
        if (this.character) {
            this.character.render(this.ctx);
        }

        // Draw Title overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        this.ctx.fillRect(0, 0, CONSTANTS.LOGICAL_WIDTH, CONSTANTS.LOGICAL_HEIGHT);

        this.ctx.fillStyle = '#38bdf8';
        this.ctx.font = 'bold 80px Outfit, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('KUKURUN', CONSTANTS.LOGICAL_WIDTH / 2, CONSTANTS.LOGICAL_HEIGHT / 2 - 40);

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 24px Outfit, sans-serif';

        // Blink effect for start text
        if (Math.floor(Date.now() / 500) % 2 === 0) {
            this.ctx.fillText('Press SPACE or CLICK to Start', CONSTANTS.LOGICAL_WIDTH / 2, CONSTANTS.LOGICAL_HEIGHT / 2 + 30);
        }
    }

    renderGameplay() {
        // Draw Background
        const bg = this.assetManager.getAsset('background');
        if (bg) {
            this.ctx.drawImage(bg, 0, 0, CONSTANTS.LOGICAL_WIDTH, CONSTANTS.LOGICAL_HEIGHT);
        } else {
            this.ctx.fillStyle = '#1e293b';
            this.ctx.fillRect(0, 0, CONSTANTS.LOGICAL_WIDTH, CONSTANTS.LOGICAL_HEIGHT);
        }

        // Draw Floor (scrolling)
        const floor = this.assetManager.getAsset('floor');
        if (floor) {
            const floorHeight = CONSTANTS.LOGICAL_HEIGHT - CONSTANTS.GAMEPLAY.GROUND_Y;
            // Scale floor width to maintain aspect ratio relative to its display height
            const floorWidth = floor.width ? (floor.width / floor.height) * floorHeight : floorHeight;
            const offset = this.floorOffset % floorWidth;
            const numTiles = Math.ceil(CONSTANTS.LOGICAL_WIDTH / floorWidth) + 1;

            for (let i = 0; i < numTiles; i++) {
                this.ctx.drawImage(floor, i * floorWidth - offset, CONSTANTS.GAMEPLAY.GROUND_Y, floorWidth, floorHeight);
            }
        } else {
            this.ctx.fillStyle = '#334155';
            this.ctx.fillRect(0, CONSTANTS.GAMEPLAY.GROUND_Y, CONSTANTS.LOGICAL_WIDTH, CONSTANTS.LOGICAL_HEIGHT - CONSTANTS.GAMEPLAY.GROUND_Y);
        }

        // Draw Entities
        for (const entity of this.entities) {
            entity.render(this.ctx);
        }

        // Draw Particles
        for (const p of this.particles) {
            p.render(this.ctx);
        }

        // Draw Character
        if (this.character) {
            this.character.render(this.ctx);
        }

        // --- HUD ---
        this.renderHUD();

        if (this.state === CONSTANTS.STATES.GAME_OVER) {
            this.renderGameOver();
        }
    }

    renderHUD() {
        const ctx = this.ctx;

        // --- Left Side: Stats & Combo ---
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px Outfit, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`Score: ${this.score}`, 20, 16);

        // Combo Bar
        if (this.combo > 1) {
            const barW = 150, barH = 10;
            const barX = 20, barY = 55;
            const ratio = this.comboTimer / CONSTANTS.GAMEPLAY.COMBO_TIMEOUT;
            
            ctx.fillStyle = 'rgba(255,255,255,0.2)';
            ctx.fillRect(barX, barY, barW, barH);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(barX, barY, barW * ratio, barH);
            
            ctx.font = 'bold 22px Outfit, sans-serif';
            ctx.fillText(`COMBO X${this.combo}`, 20, 70);
        }

        // --- Center: Phase Label ---
        ctx.textAlign = 'center';
        ctx.font = 'bold 18px Outfit, sans-serif';
        ctx.fillStyle = this.isIntensityWave ? '#ef4444' : '#94a3b8';
        ctx.fillText(CONSTANTS.GAMEPLAY.PHASES[this.currentPhase].label + (this.isIntensityWave ? " !!!" : ""), CONSTANTS.LOGICAL_WIDTH / 2, 20);

        // --- Right Side: Speed & Near Misses ---
        const speedPercent = Math.floor((this.currentSpeed / CONSTANTS.GAMEPLAY.MAX_SCROLL_SPEED) * 100);
        ctx.textAlign = 'right';
        ctx.font = 'bold 18px Outfit, sans-serif';
        ctx.fillStyle = speedPercent > 70 ? '#ef4444' : speedPercent > 40 ? '#fbbf24' : '#38bdf8';
        ctx.fillText(`Speed: ${speedPercent}%`, CONSTANTS.LOGICAL_WIDTH - 20, 18);

        // Speed bar
        const sBarW = 120, sBarH = 6;
        const sBarX = CONSTANTS.LOGICAL_WIDTH - 20 - sBarW;
        const sBarY = 40;
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(sBarX, sBarY, sBarW, sBarH);
        ctx.fillStyle = speedPercent > 70 ? '#ef4444' : speedPercent > 40 ? '#fbbf24' : '#38bdf8';
        ctx.fillRect(sBarX, sBarY, sBarW * (Math.min(100, speedPercent) / 100), sBarH);

        // Near Misses
        if (this.stats.nearMisses > 0) {
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 16px Outfit, sans-serif';
            ctx.fillText(`Near Misses: ${this.stats.nearMisses}`, CONSTANTS.LOGICAL_WIDTH - 20, 55);
        }

        // --- Global Leaderboard (Top Right) ---
        this.renderGlobalLeaderboard(CONSTANTS.LOGICAL_WIDTH - 20, 80, 'right');

        // --- Floating Text & Particles ---
        this.floatingTexts.forEach(ft => ft.render(ctx));

        // --- Rocket Timer ---
        if (this.character.rocketMode) {
            const rRatio = this.character.rocketTimer / CONSTANTS.GAMEPLAY.ROCKET_DURATION;
            ctx.fillStyle = 'rgba(251, 191, 36, 0.3)';
            ctx.fillRect(CONSTANTS.LOGICAL_WIDTH / 2 - 100, CONSTANTS.LOGICAL_HEIGHT - 30, 200, 15);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(CONSTANTS.LOGICAL_WIDTH / 2 - 100, CONSTANTS.LOGICAL_HEIGHT - 30, 200 * rRatio, 15);
            ctx.font = 'bold 14px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText("ROCKET POWER", CONSTANTS.LOGICAL_WIDTH / 2, CONSTANTS.LOGICAL_HEIGHT - 35);
        }
    }

    renderGlobalLeaderboard(x, y, align = 'center') {
        const ctx = this.ctx;
        const boxW = 200;
        const entryHeight = 22;
        const padding = 10;

        ctx.save();

        // Alignment logic
        let startX = x;
        if (align === 'right') startX = x - boxW;
        else if (align === 'center') startX = x - boxW / 2;

        // Background box
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fillRect(startX, y, boxW, 30 + (Math.max(1, this.globalScores.length) * entryHeight));
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.strokeRect(startX, y, boxW, 30 + (Math.max(1, this.globalScores.length) * entryHeight));

        // Header
        ctx.textAlign = 'center';
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 14px Outfit, sans-serif';
        ctx.fillText('GLOBAL TOP 5', startX + boxW / 2, y + 18);

        // Scores
        ctx.font = '13px Outfit, sans-serif';
        if (this.globalScores.length === 0) {
            ctx.fillStyle = '#94a3b8';
            ctx.fillText(this.isSubmittingScore ? 'Updating...' : 'Loading...', startX + boxW / 2, y + 42);
        } else {
            this.globalScores.forEach((entry, index) => {
                const entryY = y + 42 + (index * entryHeight);

                ctx.textAlign = 'left';
                ctx.fillStyle = '#f8fafc';
                ctx.fillText(`${index + 1}. ${entry.name}`, startX + 10, entryY);

                ctx.textAlign = 'right';
                ctx.fillStyle = '#fbbf24';
                ctx.fillText(entry.score.toString(), startX + boxW - 10, entryY);
            });
        }

        ctx.restore();
    }

    renderGameOver() {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
        ctx.fillRect(0, 0, CONSTANTS.LOGICAL_WIDTH, CONSTANTS.LOGICAL_HEIGHT);

        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 64px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('RUN OVER', CONSTANTS.LOGICAL_WIDTH / 2, 100);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 32px Outfit, sans-serif';
        ctx.fillText(`Final Score: ${this.score}`, CONSTANTS.LOGICAL_WIDTH / 2, 160);

        if (this.isNewHighScore) {
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 20px Outfit, sans-serif';
            ctx.fillText('✨ NEW PERSONAL BEST! ✨', CONSTANTS.LOGICAL_WIDTH / 2, 190);
        }

        // Stats Summary
        ctx.fillStyle = '#94a3b8';
        ctx.font = '18px Outfit, sans-serif';
        const statsY = 240;
        ctx.fillText(`Distance: ${this.stats.distance}m  |  Max Combo: x${this.stats.maxCombo}`, CONSTANTS.LOGICAL_WIDTH / 2, statsY);
        ctx.fillText(`Near Misses: ${this.stats.nearMisses}  |  Orbs: ${this.stats.orbsCollected}`, CONSTANTS.LOGICAL_WIDTH / 2, statsY + 30);
        ctx.fillText(`Phase Reached: ${this.currentPhase}`, CONSTANTS.LOGICAL_WIDTH / 2, statsY + 60);

        // Render Leaderboard
        this.renderGlobalLeaderboard(CONSTANTS.LOGICAL_WIDTH / 2, 340, 'center');

        ctx.textAlign = 'center';
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 24px Outfit, sans-serif';
        // Pulse effect for restart text
        const alpha = 0.5 + Math.sin(Date.now() / 200) * 0.5;
        ctx.globalAlpha = alpha;
        ctx.fillText('TAP or SPACE to TRY AGAIN', CONSTANTS.LOGICAL_WIDTH / 2, CONSTANTS.LOGICAL_HEIGHT - 60);
        ctx.globalAlpha = 1.0;
    }



    renderLoading() {
        this.ctx.fillStyle = '#1e293b';
        this.ctx.fillRect(0, 0, CONSTANTS.LOGICAL_WIDTH, CONSTANTS.LOGICAL_HEIGHT);

        this.ctx.fillStyle = '#38bdf8';
        this.ctx.font = 'bold 40px Outfit, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('Loading...', CONSTANTS.LOGICAL_WIDTH / 2, CONSTANTS.LOGICAL_HEIGHT / 2);
    }
}

// Initialize the game when the DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
    window.game = new GameEngine();
});
