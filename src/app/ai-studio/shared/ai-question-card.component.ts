import { Component, Input } from '@angular/core';
import { AiService } from '../../services/ai.service';
import { Evaluation, GeneratedQuestion } from '../ai.models';

/** A generated question with its model answer and an inline "answer & get evaluated" workflow. */
@Component({
  selector: 'app-ai-question-card',
  templateUrl: './ai-question-card.component.html'
})
export class AiQuestionCardComponent {
  @Input({ required: true }) question!: GeneratedQuestion;
  @Input() index = 0;

  showAnswer = false;
  practicing = false;
  answer = '';
  language = '';
  submitting = false;
  error = '';
  evaluation: Evaluation | null = null;

  constructor(private ai: AiService) {}

  get isCoding(): boolean {
    return this.question.questionType === 'CODING';
  }

  submit(): void {
    if (this.answer.trim().length < 2 || this.submitting) return;
    this.submitting = true;
    this.error = '';
    this.ai.evaluate({
      questionId: this.question.id,
      answer: this.answer.trim(),
      language: this.isCoding && this.language.trim() ? this.language.trim() : undefined
    }).subscribe({
      next: e => {
        this.evaluation = e;
        this.submitting = false;
      },
      error: err => {
        this.error = AiService.errorMessage(err);
        this.submitting = false;
      }
    });
  }

  retry(): void {
    this.evaluation = null;
  }
}
