import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { AiStudioComponent } from './ai-studio.component';
import { AiPracticeComponent } from './practice/ai-practice.component';
import { AiMockInterviewComponent } from './mock-interview/ai-mock-interview.component';
import { AiInsightsComponent } from './insights/ai-insights.component';
import { AiResumeComponent } from './resume/ai-resume.component';
import { AiEvaluationComponent } from './shared/ai-evaluation.component';
import { AiQuestionCardComponent } from './shared/ai-question-card.component';
import { AiMarkdownPipe } from './markdown.pipe';
import { aiAuthGuard } from './ai-auth.guard';

const routes: Routes = [
  {
    path: '',
    component: AiStudioComponent,
    canActivate: [aiAuthGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'practice' },
      { path: 'practice', component: AiPracticeComponent, title: 'AI Practice · InterviewPrepHub' },
      { path: 'mock-interview', component: AiMockInterviewComponent, title: 'AI Mock Interview · InterviewPrepHub' },
      { path: 'insights', component: AiInsightsComponent, title: 'Insights & Roadmap · InterviewPrepHub' },
      { path: 'resume', component: AiResumeComponent, title: 'Resume Prep · InterviewPrepHub' }
    ]
  }
];

@NgModule({
  declarations: [
    AiStudioComponent,
    AiPracticeComponent,
    AiMockInterviewComponent,
    AiInsightsComponent,
    AiResumeComponent,
    AiEvaluationComponent,
    AiQuestionCardComponent,
    AiMarkdownPipe
  ],
  imports: [CommonModule, FormsModule, RouterModule.forChild(routes)]
})
export class AiStudioModule {}
