export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export interface QuizQuestion {
  id: string;
  subject: string;
  schoolLevel: string;
  difficulty: QuizDifficulty;
  prompt: string;
  choices: string[];
  correctChoice: number;
  explanation: string;
}
