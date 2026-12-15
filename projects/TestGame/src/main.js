
import Phaser from 'phaser';

const GAME_WIDTH = 800;
const GAME_HEIGHT = 720;
const UI_HEIGHT = 120;
const RADIUS = 60;
const START_X = GAME_WIDTH / 2;
const START_Y = UI_HEIGHT + (GAME_HEIGHT - UI_HEIGHT) / 2;
const DOUBLE_TAP_MS = 300;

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

    circle.setInteractive({ useHandCursor: true });
    this.input.setDraggable(circle);

    let dragged = false;

    circle.on('pointerdown', () => {
      dragged = false;
    });

    circle.on('dragstart', () => {
      dragged = true;
    });

    circle.on('drag', (pointer, dragX, dragY) => {
      circle.setPosition(
        Phaser.Math.Clamp(dragX, RADIUS, GAME_WIDTH - RADIUS),
        Phaser.Math.Clamp(dragY, UI_HEIGHT + RADIUS, GAME_HEIGHT - RADIUS)
      );
    });

    circle.on('pointerup', () => {
      if (dragged) {
        return;
      }

      const color = Phaser.Display.Color.RandomRGB();
      circle.setFillStyle(color.color);
    });

    const reset = () => {
      circle.setPosition(START_X, START_Y);
      circle.setFillStyle(0xffffff);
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
