import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AiStatus, ApiResponse, EvaluateAnswerRequest, Evaluation, GenerateQuestionsRequest, GenerateQuestionsResponse,
  GeneratedQuestion, Insights, MockAnswerResponse, MockSession, PageResponse, Progress, Resume, ResumeQuestionsRequest,
  Roadmap, StartMockInterviewRequest, QuestionSource
} from '../ai-studio/ai.models';

/** Client for the Spring Boot AI endpoints. The JWT is attached by AuthInterceptor. */
@Injectable({ providedIn: 'root' })
export class AiService {
  private readonly base = `${environment.apis.secondary}/ai`;

  constructor(private http: HttpClient) {}

  private unwrap<T>(obs: Observable<ApiResponse<T>>): Observable<T> {
    return obs.pipe(map(r => r.data));
  }

  status(): Observable<AiStatus> {
    return this.unwrap(this.http.get<ApiResponse<AiStatus>>(`${this.base}/status`));
  }

  // A. Question generation
  generateQuestions(req: GenerateQuestionsRequest): Observable<GenerateQuestionsResponse> {
    return this.unwrap(this.http.post<ApiResponse<GenerateQuestionsResponse>>(`${this.base}/questions/generate`, req));
  }

  listQuestions(page = 0, size = 10, technology?: string, source?: QuestionSource): Observable<PageResponse<GeneratedQuestion>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (technology) params = params.set('technology', technology);
    if (source) params = params.set('source', source);
    return this.unwrap(this.http.get<ApiResponse<PageResponse<GeneratedQuestion>>>(`${this.base}/questions`, { params }));
  }

  // B. Evaluation
  evaluate(req: EvaluateAnswerRequest): Observable<Evaluation> {
    return this.unwrap(this.http.post<ApiResponse<Evaluation>>(`${this.base}/evaluations`, req));
  }

  listEvaluations(page = 0, size = 10): Observable<PageResponse<Evaluation>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.unwrap(this.http.get<ApiResponse<PageResponse<Evaluation>>>(`${this.base}/evaluations`, { params }));
  }

  getEvaluation(id: number): Observable<Evaluation> {
    return this.unwrap(this.http.get<ApiResponse<Evaluation>>(`${this.base}/evaluations/${id}`));
  }

  // C. Mock interviews
  startMock(req: StartMockInterviewRequest): Observable<MockSession> {
    return this.unwrap(this.http.post<ApiResponse<MockSession>>(`${this.base}/mock-interviews`, req));
  }

  answerMock(sessionId: number, turnId: number, answer: string): Observable<MockAnswerResponse> {
    return this.unwrap(this.http.post<ApiResponse<MockAnswerResponse>>(
      `${this.base}/mock-interviews/${sessionId}/answers`, { turnId, answer }));
  }

  nextMockQuestion(sessionId: number): Observable<MockSession> {
    return this.unwrap(this.http.post<ApiResponse<MockSession>>(`${this.base}/mock-interviews/${sessionId}/next-question`, {}));
  }

  completeMock(sessionId: number): Observable<MockSession> {
    return this.unwrap(this.http.post<ApiResponse<MockSession>>(`${this.base}/mock-interviews/${sessionId}/complete`, {}));
  }

  getMock(sessionId: number): Observable<MockSession> {
    return this.unwrap(this.http.get<ApiResponse<MockSession>>(`${this.base}/mock-interviews/${sessionId}`));
  }

  listMocks(page = 0, size = 10): Observable<PageResponse<MockSession>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.unwrap(this.http.get<ApiResponse<PageResponse<MockSession>>>(`${this.base}/mock-interviews`, { params }));
  }

  // D. Recommendations
  insights(): Observable<Insights> {
    return this.unwrap(this.http.get<ApiResponse<Insights>>(`${this.base}/recommendations/insights`));
  }

  generateRoadmap(targetRole: string, weeks: number, hoursPerWeek: number): Observable<Roadmap> {
    return this.unwrap(this.http.post<ApiResponse<Roadmap>>(`${this.base}/recommendations/roadmap`,
      { targetRole, weeks, hoursPerWeek }));
  }

  latestRoadmap(): Observable<Roadmap> {
    return this.unwrap(this.http.get<ApiResponse<Roadmap>>(`${this.base}/recommendations/roadmap/latest`));
  }

  progress(days = 30): Observable<Progress> {
    const params = new HttpParams().set('days', days);
    return this.unwrap(this.http.get<ApiResponse<Progress>>(`${this.base}/recommendations/progress`, { params }));
  }

  // E. Resumes
  uploadResume(file: File): Observable<Resume> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.unwrap(this.http.post<ApiResponse<Resume>>(`${this.base}/resumes`, form));
  }

  listResumes(): Observable<Resume[]> {
    return this.unwrap(this.http.get<ApiResponse<Resume[]>>(`${this.base}/resumes`));
  }

  deleteResume(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/resumes/${id}`);
  }

  resumeQuestions(id: number, req: ResumeQuestionsRequest): Observable<GenerateQuestionsResponse> {
    return this.unwrap(this.http.post<ApiResponse<GenerateQuestionsResponse>>(`${this.base}/resumes/${id}/questions`, req));
  }

  /** Human-readable message for any API error (uses the backend's {message, detail, fieldErrors}). */
  static errorMessage(err: unknown): string {
    if (!(err instanceof HttpErrorResponse)) {
      return 'Something went wrong. Please try again.';
    }
    if (err.status === 0) {
      return 'Cannot reach the server. Check your connection and try again.';
    }
    if (err.status === 401) {
      return 'Your session has expired. Please log in again.';
    }
    const body = err.error || {};
    if (err.status === 429) {
      const wait = body.retryAfterSeconds || err.headers?.get('Retry-After');
      return (body.message || 'Too many AI requests.') + (wait ? ` (retry in ~${wait}s)` : '');
    }
    if (body.fieldErrors) {
      const first = Object.entries(body.fieldErrors)[0] as [string, string] | undefined;
      if (first) return `${first[0]}: ${first[1]}`;
    }
    return body.message || body.detail || `Request failed (HTTP ${err.status}).`;
  }
}
