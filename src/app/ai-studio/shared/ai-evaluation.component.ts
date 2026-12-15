import { Component, Input } from '@angular/core';
import { Evaluation } from '../ai.models';

/** Displays a structured AI evaluation: score, rubric breakdown, feedback lists and ideal answer. */
@Component({
  selector: 'app-ai-evaluation',
  templateUrl: './ai-evaluation.component.html'
})
export class AiEvaluationComponent {
  @Input({ required: true }) evaluation!: Evaluation;
  @Input() compact = false;
  showIdeal = false;

  get rubric(): { label: string; value: number | null }[] {
    const s = this.evaluation.scores;
    return [
      { label: 'Correctness', value: s.correctness },
      { label: 'Completeness', value: s.completeness },
      { label: 'Technical depth', value: s.technicalDepth },
      { label: 'Clarity', value: s.clarity },
      { label: 'Relevance', value: s.relevance }
    ];
  }

  get scoreClass(): string {
    return AiEvaluationComponent.scoreClass(this.evaluation.overallScore);
  }

  static scoreClass(score: number | null | undefined): string {
    if (score == null) return '';
    return score >= 75 ? 'ai-score--good' : score >= 50 ? 'ai-score--mid' : 'ai-score--low';
  }
}
