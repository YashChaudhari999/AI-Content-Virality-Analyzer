import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { NgClass } from '@angular/common';
import { AnalysisResult } from '../../models/analysis.model';

@Component({
  selector: 'app-analysis',
  standalone: true,
  imports: [NgClass],
  templateUrl: './analysis.html',
  styleUrl: './analysis.css',
})
export class Analysis implements OnInit, OnDestroy {
  result = signal<AnalysisResult | null>(null);
  displayScore = signal(0);
  displayHook = signal(0);
  displayEngagement = signal(0);
  displayVisual = signal(0);
  displayTrend = signal(0);
  copyToast = signal<string | null>(null);
  private toastTimeout: ReturnType<typeof setTimeout> | null = null;
  private animationFrames: number[] = [];

  scoreColor = computed(() => {
    const s = this.result()?.score ?? 0;
    if (s >= 75) return { ring: '#34d399', bg: 'bg-emerald-500/10', text: 'text-emerald-400', label: 'High Viral Potential', emoji: '🔥', glow: 'shadow-emerald-500/20' };
    if (s >= 50) return { ring: '#fbbf24', bg: 'bg-amber-500/10', text: 'text-amber-400', label: 'Moderate Potential', emoji: '⚡', glow: 'shadow-amber-500/20' };
    if (s >= 25) return { ring: '#f97316', bg: 'bg-orange-500/10', text: 'text-orange-400', label: 'Needs Improvement', emoji: '🛠️', glow: 'shadow-orange-500/20' };
    return { ring: '#f87171', bg: 'bg-red-500/10', text: 'text-red-400', label: 'Low Potential', emoji: '📉', glow: 'shadow-red-500/20' };
  });

  readonly circumference = 2 * Math.PI * 52;
  dashOffset = computed(() => this.circumference * (1 - this.displayScore() / 100));

  breakdownCards = computed(() => {
    const b = this.result()?.breakdown;
    if (!b) return [];
    return [
      { label: 'Hook', value: b.hook, display: this.displayHook(), max: 25, gradient: 'from-brand-400 to-brand-600', iconBg: 'bg-brand-500/15', iconColor: 'text-brand-400', icon: 'hook' },
      { label: 'Engagement', value: b.engagement, display: this.displayEngagement(), max: 25, gradient: 'from-accent-cyan to-blue-500', iconBg: 'bg-accent-cyan/15', iconColor: 'text-accent-cyan', icon: 'engagement' },
      { label: 'Visual', value: b.visual, display: this.displayVisual(), max: 25, gradient: 'from-emerald-400 to-teal-500', iconBg: 'bg-emerald-500/15', iconColor: 'text-emerald-400', icon: 'visual' },
      { label: 'Trend', value: b.trend, display: this.displayTrend(), max: 25, gradient: 'from-accent-amber to-orange-500', iconBg: 'bg-amber-500/15', iconColor: 'text-accent-amber', icon: 'trend' },
    ];
  });

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Try to get result from router navigation state, then fallback to history.state
    const nav = this.router.getCurrentNavigation?.() ?? (history.state as any);
    const data = nav?.result as AnalysisResult | undefined;

    if (!data || typeof data.score !== 'number') {
      // No data available (e.g. page refresh) — redirect gracefully
      this.router.navigate(['/']);
      return;
    }

    this.result.set(data);

    // Stagger all counter animations
    setTimeout(() => this.animateCounter(this.displayScore, data.score, 1400), 200);
    setTimeout(() => this.animateCounter(this.displayHook, data.breakdown.hook, 1000), 500);
    setTimeout(() => this.animateCounter(this.displayEngagement, data.breakdown.engagement, 1000), 650);
    setTimeout(() => this.animateCounter(this.displayVisual, data.breakdown.visual, 1000), 800);
    setTimeout(() => this.animateCounter(this.displayTrend, data.breakdown.trend, 1000), 950);
  }

  ngOnDestroy(): void {
    // Clean up any pending animations and toasts
    this.animationFrames.forEach((id) => cancelAnimationFrame(id));
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
  }

  private animateCounter(sig: ReturnType<typeof signal<number>>, target: number, duration: number): void {
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      sig.set(Math.round((1 - Math.pow(1 - progress, 3)) * target));
      if (progress < 1) {
        const id = requestAnimationFrame(step);
        this.animationFrames.push(id);
      }
    };
    const id = requestAnimationFrame(step);
    this.animationFrames.push(id);
  }

  showToast(msg: string): void {
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.copyToast.set(msg);
    this.toastTimeout = setTimeout(() => this.copyToast.set(null), 2000);
  }

  copyHashtags(): void {
    navigator.clipboard.writeText(this.result()?.hashtags?.join(' ') ?? '');
    this.showToast('Hashtags copied!');
  }

  copyCaption(caption: string): void {
    navigator.clipboard.writeText(caption);
    this.showToast('Caption copied!');
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  getBreakdownPct(card: { display: number; max: number }): number {
    return (card.display / card.max) * 100;
  }
}
