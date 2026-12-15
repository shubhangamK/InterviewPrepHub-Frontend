import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AiService } from '../services/ai.service';
import { AiStatus } from './ai.models';

@Component({
  selector: 'app-ai-studio',
  templateUrl: './ai-studio.component.html',
  styleUrls: ['./ai-studio.component.css']
})
export class AiStudioComponent implements OnInit {
  status: AiStatus | null = null;
  statusError = '';

  readonly tabs = [
    { path: 'practice', icon: 'fa-wand-magic-sparkles', label: 'Practice' },
    { path: 'mock-interview', icon: 'fa-user-tie', label: 'Mock Interview' },
    { path: 'insights', icon: 'fa-chart-line', label: 'Insights & Roadmap' },
    { path: 'resume', icon: 'fa-file-lines', label: 'Resume Prep' }
  ];

  constructor(private ai: AiService, @Inject(PLATFORM_ID) private platformId: object) {}

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.ai.status().subscribe({
      next: s => (this.status = s),
      error: err => (this.statusError = AiService.errorMessage(err))
    });
  }
}
