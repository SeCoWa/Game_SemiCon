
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
