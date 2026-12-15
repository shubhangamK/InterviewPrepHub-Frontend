import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AiService } from '../../services/ai.service';
import { DIFFICULTIES, Difficulty, GeneratedQuestion, Resume, ResumeQuestionsRequest } from '../ai.models';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['pdf', 'docx', 'txt'];

@Component({
  selector: 'app-ai-resume',
  templateUrl: './ai-resume.component.html',
  styleUrls: ['./ai-resume.component.css']
})
export class AiResumeComponent implements OnInit {
  readonly difficulties = DIFFICULTIES;
  readonly focuses: ResumeQuestionsRequest['focus'][] = ['MIXED', 'PROJECTS', 'SKILLS', 'EXPERIENCE'];

  resumes: Resume[] = [];
  selected: Resume | null = null;
  loading = false;
  uploading = false;
  error = '';
  dragOver = false;

  difficulty: Difficulty = 'MEDIUM';
  focus: ResumeQuestionsRequest['focus'] = 'PROJECTS';
  count = 5;
  targetRole = '';
  generating = false;
  questionsError = '';
  questions: GeneratedQuestion[] = [];
  questionsInfo = '';

  constructor(private ai: AiService, @Inject(PLATFORM_ID) private platformId: object) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) this.load();
  }

  load(): void {
    this.loading = true;
    this.ai.listResumes().subscribe({
      next: r => {
        this.resumes = r;
        this.selected = this.selected ? r.find(x => x.id === this.selected!.id) || r[0] || null : r[0] || null;
        this.loading = false;
      },
      error: err => { this.error = AiService.errorMessage(err); this.loading = false; }
    });
  }

  onFileInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) this.upload(input.files[0]);
    input.value = '';
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragOver = false;
    const file = event.dataTransfer?.files?.[0];
    if (file) this.upload(file);
  }

  upload(file: File): void {
    this.error = '';
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED.includes(ext)) {
      this.error = 'Unsupported file type. Upload a PDF, DOCX or TXT resume.';
      return;
    }
    if (file.size > MAX_BYTES) {
      this.error = 'The resume exceeds the maximum size of 5 MB.';
      return;
    }
    this.uploading = true;
    this.ai.uploadResume(file).subscribe({
      next: r => {
        this.uploading = false;
        this.resumes = [r, ...this.resumes];
        this.select(r);
      },
      error: err => { this.uploading = false; this.error = AiService.errorMessage(err); }
    });
  }

  select(r: Resume): void {
    this.selected = r;
    this.questions = [];
    this.questionsError = '';
  }

  remove(r: Resume): void {
    if (!confirm(`Delete "${r.fileName}" and its extracted profile?`)) return;
    this.ai.deleteResume(r.id).subscribe({
      next: () => {
        this.resumes = this.resumes.filter(x => x.id !== r.id);
        if (this.selected?.id === r.id) this.select(this.resumes[0] || (null as unknown as Resume));
        if (!this.resumes.length) this.selected = null;
      },
      error: err => (this.error = AiService.errorMessage(err))
    });
  }

  generate(): void {
    if (!this.selected || this.generating) return;
    this.generating = true;
    this.questionsError = '';
    this.questionsInfo = '';
    this.ai.resumeQuestions(this.selected.id, {
      count: this.count, difficulty: this.difficulty, focus: this.focus,
      targetRole: this.targetRole.trim() || undefined
    }).subscribe({
      next: res => {
        this.questions = res.questions;
        this.generating = false;
        this.questionsInfo = res.duplicatesSkipped > 0
          ? `${res.questions.length} new question(s); ${res.duplicatesSkipped} duplicate(s) of questions you already have were skipped.` : '';
      },
      error: err => { this.questionsError = AiService.errorMessage(err); this.generating = false; }
    });
  }
}
