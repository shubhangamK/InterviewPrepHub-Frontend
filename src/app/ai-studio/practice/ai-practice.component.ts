import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AiService } from '../../services/ai.service';
import {
  DIFFICULTIES, Difficulty, Evaluation, ExperienceLevel, GeneratedQuestion, LEVELS, PageResponse, QUESTION_TYPES,
  QuestionType, TECHNOLOGIES
} from '../ai.models';

@Component({
  selector: 'app-ai-practice',
  templateUrl: './ai-practice.component.html',
  styleUrls: ['./ai-practice.component.css']
})
export class AiPracticeComponent implements OnInit {
  readonly technologies = TECHNOLOGIES;
  readonly difficulties = DIFFICULTIES;
  readonly levels = LEVELS;
  readonly types = QUESTION_TYPES;

  technology = 'Java';
  topic = '';
  difficulty: Difficulty = 'MEDIUM';
  level: ExperienceLevel = 'MID';
  selectedTypes = new Set<QuestionType>(['THEORETICAL']);
  count = 5;

  generating = false;
  generateError = '';
  info = '';
  generated: GeneratedQuestion[] = [];

  view: 'new' | 'history' | 'evaluations' = 'new';
  history: PageResponse<GeneratedQuestion> | null = null;
  historyLoading = false;
  historyError = '';
  evaluations: PageResponse<Evaluation> | null = null;
  evaluationsLoading = false;
  evaluationsError = '';
  openEvaluationId: number | null = null;

  constructor(private ai: AiService, @Inject(PLATFORM_ID) private platformId: object) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadHistory(0);
    }
  }

  toggleType(t: QuestionType): void {
    if (this.selectedTypes.has(t)) {
      if (this.selectedTypes.size > 1) this.selectedTypes.delete(t);
    } else {
      this.selectedTypes.add(t);
    }
  }

  get formValid(): boolean {
    return this.technology.trim().length > 0 && this.count >= 1 && this.count <= 10;
  }

  generate(): void {
    if (!this.formValid || this.generating) return;
    this.generating = true;
    this.generateError = '';
    this.info = '';
    this.ai.generateQuestions({
      technology: this.technology.trim(),
      topic: this.topic.trim() || undefined,
      difficulty: this.difficulty,
      experienceLevel: this.level,
      questionTypes: Array.from(this.selectedTypes),
      count: this.count
    }).subscribe({
      next: res => {
        this.generated = res.questions;
        this.generating = false;
        this.info = res.duplicatesSkipped > 0
          ? `${res.questions.length} new question(s); ${res.duplicatesSkipped} duplicate(s) of questions you already have were skipped.`
          : `${res.questions.length} question(s) generated.`;
        this.history = null;
      },
      error: err => {
        this.generateError = AiService.errorMessage(err);
        this.generating = false;
      }
    });
  }

  setView(v: 'new' | 'history' | 'evaluations'): void {
    this.view = v;
    if (v === 'history' && !this.history) this.loadHistory(0);
    if (v === 'evaluations' && !this.evaluations) this.loadEvaluations(0);
  }

  loadHistory(page: number): void {
    this.historyLoading = true;
    this.historyError = '';
    this.ai.listQuestions(page, 10).subscribe({
      next: p => { this.history = p; this.historyLoading = false; },
      error: err => { this.historyError = AiService.errorMessage(err); this.historyLoading = false; }
    });
  }

  loadEvaluations(page: number): void {
    this.evaluationsLoading = true;
    this.evaluationsError = '';
    this.ai.listEvaluations(page, 10).subscribe({
      next: p => { this.evaluations = p; this.evaluationsLoading = false; },
      error: err => { this.evaluationsError = AiService.errorMessage(err); this.evaluationsLoading = false; }
    });
  }

  scoreClass(score: number): string {
    return score >= 75 ? 'ai-score--good' : score >= 50 ? 'ai-score--mid' : 'ai-score--low';
  }
}
