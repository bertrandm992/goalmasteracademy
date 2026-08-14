import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  public constructor() {
    super('Boot');
  }

  public create(): void {
    const { centerX, centerY } = this.cameras.main;

    this.add
      .text(centerX, centerY - 20, 'GOAL MASTER ACADEMY', {
        color: '#ffffff',
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '52px',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(centerX, centerY + 48, 'Build 1 · Socle technique prêt', {
        color: '#f8c43a',
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '24px',
      })
      .setOrigin(0.5);
  }
}
