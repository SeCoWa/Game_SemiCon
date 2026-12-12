
import Phaser from 'phaser';

class TestScene extends Phaser.Scene {
  constructor() {
    super('TestScene');
  }

  create() {
    this.cameras.main.setBackgroundColor('#101830');

    const circle = this.add.circle(
      400,
      300,
      60,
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
      circle.setPosition(dragX, dragY);
    });

    circle.on('pointerup', () => {
      if (dragged) {
        return;
      }

      const color = Phaser.Display.Color.RandomRGB();
      circle.setFillStyle(color.color);
    });

    const resetButton = this.add
      .text(780, 20, 'Reset', {
        fontFamily: 'sans-serif',
        fontSize: '24px',
        color: '#ffffff',
        backgroundColor: '#3355aa',
        padding: { x: 14, y: 8 }
      })
      .setOrigin(1, 0)
      .setInteractive({ useHandCursor: true });

    resetButton.on('pointerup', () => {
      circle.setPosition(400, 300);
      circle.setFillStyle(0xffffff);
    });
  }
}

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  backgroundColor: '#101830',
  scene: TestScene
};

new Phaser.Game(config);
