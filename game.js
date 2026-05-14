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
        CHARACTER_CONFIG: 'assets/character/config.json',
        CHARACTER_RUN: 'assets/character/run.png',
        CHARACTER_JUMP: 'assets/character/jump.png',
        BACKGROUND: 'assets/backgrounds/Preview 1.png',
        FLOOR: 'assets/backgrounds/fl2.png',
        OBSTACLE: 'assets/obstacles/laser3.png',
        COLLECTIBLE: 'assets/collectibles/obb2.png',
        ROCKET: 'assets/collectibles/rocket.png',
        PROJECTILE: 'assets/projectiles/sword.png'
    },

    GAMEPLAY: {
        GRAVITY: 2500,
        JUMP_FORCE: -950,
        GROUND_Y: 480,
        BASE_SCROLL_SPEED: 300,
        MAX_SCROLL_SPEED: 800,
        SPEED_RAMP_RATE: 8,
        MIN_SPAWN_TIME: 0.8,
        MAX_SPAWN_TIME: 2.2,
        COLLECTIBLE_POINTS: 10,
        SURVIVAL_POINTS_PER_SEC: 1,
        COMBO_MULTIPLIER: 1.5,
        COMBO_TIMEOUT: 3.0,
        ROCKET_DURATION: 5.0,
        OBSTACLE_SIZES: [
            // { w: 45, h: 45 },
            // { w: 50, h: 70 },
            { w: 90, h: 90 }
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
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 300;
        this.vy = (Math.random() - 1) * 250;
        this.life = 0.6 + Math.random() * 0.4;
        this.maxLife = this.life;
        this.size = 3 + Math.random() * 5;
        this.color = color;
        this.active = true;
    }

    update(deltaTime) {
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        this.vy += 400 * deltaTime;
        this.life -= deltaTime;
        if (this.life <= 0) this.active = false;
    }

    render(ctx) {
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
        ctx.globalAlpha = 1;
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

        this.inputHandler = new InputHandler(this.canvas);

        this.scale = 1;
        this.offsetX = 0;
        this.offsetY = 0;

        this.init();
    }




    async init() {
        // T-4.3 Responsive Scaling
        this.handleResize();
        window.addEventListener('resize', () => this.handleResize());

        // Start game loop immediately for loading animation
        requestAnimationFrame(this.gameLoop.bind(this));


        try {
            // T-2.1 Load Config
            this.config = await ConfigManager.loadCharacterConfig(CONSTANTS.ASSET_PATHS.CHARACTER_CONFIG);

            // T-2.2 Load Assets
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

            // Initialization complete
            this.character = new Character(
                this.config,
                this.assetManager.getAsset('characterRun'),
                this.assetManager.getAsset('characterJump')
            );

            console.log("Game Engine Initialized Successfully");
            this.state = CONSTANTS.STATES.START;

            // Initial fetch of global scores
            LeaderboardManager.getTopScores().then(scores => {
                this.globalScores = scores;
            });
        } catch (error) {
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
        // Update particles always (even during game over for death particles)
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(deltaTime);
            if (!this.particles[i].active) this.particles.splice(i, 1);
        }

        // Screen shake decay
        if (this.screenShake > 0) this.screenShake *= 0.9;
        if (this.screenShake < 0.5) this.screenShake = 0;

        if (this.state === CONSTANTS.STATES.START) {
            // Slow background scroll effect while on start screen
            this.floorOffset += CONSTANTS.GAMEPLAY.BASE_SCROLL_SPEED * deltaTime * 0.3;
            // Only update character animation
            this.character.update(deltaTime);
            if (this.inputHandler.consumeJumpRequest()) {
                this.restart(); // Using restart logic to properly set up game start
            }
        } else if (this.state === CONSTANTS.STATES.PLAYING) {
            // Consume jump input
            if (this.inputHandler.consumeJumpRequest()) {
                this.character.jump();
            }

            // Progressive difficulty: speed ramps up over time
            this.currentSpeed = Math.min(
                CONSTANTS.GAMEPLAY.MAX_SCROLL_SPEED,
                CONSTANTS.GAMEPLAY.BASE_SCROLL_SPEED + this.distanceTraveled * CONSTANTS.GAMEPLAY.SPEED_RAMP_RATE / 1000
            );
            this.distanceTraveled += this.currentSpeed * deltaTime;

            // Survival score
            this.survivalTimer += deltaTime;
            if (this.survivalTimer >= 1.0) {
                this.score += CONSTANTS.GAMEPLAY.SURVIVAL_POINTS_PER_SEC;
                this.survivalTimer -= 1.0;
            }

            // Combo timeout
            if (this.combo > 0) {
                this.comboTimer -= deltaTime;
                if (this.comboTimer <= 0) {
                    this.combo = 0;
                }
            }

            // Update character
            this.character.update(deltaTime);
            if (this.character.rocketMode) {
                // Rocket trail particles
                this.spawnParticles(this.character.x, this.character.y + this.character.height - 10, '#f97316', 2);
            }

            // Update entities
            for (let i = this.entities.length - 1; i >= 0; i--) {
                const entity = this.entities[i];
                entity.update(deltaTime, this.currentSpeed);

                if (!entity.active) {
                    this.entities.splice(i, 1);
                    continue;
                }

                // Collision detection
                if (this.checkCollision(this.character, entity)) {
                    if (entity instanceof Obstacle || entity instanceof Projectile) {
                        if (!this.character.rocketMode) {
                            this.handleGameOver();
                        } else {
                            // Rocket destroys obstacles!
                            entity.active = false;
                            this.score += 50;
                            this.spawnParticles(entity.x + entity.width / 2, entity.y + entity.height / 2, '#ef4444', 15);
                        }
                    } else if (entity instanceof RocketItem) {
                        entity.active = false;
                        this.character.rocketMode = true;
                        this.character.rocketTimer = CONSTANTS.GAMEPLAY.ROCKET_DURATION;
                        this.score += 100;
                        this.spawnParticles(entity.x + entity.width / 2, entity.y + entity.height / 2, '#fbbf24', 25);
                    } else if (entity instanceof Collectible) {
                        entity.active = false;
                        this.combo++;
                        this.comboTimer = CONSTANTS.GAMEPLAY.COMBO_TIMEOUT;
                        const multiplier = 1 + (this.combo - 1) * (CONSTANTS.GAMEPLAY.COMBO_MULTIPLIER - 1);
                        const points = Math.floor(CONSTANTS.GAMEPLAY.COLLECTIBLE_POINTS * multiplier);
                        this.score += points;
                        // Spawn collect particles
                        this.spawnParticles(entity.x + entity.width / 2, entity.y + entity.height / 2, '#38bdf8', 12);
                    }
                }
            }

            // Floor scrolling at current speed
            this.floorOffset += this.currentSpeed * deltaTime;

            // Spawning — intervals shrink as speed increases
            const speedFactor = this.currentSpeed / CONSTANTS.GAMEPLAY.BASE_SCROLL_SPEED;
            const adjustedMin = CONSTANTS.GAMEPLAY.MIN_SPAWN_TIME / speedFactor;
            const adjustedMax = CONSTANTS.GAMEPLAY.MAX_SPAWN_TIME / speedFactor;
            this.spawnTimer -= deltaTime;
            if (this.spawnTimer <= 0) {
                this.spawnEntity();
                this.spawnTimer = Math.random() * (adjustedMax - adjustedMin) + adjustedMin;
            }
        } else if (this.state === CONSTANTS.STATES.GAME_OVER) {
            if (this.inputHandler.consumeJumpRequest()) {
                this.restart();
            }
        }
    }

    spawnParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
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

        // Score (top left)
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 26px Outfit, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`Score: ${this.score}`, 20, 16);

        // Speed indicator (top right)
        const speedPercent = Math.floor((this.currentSpeed / CONSTANTS.GAMEPLAY.MAX_SCROLL_SPEED) * 100);
        ctx.textAlign = 'right';
        ctx.font = 'bold 18px Outfit, sans-serif';
        ctx.fillStyle = speedPercent > 70 ? '#ef4444' : speedPercent > 40 ? '#fbbf24' : '#38bdf8';
        ctx.fillText(`Speed: ${speedPercent}%`, CONSTANTS.LOGICAL_WIDTH - 20, 18);

        // Speed bar
        const barW = 120, barH = 6;
        const barX = CONSTANTS.LOGICAL_WIDTH - 20 - barW;
        const barY = 40;
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(barX, barY, barW, barH);
        ctx.fillStyle = speedPercent > 70 ? '#ef4444' : speedPercent > 40 ? '#fbbf24' : '#38bdf8';
        ctx.fillRect(barX, barY, barW * (speedPercent / 100), barH);

        // Combo display
        if (this.combo > 1) {
            ctx.textAlign = 'left';
            ctx.font = 'bold 20px Outfit, sans-serif';
            ctx.fillStyle = '#fbbf24';
            const comboAlpha = Math.min(1, this.comboTimer / 0.5);
            ctx.globalAlpha = comboAlpha;
            ctx.fillText(`Combo x${this.combo}!`, 20, 48);
            ctx.globalAlpha = 1;
        }

        // --- Live Global Leaderboard (Top Right) ---
        this.renderGlobalLeaderboard(CONSTANTS.LOGICAL_WIDTH - 20, 60, 'right');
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
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, CONSTANTS.LOGICAL_WIDTH, CONSTANTS.LOGICAL_HEIGHT);

        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 54px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('GAME OVER', CONSTANTS.LOGICAL_WIDTH / 2, 70);

        if (this.isNewHighScore) {
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 24px Outfit, sans-serif';
            ctx.fillText('🏆 NEW PERSONAL BEST! 🏆', CONSTANTS.LOGICAL_WIDTH / 2, 120);
        }

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px Outfit, sans-serif';
        ctx.fillText(`Your Score: ${this.score}`, CONSTANTS.LOGICAL_WIDTH / 2, 160);

        // Render Leaderboard in the middle for Game Over
        this.renderGlobalLeaderboard(CONSTANTS.LOGICAL_WIDTH / 2, 210, 'center');

        ctx.textAlign = 'center';
        ctx.fillStyle = '#38bdf8';
        ctx.font = '22px Outfit, sans-serif';
        ctx.fillText('Tap or Press Space to Restart', CONSTANTS.LOGICAL_WIDTH / 2, CONSTANTS.LOGICAL_HEIGHT - 60);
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
