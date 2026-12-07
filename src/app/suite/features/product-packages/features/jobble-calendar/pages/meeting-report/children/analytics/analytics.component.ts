import {
  AfterViewInit,
  Component,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { WEEKS } from 'src/app/suite/features/shared/constants/dates';
import { environment } from 'src/environments/environments';
import { Chart } from 'chart.js/auto';
import {
  BehaviorSubject,
  combineLatest,
  Observable,
  Subject,
  takeUntil,
} from 'rxjs';
import {
  MeetingAttendanceResponse,
  MeetingEffectivenessResponse,
  MeetingEfficiencyResponse,
  MeetingEfficiencyScoreResponse,
  MeetingEngagementResponse,
  MeetingMetricResponse,
  MeetingPunctualityResponse,
} from 'src/app/suite/features/shared/models/ai-models';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { MatDialog } from '@angular/material/dialog';
import { EfficiencyScoreSharerComponent } from '../../modals/efficiency-score-sharer/efficiency-score-sharer.component';
import { I } from '@angular/cdk/keycodes';

enum AnalyticTabs {
  All,
  Personal,
}

enum PerformaceChartTabs {
  All,
  Global,
  Industry,
  Company,
}

@Component({
  selector: 'app-analytics',
  templateUrl: './analytics.component.html',
  styleUrls: ['./analytics.component.scss'],
})
export class AnalyticsComponent implements OnInit, AfterViewInit, OnDestroy {
  public readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  public readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  public members: TeamMemberModel[] = [];
  public efficiencyScore$!: Observable<number>;
  public skillMatch$!: Observable<MeetingEfficiencyResponse | null>;
  public meetingAttendance$!: Observable<MeetingAttendanceResponse | null>;
  public meetingPunctuality$!: Observable<MeetingPunctualityResponse | null>;
  public meetingEngagement$!: Observable<MeetingEngagementResponse | null>;
  public meetingEffectiveness$!: Observable<MeetingEffectivenessResponse | null>;
  public globalPerformance$!: Observable<Record<string, MeetingMetricResponse>>;
  public industryPerformance$!: Observable<
    Record<string, MeetingMetricResponse>
  >;
  public companyPerformance$!: Observable<
    Record<string, MeetingMetricResponse>
  >;

  public readonly tabs = [
    { title: 'All Analytics', tab: AnalyticTabs.All },
    // { title: 'My Analytics', tab: AnalyticTabs.Personal },
  ];
  public readonly trackByIndex = (index: number) => index;
  public readonly tab$ = new BehaviorSubject(AnalyticTabs.All);

  public labels = WEEKS.map((a) => a.short);
  public labelValues = [0, 0, 0, 0, 0, 0, 0];
  public analytics = {
    [AnalyticTabs.All]: [
      {
        title: 'Skill Match',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
      {
        title: 'Agenda Creation',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
      {
        title: 'Attendance',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
      {
        title: 'Punctuality',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
      {
        title: 'Engagement',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
      {
        title: 'Action Item Completion',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
      {
        title: 'Duration effectiveness',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
    ],
    [AnalyticTabs.Personal]: [
      {
        title: 'My Skill Match',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
      {
        title: 'My Attendance',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
      {
        title: 'My Punctuality',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
      {
        title: 'My Engagement',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
      {
        title: 'How I Compare to Others',
        percent: 0,
        subtitle: '',
        percentText: '',
        computed: false,
      },
    ],
  };
  public AnalyticTabs = AnalyticTabs;

  public readonly performanceTabs = [
    // { title: 'All', tab: PerformaceChartTabs.All },
    { title: 'Globally', tab: PerformaceChartTabs.Global },
    { title: 'Industry', tab: PerformaceChartTabs.Industry },
    { title: 'Company', tab: PerformaceChartTabs.Company },
  ];
  public performanceTab = PerformaceChartTabs.Global;
  public PerformanceChartTab = PerformaceChartTabs;
  public performanceChartData: Record<
    PerformaceChartTabs,
    {
      label: string[];
      dataset: {
        label: string;
        data: number[];
        borderColor: string;
        backgroundColor: string;
      }[];
    }
  > = {
    [PerformaceChartTabs.All]: {
      label: this.labels,
      dataset: [],
    },
    [PerformaceChartTabs.Global]: {
      label: this.labels,
      dataset: [],
    },
    [PerformaceChartTabs.Company]: {
      label: this.labels,
      dataset: [],
    },
    [PerformaceChartTabs.Industry]: {
      label: this.labels,
      dataset: [],
    },
  };
  private unsubscribe$ = new Subject<void>();

  constructor(private dialog: MatDialog) {}

  ngOnInit() {
    this.skillMatch$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((response) => {
        if (response) {
          const skillMatch = this.analytics[AnalyticTabs.All][0];
          const skills = Object.entries(response.skill_distribution)
            .filter(([key, value]) => value > 0)
            .map(([key]) => `<b>${key}</b>`);

          skillMatch.computed = true;
          skillMatch.percent = response.overall_skill_match;
          skillMatch.subtitle =
            skills.length === 0
              ? `None of the participants have the crucial skills`
              : `Meeting participants have ${skills.join(' and ')} which ${
                  skills.length > 1 ? 'are' : 'is'
                } crucial to the success of the meeting.`;
        }
      });

    this.meetingPunctuality$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((response) => {
        const punctuality = this.analytics[AnalyticTabs.All][3];

        if (response && response.success && punctuality) {
          const lateComers = this.members.filter((d) => {
            const punctualities = response.individual_punctualities;
            return d.Id in punctualities && punctualities[d.Id] < 100;
          });
          const count = lateComers.length;

          punctuality.percent = response.meeting_punctuality;
          punctuality.subtitle = `All Participants were punctual to the meeting.`;
          punctuality.computed = true;
          if (count > 0) {
            const names = lateComers
              .map((d) => `<b>${d.FirstName}</b>`)
              .join(', ');

            punctuality.subtitle += ` However, ${names} ${
              count > 1 ? 'were' : 'was'
            } late.`;
          }
        }
      });

    this.meetingAttendance$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((response) => {
        const attendance = this.analytics[AnalyticTabs.All][2];
        if (response && response.success && attendance) {
          const absentees = this.members.filter(
            (d) => !response.invitee_attendance[d.Id]
          );
          attendance.percent = response.attendance_percentage;
          attendance.subtitle = `Participants were in attendance`;
          attendance.computed = true;

          if (absentees.length > 0) {
            const count = absentees.length;
            const names = absentees
              .map((d) => `<b>${d.FirstName}</b>`)
              .join(', ');
            attendance.subtitle += ` except ${names} who ${
              count > 1 ? 'were' : 'was'
            } absent.`;
          }
        }
      });

    this.meetingEffectiveness$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((response) => {
        const effectiveness = this.analytics[AnalyticTabs.All][6];
        if (response && effectiveness) {
          effectiveness.percent = response.effectiveness_score;
          effectiveness.subtitle = `The meeting ended. Adhering to the ${response.deviation_minutes} set duration`;
          effectiveness.computed = true;
        }
      });

    this.meetingEngagement$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((response) => {
        const engagement = this.analytics[AnalyticTabs.All][4];
        if (response && engagement) {
          engagement.percent = response.engagement_score;
          engagement.subtitle = `Every participant made a contribution except`;
          engagement.computed = true;
        }
      });

    combineLatest([
      this.globalPerformance$,
      this.industryPerformance$,
      this.companyPerformance$,
    ]).subscribe(([global, industry, company]) => {
      this.setChartDataByTab(PerformaceChartTabs.Global, global);
      this.setChartDataByTab(PerformaceChartTabs.Industry, industry);
      this.setChartDataByTab(PerformaceChartTabs.Company, company);

      console.log(this.performanceChartData);
    });
  }

  ngAfterViewInit(): void {}

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  selectTab(tab: AnalyticTabs) {
    this.tab$.next(tab);
  }

  selectPerformaceTab(tab: PerformaceChartTabs) {
    this.performanceTab = tab;
  }

  onShare() {
    this.dialog.open(EfficiencyScoreSharerComponent, {
      maxWidth: 500,
    });
  }

  setChartDataByTab(
    tab: PerformaceChartTabs,
    record: Record<string, MeetingMetricResponse>
  ) {
    const { attendance, engagement, punctuality, skillMatch } =
      this.normalizeChartData(record);
    this.performanceChartData[tab].dataset = [
      {
        backgroundColor: '#8950FC',
        borderColor: '#8950FC',
        data: punctuality,
        label: 'Punctuality',
      },
      {
        backgroundColor: '#3CD856',
        borderColor: '#3CD856',
        data: attendance,
        label: 'Attendance',
      },
      {
        backgroundColor: '#07C0EA',
        borderColor: '#07C0EA',
        data: engagement,
        label: 'Engagement',
      },
      {
        backgroundColor: '#FFCA62',
        borderColor: '#FFCA62',
        data: skillMatch,
        label: 'Skill Match',
      },
    ];
  }

  normalizeChartData(record: Record<string, MeetingMetricResponse>) {
    const weekDays = [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ];

    const punctuality: number[] = [];
    const attendance: number[] = [];
    const engagement: number[] = [];
    const skillMatch: number[] = [];

    for (const day of weekDays) {
      punctuality.push(record[day]?.punctuality ?? 0);
      attendance.push(record[day]?.attendance ?? 0);
      engagement.push(record[day]?.engagement ?? 0);
      skillMatch.push(record[day]?.skill_match ?? 0);
    }

    return { punctuality, attendance, engagement, skillMatch };
  }
}
