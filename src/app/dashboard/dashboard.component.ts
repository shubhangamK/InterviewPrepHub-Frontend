import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  PLATFORM_ID,
  Inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { QuestionsService } from '../services/questions.service';
import { ProfileService } from '../services/profile.service';
import { AiService } from '../services/ai.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  // ── Testimonials carousel ───────────────────────────────────────
  activeTestimonial = 0;
  private testimonialTimer: any;

  apiStatus: 'checking' | 'online' | 'offline' = 'checking';

  // Made-up testimonials were removed; add real ones here once users send them.
  testimonials: any[] = [];

  // ── Stats ────────────────────────────────────────────────────────
  // Facts about the product, not made-up user numbers.
  stats = [
    { label: 'Engineering Domains', displayValue: '5', suffix: '', icon: 'fa-layer-group', color: '#0891b2', iconBg: 'rgba(6, 182, 212,0.15)', trend: '' },
    { label: 'Coding Languages', displayValue: '4', suffix: '', icon: 'fa-code', color: '#14b8a6', iconBg: 'rgba(20, 184, 166,0.15)', trend: '' },
    { label: 'Mock Interviews', displayValue: 'AI', suffix: '', icon: 'fa-robot', color: '#10b981', iconBg: 'rgba(16,185,129,0.15)', trend: '' },
    { label: 'To Use', displayValue: 'Free', suffix: '', icon: 'fa-gift', color: '#f59e0b', iconBg: 'rgba(245,158,11,0.15)', trend: '' },
  ];


  // ── Your Progress (real data, logged-in users only) ───────────────
  loggedIn = false;
  progressLoaded = false;
  hasActivity = false;

  progressItems: { label: string; percent: number; color: string }[] = [];

  currentStreak = 0;
  longestStreak = 0;
  totalDaysActive = 0;
  weekLabels: string[] = [];
  streakDays: { active: boolean; isToday: boolean; label: string }[] = [];

  skillsData: { label: string; value: number; color: string }[] = [];

  mockScore: number | null = null;

  recentActivity: any[] = [];

  private weekly = { labels: [] as string[], domain: [] as number[], coding: [] as number[], ai: [] as number[] };
  private topicScores: { label: string; value: number }[] = [];
  private charts: any[] = [];

  // ── Quick Actions ────────────────────────────────────────────────
  quickActions = [
    { label: 'Coding Challenges', icon: 'fa-code', color: '#22d3ee', iconBg: 'rgba(20, 184, 166,0.15)', route: 'company' },
    { label: 'Start Mock Interview', icon: 'fa-play', color: '#0891b2', iconBg: 'rgba(6, 182, 212,0.15)', route: 'interview-dashboard' },
    { label: 'Company Prep', icon: 'fa-building', color: '#10b981', iconBg: 'rgba(16,185,129,0.15)', route: 'company' },
    { label: 'Browse Topics', icon: 'fa-th-large', color: '#f59e0b', iconBg: 'rgba(245,158,11,0.15)', route: 'domain-dashboard' },
    { label: 'View Leaderboard', icon: 'fa-crown', color: '#ef4444', iconBg: 'rgba(239,68,68,0.15)', route: 'user-steps' },
    { label: 'My Profile', icon: 'fa-user-circle', color: '#38bdf8', iconBg: 'rgba(56, 189, 248,0.15)', route: 'profile' },
  ];

  // ── How It Works / Features ──────────────────────────────────────
  features = [
    {
      title: 'Choose Your Domain',
      desc: 'Select your engineering domain — CS, ECE, Mechanical, Civil, or Electrical — to get laser-targeted question banks.',
      icon: 'fa-globe-americas',
      color: '#0891b2',
      iconBg: 'rgba(6, 182, 212,0.15)',
    },
    {
      title: 'Solve Coding Problems',
      desc: 'Practice company-specific coding challenges with a built-in editor. Run and submit code in Java, Python, JavaScript, and C++.',
      icon: 'fa-code',
      color: '#22d3ee',
      iconBg: 'rgba(20, 184, 166,0.15)',
    },
    {
      title: 'Track & Conquer',
      desc: 'Monitor your progress with real-time analytics, streaks, coding submission stats, and mock interview scores. Know exactly where you stand.',
      icon: 'fa-chart-line',
      color: '#10b981',
      iconBg: 'rgba(16,185,129,0.15)',
    },
  ];

  constructor(
    private router: Router,
    private questionService: QuestionsService,
    private profileService: ProfileService,
    private aiService: AiService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.questionService.ping().subscribe({
        next: (res) => {
          this.apiStatus = 'online';
          console.log('API connected:', res);
        },
        error: (err) => {
          this.apiStatus = 'offline';
          console.error('API connection failed:', err);
        },
      });

    }
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadProgress();
    }
  }

  ngOnDestroy(): void {
    if (this.testimonialTimer) clearInterval(this.testimonialTimer);
    this.charts.forEach((c) => c.destroy());
  }

  // ── Navigation ───────────────────────────────────────────────────
  navigateToInterviewDashboard() {
    this.router.navigateByUrl('interview-dashboard');
  }

  handleAction(action: any) {
    this.router.navigateByUrl(action.route);
  }

  // ── Real progress data ───────────────────────────────────────────
  private loadProgress() {
    const token = localStorage.getItem('token');
    let email = '';
    try { email = JSON.parse(localStorage.getItem('user') || '{}').email || ''; } catch { }
    this.loggedIn = !!token && !!email;
    if (!this.loggedIn) return;

    const DAYS = 60;
    forkJoin({
      domain: this.profileService.getUserSubmissionData(email).pipe(catchError(() => of(null))),
      domainTopics: this.profileService.getUserTopicProgress(email).pipe(catchError(() => of(null))),
      coding: this.profileService.getCodingSubmissionStats(DAYS).pipe(catchError(() => of(null))),
      ai: this.aiService.progress(DAYS).pipe(catchError(() => of(null))),
      insights: this.aiService.insights().pipe(catchError(() => of(null))),
    }).subscribe(({ domain, domainTopics, coding, ai, insights }) => {
      // date -> activity counts
      const perDay = new Map<string, { domain: number; coding: number; ai: number; mock: number }>();
      const add = (date: string, key: 'domain' | 'coding' | 'ai' | 'mock', n: number) => {
        if (!date || !n) return;
        const d = date.slice(0, 10);
        const row = perDay.get(d) || { domain: 0, coding: 0, ai: 0, mock: 0 };
        row[key] += n;
        perDay.set(d, row);
      };
      domain?.dates?.forEach((d, i) => add(d, 'domain', domain.submission_counts[i]));
      coding?.dates?.forEach((d, i) => add(d, 'coding', coding.submission_counts[i]));
      ai?.daily?.forEach((d) => add(d.date, 'ai', d.answers));
      ai?.mockInterviews?.forEach((m) => add(m.date, 'mock', 1));

      const total = (k: 'domain' | 'coding' | 'ai' | 'mock') =>
        [...perDay.values()].reduce((sum, r) => sum + r[k], 0);
      this.hasActivity = perDay.size > 0 || (insights?.topics?.length ?? 0) > 0;

      this.buildStreak(perDay, DAYS);
      this.buildWeekly(perDay);

      this.skillsData = [
        { label: 'Domain questions', value: total('domain'), color: '#0891b2' },
        { label: 'Coding submissions', value: total('coding'), color: '#14b8a6' },
        { label: 'AI-scored answers', value: total('ai'), color: '#10b981' },
        { label: 'Mock interviews', value: total('mock'), color: '#f59e0b' },
      ];

      const palette = ['#0891b2', '#14b8a6', '#10b981', '#f59e0b', '#ef4444', '#38bdf8'];
      const topics = [...(insights?.topics || [])];
      this.progressItems = topics
        .sort((a, b) => (b.lastPracticed || '').localeCompare(a.lastPracticed || ''))
        .slice(0, 5)
        .map((t, i) => ({ label: t.topic || t.technology, percent: Math.round(t.averageScore ?? 0), color: palette[i % palette.length] }));
      this.topicScores = topics
        .sort((a, b) => b.attempts - a.attempts)
        .slice(0, 6)
        .map((t) => ({ label: t.topic || t.technology, value: Math.round(t.averageScore ?? 0) }));

      const mocks = [...(ai?.mockInterviews || [])].filter((m) => m.score != null)
        .sort((a, b) => b.date.localeCompare(a.date));
      this.mockScore = mocks.length ? Math.round(mocks[0].score as number) : null;

      this.buildRecentActivity(domainTopics, insights, ai);
      this.progressLoaded = true;
      // The canvases render once progressLoaded is set, so draw on the next tick.
      setTimeout(() => this.initCharts(), 0);
    });
  }

  private dayKey(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private buildStreak(perDay: Map<string, any>, days: number) {
    const today = new Date();
    const activeOn = (offset: number) => {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      return perDay.has(this.dayKey(d));
    };
    // current streak counts back from today (or from yesterday, if nothing yet today)
    let start = activeOn(0) ? 0 : 1;
    let current = 0;
    while (start + current < days && activeOn(start + current)) current++;
    let longest = 0, run = 0, totalActive = 0;
    for (let i = days - 1; i >= 0; i--) {
      if (activeOn(i)) { run++; totalActive++; longest = Math.max(longest, run); } else { run = 0; }
    }
    this.currentStreak = current;
    this.longestStreak = longest;
    this.totalDaysActive = totalActive;

    const names = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    this.streakDays = [];
    for (let i = 20; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      this.streakDays.push({ active: perDay.has(this.dayKey(d)), isToday: i === 0, label: d.toDateString() });
    }
    const first = new Date(today);
    first.setDate(today.getDate() - 20);
    this.weekLabels = Array.from({ length: 7 }, (_, i) => names[(first.getDay() + i) % 7]);
  }

  private buildWeekly(perDay: Map<string, any>) {
    const today = new Date();
    this.weekly = { labels: [], domain: [], coding: [], ai: [] };
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const row = perDay.get(this.dayKey(d)) || { domain: 0, coding: 0, ai: 0 };
      this.weekly.labels.push(d.toLocaleDateString(undefined, { weekday: 'short' }));
      this.weekly.domain.push(row.domain);
      this.weekly.coding.push(row.coding);
      this.weekly.ai.push(row.ai);
    }
  }

  private buildRecentActivity(domainTopics: any, insights: any, ai: any) {
    const items: any[] = [];
    (domainTopics?.domains || []).forEach((dom: any) =>
      (dom.topics || []).forEach((t: any) => items.push({
        title: `Practised ${t.subdomain} (${dom.domain})`, date: t.lastAttempt, tag: 'Questions',
        tagBg: 'rgba(6, 182, 212,0.15)', tagColor: '#0891b2', icon: 'fa-check-circle', color: '#0891b2',
      })));
    (insights?.topics || []).forEach((t: any) => items.push({
      title: `${t.topic || t.technology}: scored ${Math.round(t.latestScore ?? t.averageScore ?? 0)}/100`, date: t.lastPracticed, tag: 'AI Practice',
      tagBg: 'rgba(16,185,129,0.15)', tagColor: '#10b981', icon: 'fa-robot', color: '#10b981',
    }));
    (ai?.mockInterviews || []).forEach((m: any) => items.push({
      title: `${m.technology || 'Mock'} mock interview` + (m.score != null ? `: ${Math.round(m.score)}/100` : ''), date: m.date, tag: 'Mock Interview',
      tagBg: 'rgba(245,158,11,0.15)', tagColor: '#f59e0b', icon: 'fa-user-tie', color: '#f59e0b',
    }));
    const todayKey = this.dayKey(new Date());
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yesterdayKey = this.dayKey(y);
    this.recentActivity = items
      .filter((i) => i.date)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5)
      .map((i) => ({
        ...i,
        time: i.date.slice(0, 10) === todayKey ? 'Today' : i.date.slice(0, 10) === yesterdayKey ? 'Yesterday'
          : new Date(i.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
      }));
  }

  // ── Chart.js Charts ──────────────────────────────────────────────
  private async initCharts() {
    try {
      const { Chart, registerables } = await import('chart.js');
      Chart.register(...registerables);
      this.charts.forEach((c) => c.destroy());
      this.charts = [];
      this.initDoughnutChart(Chart);
      this.initWeeklyBarChart(Chart);
      this.initTopicBarChart(Chart);
    } catch (e) {
      console.warn('Chart.js not available', e);
    }
  }

  private initDoughnutChart(Chart: any) {
    const canvas = document.getElementById('skillDoughnut') as HTMLCanvasElement;
    if (!canvas) return;
    this.charts.push(new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: this.skillsData.map((s) => s.label),
        datasets: [{
          data: this.skillsData.map((s) => s.value),
          backgroundColor: this.skillsData.map((s) => s.color),
          borderColor: 'rgba(255,255,255,0.05)',
          borderWidth: 2,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx: any) => ` ${ctx.label}: ${ctx.parsed}` } },
        },
        animation: { duration: 1200, easing: 'easeOutQuart' },
      },
    }));
  }

  private gradient(rgb: string) {
    return (ctx: any) => {
      const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 300);
      g.addColorStop(0, `rgba(${rgb},0.9)`);
      g.addColorStop(1, `rgba(${rgb},0.1)`);
      return g;
    };
  }

  private initWeeklyBarChart(Chart: any) {
    const canvas = document.getElementById('weeklyBarChart') as HTMLCanvasElement;
    if (!canvas) return;
    const ds = (label: string, data: number[], rgb: string) =>
      ({ label, data, backgroundColor: this.gradient(rgb), borderWidth: 0, borderRadius: 8, borderSkipped: false });
    this.charts.push(new Chart(canvas, {
      type: 'bar',
      data: {
        labels: this.weekly.labels,
        datasets: [
          ds('Domain questions', this.weekly.domain, '6, 182, 212'),
          ds('Coding submissions', this.weekly.coding, '20, 184, 166'),
          ds('AI-scored answers', this.weekly.ai, '16, 185, 129'),
        ],
      },
      options: this.getBarChartOptions(),
    }));
  }

  private initTopicBarChart(Chart: any) {
    const canvas = document.getElementById('topicHorizontalBar') as HTMLCanvasElement;
    if (!canvas) return;
    const colors = ['rgba(6, 182, 212,0.8)', 'rgba(16,185,129,0.8)', 'rgba(20, 184, 166,0.8)',
      'rgba(245,158,11,0.8)', 'rgba(56, 189, 248,0.8)', 'rgba(239,68,68,0.8)'];
    this.charts.push(new Chart(canvas, {
      type: 'bar',
      data: {
        labels: this.topicScores.map((t) => t.label),
        datasets: [{
          label: 'Average AI score',
          data: this.topicScores.map((t) => t.value),
          backgroundColor: colors,
          borderRadius: 8,
          borderSkipped: false,
        }],
      },
      options: {
        ...this.getBarChartOptions(),
        indexAxis: 'y' as const,
        scales: {
          x: {
            beginAtZero: true,
            max: 100,
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: '#64748b', callback: (v: any) => v + '%' },
            border: { color: 'transparent' },
          },
          y: { grid: { display: false }, ticks: { color: '#94a3b8' }, border: { color: 'transparent' } },
        },
      },
    }));
  }

  private getBarChartOptions(): any {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: '#94a3b8',
            usePointStyle: true,
            pointStyle: 'circle',
          },
        },
        tooltip: { mode: 'index', intersect: false },
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#64748b' },
          border: { color: 'transparent' },
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#64748b' },
          border: { color: 'transparent' },
        },
      },
      animation: { duration: 1000, easing: 'easeOutQuart' },
    };
  }

  // ── Testimonial Autoplay ──────────────────────────────────────────
  private startTestimonialAutoplay() {
    this.testimonialTimer = setInterval(() => {
      this.activeTestimonial = (this.activeTestimonial + 1) % this.testimonials.length;
    }, 4000);
  }
}
