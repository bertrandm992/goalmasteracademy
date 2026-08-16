import questionsData from '../../data/questions.json';
import type { QuizQuestion } from './QuizQuestion';

export interface QuestionRepository {
  findChallenge(
    subject: string,
    schoolLevel: string,
    count: number,
  ): QuizQuestion[];
}

export class JsonQuestionRepository implements QuestionRepository {
  public findChallenge(
    subject: string,
    schoolLevel: string,
    count: number,
  ): QuizQuestion[] {
    const matches = (questionsData as QuizQuestion[]).filter(
      (question) =>
        question.subject === subject && question.schoolLevel === schoolLevel,
    );
    if (matches.length < count) {
      throw new Error(
        `Not enough ${subject} questions for ${schoolLevel}: ${matches.length}/${count}`,
      );
    }
    return matches.slice(0, count);
  }
}
