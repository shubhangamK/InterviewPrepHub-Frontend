import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AiService } from '../../services/ai.service';
import { DIFFICULTIES, Difficulty, Evaluation, ExperienceLevel, LEVELS, MockSession, PageResponse, TECHNOLOGIES } from '../ai.models';

@Component({
  selector: 'app-ai-mock-interview',
  templateUrl: './ai-mock-interview.component.html',
  styleUrls: ['./ai-mock-interview.component.css']
})
export class AiMockInterviewComponent implements OnInit {
  readonly technologies = TECHNOLOGIES;
  readonly difficulties = DIFFICULTIES;
  readonly levels = LEVELS;

  role = 'Backend Engineer';
  technology = 'Java';
  difficulty: Difficulty = 'MEDIUM';
  level: ExperienceLevel = 'MID';
  totalQuestions = 5;

  session: MockSession | null = null;
  answer = '';
  lastEvaluation: Evaluation | null = null;
  difficultyChange: 'UP' | 'DOWN' | 'SAME' | null = null;
  nextQuestionError = '';

  busy = false;
  busyLabel = '';
  error = '';

  history: PageResponse<MockSession> | null = null;
  historyLoading = false;

  constructor(private ai: AiService, @Inject(PLATFORM_ID) private platformId: object) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) this.loadHistory(0);
  }

  get progressPercent(): number {
    if (!this.session) return 0;
    return Math.round((this.session.questionsAnswered / this.session.totalQuestions) * 100);
  }

  start(): void {
    if (this.busy || !this.role.trim() || !this.technology.trim()) return;
    this.run('Preparing your interviewer…');
    this.ai.startMock({
      role: this.role.trim(), technology: this.technology.trim(), difficulty: this.difficulty,
      experienceLevel: this.level, totalQuestions: this.totalQuestions
    }).subscribe({
      next: s => this.setSession(s),
      error: err => this.fail(err)
    });
  }

  submitAnswer(): void {
    const s = this.session;
    if (!s?.currentQuestion || this.busy || this.answer.trim().length < 2) return;
    this.run('Evaluating your answer…');
    this.ai.answerMock(s.id, s.currentQuestion.id, this.answer.trim()).subscribe({
      next: res => {
        this.lastEvaluation = res.evaluation;
        this.difficultyChange = res.difficultyChange;
        this.nextQuestionError = res.nextQuestionError || '';
        this.setSession(res.session);
      },
      error: err => this.fail(err)
    });
  }

  retryNextQuestion(): void {
    if (!this.session || this.busy) return;
    this.run('Generating the next question…');
    this.ai.nextMockQuestion(this.session.id).subscribe({
      next: s => { this.nextQuestionError = ''; this.setSession(s); },
      error: err => this.fail(err)
    });
  }

  finish(): void {
    if (!this.session || this.busy) return;
    if (this.session.questionsAnswered > 0 && !confirm('End the interview now and generate your report?')) return;
    this.run('Writing your interview report…');
    this.ai.completeMock(this.session.id).subscribe({
      next: s => this.setSession(s),
      error: err => this.fail(err)
    });
  }

  open(id: number): void {
    this.run('Loading interview…');
    this.lastEvaluation = null;
    this.difficultyChange = null;
    this.ai.getMock(id).subscribe({
      next: s => this.setSession(s),
      error: err => this.fail(err)
    });
  }

  reset(): void {
    this.session = null;
    this.lastEvaluation = null;
    this.difficultyChange = null;
    this.nextQuestionError = '';
    this.error = '';
    this.loadHistory(0);
  }

  loadHistory(page: number): void {
    this.historyLoading = true;
    this.ai.listMocks(page, 5).subscribe({
      next: p => { this.history = p; this.historyLoading = false; },
      error: () => { this.historyLoading = false; }
    });
  }

  scoreClass(score: number | null | undefined): string {
    if (score == null) return '';
    return score >= 75 ? 'ai-score--good' : score >= 50 ? 'ai-score--mid' : 'ai-score--low';
  }

  private setSession(s: MockSession): void {
    this.session = s;
    this.answer = '';
    this.busy = false;
    this.error = '';
  }

  private run(label: string): void {
    this.busy = true;
    this.busyLabel = label;
    this.error = '';
  }

  private fail(err: unknown): void {
    this.busy = false;
    this.error = AiService.errorMessage(err);
  }
}
