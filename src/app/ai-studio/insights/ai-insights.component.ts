import { Component, ElementRef, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Chart } from 'chart.js/auto';
import { AiService } from '../../services/ai.service';
import { Insights, Progress, Roadmap } from '../ai.models';

@Component({
  selector: 'app-ai-insights',
  templateUrl: './ai-insights.component.html',
  styleUrls: ['./ai-insights.component.css']
})
export class AiInsightsComponent implements OnInit, OnDestroy {
  @ViewChild('progressCanvas') progressCanvas?: ElementRef<HTMLCanvasElement>;

  insights: Insights | null = null;
  insightsLoading = false;
  insightsError = '';

  roadmap: Roadmap | null = null;
  roadmapLoading = false;
  roadmapGenerating = false;
  roadmapError = '';
  targetRole = 'Software Engineer';
  weeks = 4;
  hoursPerWeek = 8;

  progress: Progress | null = null;
  progressDays = 30;
  progressError = '';
  private chart: Chart | null = null;

  constructor(private ai: AiService, @Inject(PLATFORM_ID) private platformId: object) {}

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.loadInsights();
    this.loadRoadmap();
    this.loadProgress();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  loadInsights(): void {
    this.insightsLoading = true;
    this.insightsError = '';
    this.ai.insights().subscribe({
      next: i => { this.insights = i; this.insightsLoading = false; },
      error: err => { this.insightsError = AiService.errorMessage(err); this.insightsLoading = false; }
    });
  }

  loadRoadmap(): void {
    this.roadmapLoading = true;
    this.ai.latestRoadmap().subscribe({
      next: r => { this.roadmap = r; this.roadmapLoading = false; },
      error: (err: HttpErrorResponse) => {
        this.roadmapLoading = false;
        if (err.status !== 404) this.roadmapError = AiService.errorMessage(err);
      }
    });
  }

  generateRoadmap(): void {
    if (this.roadmapGenerating) return;
    this.roadmapGenerating = true;
    this.roadmapError = '';
    this.ai.generateRoadmap(this.targetRole.trim(), this.weeks, this.hoursPerWeek).subscribe({
      next: r => { this.roadmap = r; this.roadmapGenerating = false; },
      error: err => { this.roadmapError = AiService.errorMessage(err); this.roadmapGenerating = false; }
    });
  }

  loadProgress(): void {
    this.progressError = '';
    this.ai.progress(this.progressDays).subscribe({
      next: p => { this.progress = p; setTimeout(() => this.renderChart(), 0); },
      error: err => (this.progressError = AiService.errorMessage(err))
    });
  }

  trendIcon(trend: string): string {
    return trend === 'IMPROVING' ? 'fa-arrow-trend-up' : trend === 'DECLINING' ? 'fa-arrow-trend-down' : 'fa-minus';
  }

  scoreClass(score: number | null | undefined): string {
    if (score == null) return '';
    return score >= 75 ? 'ai-score--good' : score >= 50 ? 'ai-score--mid' : 'ai-score--low';
  }

  private renderChart(): void {
    const canvas = this.progressCanvas?.nativeElement;
    if (!canvas || !this.progress) return;
    this.chart?.destroy();
    const daily = this.progress.daily;
    this.chart = new Chart(canvas, {
      data: {
        labels: daily.map(d => d.date),
        datasets: [
          { type: 'line', label: 'Average score', data: daily.map(d => d.averageScore), yAxisID: 'score',
            borderColor: '#22d3ee', backgroundColor: 'rgba(34, 211, 238,0.15)', tension: 0.3, fill: true },
          { type: 'bar', label: 'Answers', data: daily.map(d => d.answers), yAxisID: 'count',
            backgroundColor: 'rgba(20, 184, 166,0.35)', borderRadius: 4, maxBarThickness: 36 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#94a3b8' } } },
        scales: {
          x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
          score: { position: 'left', min: 0, max: 100, ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
          count: { position: 'right', beginAtZero: true, ticks: { color: '#64748b', precision: 0 }, grid: { display: false } }
        }
      }
    });
  }
}
