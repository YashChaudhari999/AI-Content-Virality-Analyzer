import { Component, OnInit, OnDestroy, signal } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center gap-8 py-20 animate-fade-in-up">

      <!-- Orbital spinner -->
      <div class="relative w-28 h-28">
        <!-- Outer glow -->
        <div class="absolute inset-0 rounded-full bg-brand-500/10 blur-xl animate-pulse"></div>

        <!-- Track -->
        <div class="absolute inset-0 rounded-full border border-white/[0.04]"></div>

        <!-- Spinning ring 1 -->
        <svg class="absolute inset-0 w-full h-full animate-spin-slow" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="url(#loaderGrad1)"
                  stroke-width="3" stroke-linecap="round"
                  stroke-dasharray="80 260"/>
          <defs>
            <linearGradient id="loaderGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="oklch(0.68 0.17 280)"/>
              <stop offset="100%" stop-color="transparent"/>
            </linearGradient>
          </defs>
        </svg>

        <!-- Spinning ring 2 (reverse) -->
        <svg class="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)]" viewBox="0 0 120 120"
             style="animation: spin-slow 1.8s linear infinite reverse;">
          <circle cx="60" cy="60" r="54" fill="none" stroke="url(#loaderGrad2)"
                  stroke-width="2" stroke-linecap="round"
                  stroke-dasharray="50 290"/>
          <defs>
            <linearGradient id="loaderGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="oklch(0.78 0.14 200)"/>
              <stop offset="100%" stop-color="transparent"/>
            </linearGradient>
          </defs>
        </svg>

        <!-- Orbiting dot -->
        <div class="absolute inset-0 flex items-center justify-center">
          <div style="animation: orbit 2.4s linear infinite;">
            <div class="w-2 h-2 rounded-full bg-brand-400 shadow-lg shadow-brand-400/50"></div>
          </div>
        </div>

        <!-- Center icon -->
        <div class="absolute inset-0 flex items-center justify-center">
          <div class="w-14 h-14 rounded-2xl bg-surface-900/80 backdrop-blur border border-white/[0.06]
                      flex items-center justify-center animate-float">
            <svg class="w-7 h-7 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round"
                    d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z"/>
            </svg>
          </div>
        </div>
      </div>

      <!-- Status text (cycles through stages) -->
      <div class="text-center space-y-2.5">
        <p class="text-xl font-bold text-white tracking-tight">{{ stageTitle() }}</p>
        <p class="text-sm text-surface-200/40 max-w-xs mx-auto leading-relaxed">{{ stageSubtitle() }}</p>
      </div>

      <!-- Progress indicator -->
      <div class="flex items-center gap-3 mt-1">
        @for (step of stages; track step.title; let i = $index) {
          <div class="flex items-center gap-3">
            <div class="w-2 h-2 rounded-full transition-all duration-500"
                 [class]="i <= currentStage() ? 'bg-brand-400 scale-110 shadow-lg shadow-brand-400/40' : 'bg-white/10'"></div>
            @if (i < stages.length - 1) {
              <div class="w-6 h-px transition-colors duration-500"
                   [class]="i < currentStage() ? 'bg-brand-500/40' : 'bg-white/[0.06]'"></div>
            }
          </div>
        }
      </div>

      <!-- Shimmer skeleton -->
      <div class="w-72 space-y-3 mt-3">
        <div class="h-2 rounded-full animate-shimmer"></div>
        <div class="h-2 rounded-full animate-shimmer w-5/6 mx-auto" style="animation-delay:0.25s"></div>
        <div class="h-2 rounded-full animate-shimmer w-3/5 mx-auto" style="animation-delay:0.5s"></div>
      </div>
    </div>
  `,
})
export class Loader implements OnInit, OnDestroy {
  stages = [
    { title: 'Preparing content', subtitle: 'Uploading and processing your files…' },
    { title: 'Analyzing patterns', subtitle: 'Our AI is studying engagement signals…' },
    { title: 'Scoring virality', subtitle: 'Calculating hook, engagement & trend scores…' },
    { title: 'Generating insights', subtitle: 'Writing captions and selecting hashtags…' },
  ];

  currentStage = signal(0);
  stageTitle = signal(this.stages[0].title);
  stageSubtitle = signal(this.stages[0].subtitle);

  private intervalId: any;

  ngOnInit(): void {
    this.intervalId = setInterval(() => {
      const next = (this.currentStage() + 1) % this.stages.length;
      this.currentStage.set(next);
      this.stageTitle.set(this.stages[next].title);
      this.stageSubtitle.set(this.stages[next].subtitle);
    }, 3000);
  }

  ngOnDestroy(): void {
    clearInterval(this.intervalId);
  }
}
