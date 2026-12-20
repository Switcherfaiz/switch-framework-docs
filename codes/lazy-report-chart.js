import { SwitchComponent } from 'switch-framework';

export class ReportChart extends SwitchComponent {
  static tag = 'sw-report-chart';

  render() {
    return `<div class="chart">Weekly views — chart module loaded</div>`;
  }

  styleSheet() {
    return `
      .chart {
        padding: 24px;
        border-radius: 12px;
        background: #111;
        color: #fff;
        font-weight: 700;
      }
    `;
  }
}

export default ReportChart;
