import { Component, OnInit, Signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import {
  fetchAiPhoneActivities,
  selectAiActivityPage,
  selectAiActivityPageSize,
  selectAllAiPhoneActivities,
} from '@store/ai-phone-activity.store';
import { AiPhoneActivity } from 'src/app/suite/features/shared/models/ai-agent';

enum FilterOptions {
  All,
  AIInBound,
  AIOutBound,
  MyOutBound,
}

@Component({
  selector: 'app-ai-agent-britney-dashboard',
  templateUrl: './ai-agent-britney-dashboard.component.html',
  styleUrls: ['./ai-agent-britney-dashboard.component.scss'],
})
export class AiAgentBritneyDashboardComponent implements OnInit {
  public tabs: { filter: any; title: string }[] = [
    { filter: FilterOptions.All, title: 'All' },
    { filter: FilterOptions.AIInBound, title: 'AI In-Bound' },
    { filter: FilterOptions.AIOutBound, title: 'AI Out-Bound' },
    { filter: FilterOptions.MyOutBound, title: 'My Out-Bound' },
  ];

  public activities: AiPhoneActivity[] = [];

  public filter = FilterOptions.All;
  public FilterOptions = FilterOptions;
  public page: Signal<number>;
  public pageSize: Signal<number>;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly store: Store
  ) {
    this.page = this.store.selectSignal(selectAiActivityPage);
    this.pageSize = this.store.selectSignal(selectAiActivityPageSize);
    this.getActivities(1);
    this.store.select(selectAllAiPhoneActivities).subscribe((activities) => {
      console.log(activities);
    });
  }

  ngOnInit(): void {
    const tab = Number(this.route.snapshot.queryParamMap.get('tab'));
    if (tab) {
      const _tab = this.tabs.find((t) => t.filter === tab);
      if (_tab) {
        this.filter = _tab.filter;
      }
    }
  }

  getActivities(page = 1) {
    this.store.dispatch(
      fetchAiPhoneActivities({
        request: {
          PageNumber: page,
          PageSize: this.pageSize(),
        },
      })
    );
  }

  selectFilter(filter: FilterOptions) {
    this.filter = filter;
  }
}
