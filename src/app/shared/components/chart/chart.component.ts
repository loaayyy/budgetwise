import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild
} from '@angular/core';
import Chart from 'chart.js/auto';

Chart.defaults.font.family = 'Inter, sans-serif';
Chart.defaults.color = '#64748B';

/**
 * Reusable chart (Chart.js). Usage:
 *   <app-chart type="bar" [data]="chartData" [options]="chartOptions" [height]="300"></app-chart>
 * The chart is drawn again whenever its inputs change.
 */
@Component({
  selector: 'app-chart',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<div class="chart-box" [style.height.px]="height"><canvas #canvas></canvas></div>`,
  styles: [`.chart-box { position: relative; width: 100%; }`]
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() type: 'bar' | 'line' | 'doughnut' | 'pie' = 'bar';
  @Input() data: any = { labels: [], datasets: [] };
  @Input() options: any = {};
  @Input() height = 300;

  @ViewChild('canvas') canvas?: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;

  ngAfterViewInit(): void {
    this.draw();
  }

  ngOnChanges(): void {
    if (this.canvas) this.draw();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private draw(): void {
    if (!this.canvas) return;
    this.chart?.destroy();
    this.chart = new Chart(this.canvas.nativeElement, {
      type: this.type,
      data: this.data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        ...this.options,
        plugins: {
          ...(this.options.plugins ?? {}),
          legend: { labels: { usePointStyle: true, boxWidth: 8 }, ...(this.options.plugins?.legend ?? {}) }
        }
      }
    });
  }
}
