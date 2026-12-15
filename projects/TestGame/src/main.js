
import Phaser from 'phaser';

const GAME_WIDTH = 800;
const GAME_HEIGHT = 720;
const UI_HEIGHT = 120;
const RADIUS = 60;
const START_X = GAME_WIDTH / 2;
const START_Y = UI_HEIGHT + (GAME_HEIGHT - UI_HEIGHT) / 2;
const DOUBLE_TAP_MS = 300;
const FLICK_SAMPLE_MS = 120;
const FLICK_SENSITIVITY = 1.2;
const MAX_SPEED = 1400;
const DECELERATION = 900;
const STOP_SPEED = 8;

class TestScene extends Phaser.Scene {
  constructor() {
    super('TestScene');
  }

  create() {
    this.cameras.main.setBackgroundColor('#101830');

    // Header bar (button area) and play area are separate so they never overlap
    this.add.rectangle(0, 0, GAME_WIDTH, UI_HEIGHT, 0x0b1124).setOrigin(0, 0);
    this.add
      .rectangle(0, UI_HEIGHT, GAME_WIDTH, GAME_HEIGHT - UI_HEIGHT, 0x16224a)
      .setOrigin(0, 0);

    const circle = this.add.circle(
      START_X,
      START_Y,
      RADIUS,
      0xffffff
    );
    this.circle = circle;
    this.circleVelocity = { x: 0, y: 0 };

    circle.setInteractive({ useHandCursor: true });
    this.input.setDraggable(circle);

    let dragged = false;
    let dragSamples = [];
    const addDragSample = (pointer) => {
      const time = pointer.event?.timeStamp ?? this.time.now;
      dragSamples.push({ x: pointer.x, y: pointer.y, time });
      dragSamples = dragSamples.filter(
        (sample) => time - sample.time <= FLICK_SAMPLE_MS
      );
    };

    circle.on('pointerdown', (pointer) => {
      dragged = false;
      dragSamples = [
        {
          x: pointer.x,
          y: pointer.y,
          time: pointer.event?.timeStamp ?? this.time.now
        }
      ];
    });

    circle.on('dragstart', (pointer) => {
      dragged = true;
      this.circleVelocity.x = 0;
      this.circleVelocity.y = 0;
      dragSamples = [];
      addDragSample(pointer);
    });

    circle.on('drag', (pointer, dragX, dragY) => {
      circle.setPosition(
        Phaser.Math.Clamp(dragX, RADIUS, GAME_WIDTH - RADIUS),
        Phaser.Math.Clamp(dragY, UI_HEIGHT + RADIUS, GAME_HEIGHT - RADIUS)
      );
      addDragSample(pointer);
    });

    circle.on('pointerup', (pointer) => {
      if (dragged) {
        addDragSample(pointer);
        if (dragSamples.length >= 2) {
          const firstSample = dragSamples[0];
          const lastSample = dragSamples[dragSamples.length - 1];
          const elapsed = (lastSample.time - firstSample.time) / 1000;
          if (elapsed > 0) {
            const velocityX =
              ((lastSample.x - firstSample.x) / elapsed) * FLICK_SENSITIVITY;
            const velocityY =
              ((lastSample.y - firstSample.y) / elapsed) * FLICK_SENSITIVITY;
            const speed = Math.hypot(velocityX, velocityY);
            const scale = speed > MAX_SPEED ? MAX_SPEED / speed : 1;
            this.circleVelocity.x = velocityX * scale;
            this.circleVelocity.y = velocityY * scale;
          }
        }
        return;
      }

      const color = Phaser.Display.Color.RandomRGB();
      circle.setFillStyle(color.color);
    });

    const reset = () => {
      circle.setPosition(START_X, START_Y);
      circle.setFillStyle(0xffffff);
      this.circleVelocity.x = 0;
      this.circleVelocity.y = 0;
    };

    const resetButton = this.add
      .text(GAME_WIDTH / 2, UI_HEIGHT / 2, 'Reset', {
        fontFamily: 'sans-serif',
        fontSize: '48px',
        color: '#ffffff',
        backgroundColor: '#3355aa',
        fixedWidth: 280,
        fixedHeight: 84,
        align: 'center',
        padding: { y: 16 }
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    resetButton.on('pointerup', reset);

    // Double tap on the empty play area resets
    let lastTap = 0;
    this.input.on('pointerdown', (pointer, over) => {
      if (over.length > 0) {
        return;
      }
      if (pointer.event.timeStamp - lastTap < DOUBLE_TAP_MS) {
        lastTap = 0;
        reset();
      } else {
        lastTap = pointer.event.timeStamp;
      }
    });
  }

  update(_, delta) {
    const velocity = this.circleVelocity;
    let speed = Math.hypot(velocity.x, velocity.y);
    if (speed <= STOP_SPEED) {
      velocity.x = 0;
      velocity.y = 0;
      return;
    }

    const nextSpeed = Math.max(0, speed - DECELERATION * (delta / 1000));
    const scale = nextSpeed / speed;
    velocity.x *= scale;
    velocity.y *= scale;

    const circle = this.circle;
    circle.x = Phaser.Math.Clamp(
      circle.x + velocity.x * (delta / 1000),
      RADIUS,
      GAME_WIDTH - RADIUS
    );
    circle.y = Phaser.Math.Clamp(
      circle.y + velocity.y * (delta / 1000),
      UI_HEIGHT + RADIUS,
      GAME_HEIGHT - RADIUS
    );

    if (
      (circle.x === RADIUS && velocity.x < 0) ||
      (circle.x === GAME_WIDTH - RADIUS && velocity.x > 0)
    ) {
      velocity.x = 0;
    }
    if (
      (circle.y === UI_HEIGHT + RADIUS && velocity.y < 0) ||
      (circle.y === GAME_HEIGHT - RADIUS && velocity.y > 0)
    ) {
      velocity.y = 0;
    }
  }
}

const config = {
  type: Phaser.AUTO,
  parent: 'app',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#101830',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT
  },
  input: { activePointers: 2 },
  scene: TestScene
};

const game = new Phaser.Game(config);

// iOS Safari reports stale sizes right after rotation / URL-bar changes
const refresh = () => setTimeout(() => game.scale.refresh(), 200);
window.addEventListener('resize', refresh);
window.addEventListener('orientationchange', refresh);
window.visualViewport?.addEventListener('resize', refresh);
