import Phaser from 'phaser';

import { UI_COLORS, UI_FONT } from '../theme';

export interface TextButtonOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  enabled?: boolean;
  fillColor?: number;
  hoverColor?: number;
  textColor?: string;
  fontSize?: number;
  onPress?: () => void;
}

export function createTextButton(
  scene: Phaser.Scene,
  options: TextButtonOptions,
): Phaser.GameObjects.Container {
  const enabled = options.enabled ?? true;
  const fillColor = options.fillColor ?? UI_COLORS.blue;
  const hoverColor = options.hoverColor ?? UI_COLORS.blueBright;
  const container = scene.add.container(options.x, options.y);
  const shadow = scene.add
    .rectangle(0, 5, options.width, options.height, UI_COLORS.ink, 0.45)
    .setOrigin(0.5);
  const background = scene.add
    .rectangle(
      0,
      0,
      options.width,
      options.height,
      fillColor,
      enabled ? 1 : 0.55,
    )
    .setStrokeStyle(
      2,
      enabled ? UI_COLORS.gold : UI_COLORS.muted,
      enabled ? 0.9 : 0.4,
    );
  const label = scene.add
    .text(0, 0, options.label, {
      align: 'center',
      color: options.textColor ?? '#ffffff',
      fontFamily: UI_FONT,
      fontSize: `${options.fontSize ?? 25}px`,
      fontStyle: 'bold',
      wordWrap: { width: options.width - 28 },
    })
    .setOrigin(0.5)
    .setAlpha(enabled ? 1 : 0.65);

  container.add([shadow, background, label]);
  container.setSize(options.width, options.height);

  if (enabled && options.onPress) {
    container.setInteractive(
      new Phaser.Geom.Rectangle(
        -options.width / 2,
        -options.height / 2,
        options.width,
        options.height,
      ),
      Phaser.Geom.Rectangle.Contains,
    );
    container.on('pointerover', () => background.setFillStyle(hoverColor));
    container.on('pointerout', () => {
      background.setFillStyle(fillColor);
      container.setScale(1);
    });
    container.on('pointerupoutside', () => container.setScale(1));
    container.on('pointerdown', () => container.setScale(0.97));
    container.on('pointerup', () => {
      container.setScale(1);
      options.onPress?.();
    });
  }

  return container;
}
