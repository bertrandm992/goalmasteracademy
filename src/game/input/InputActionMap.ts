export interface MoveVector {
  x: number;
  y: number;
}

export interface InputActionState {
  move: MoveVector;
  sprint: boolean;
  pass: boolean;
  shoot: boolean;
  changePlayer: boolean;
}

export interface InputActionMap {
  read(): InputActionState;
}

export function normalizeMoveVector(vector: MoveVector): MoveVector {
  const length = Math.hypot(vector.x, vector.y);
  if (length <= 1) return vector;
  return { x: vector.x / length, y: vector.y / length };
}
