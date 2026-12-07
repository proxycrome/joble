import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  OnInit,
  Output,
  Signal,
  ViewChild,
} from '@angular/core';
import { Store } from '@ngrx/store';
import * as CampaignStore from '@store/campaign.store';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { Campaign } from 'src/app/suite/features/shared/models/contact';
import { ScrollManager } from 'src/app/suite/features/shared/models/scroll/scroll-manager';

enum OutboundDashboardViews {
  Main,
  Edit,
}

@Component({
  selector: 'app-outbound-call-dashboard',
  templateUrl: './outbound-call-dashboard.component.html',
  styleUrls: ['./outbound-call-dashboard.component.scss'],
})
export class OutboundCallDashboardComponent implements OnInit {
  @Output() create = new EventEmitter<void>();
  @Output() goBack = new EventEmitter<void>();
  @ViewChild('scrollContainer', { static: true })
  scrollContainer!: ElementRef<HTMLElement>;
  public campaigns: Campaign[] = [];
  public campaigns$: Observable<Campaign[]>;
  public filter: 'Active' | 'Completed' = 'Active';
  public showSearch = false;
  public trackById = (index: number, { Id }: Campaign) => Id;
  public view = OutboundDashboardViews.Main;
  public OutboundDashboardViews = OutboundDashboardViews;
  public selectedCampaign: Campaign | null = null;

  private scrollManager = new ScrollManager();
  private page = 1;
  private search$ = new BehaviorSubject<string>('');

  constructor(private readonly store: Store) {
    this.campaigns$ = this.store.select(CampaignStore.selectAllCampaigns);

    combineLatest([this.campaigns$, this.search$]).subscribe(
      ([campaigns, term]) => {
        this.campaigns = campaigns;

        // .filter((d) =>
        //   d.Group.Name.toLowerCase().includes(term.toLowerCase())
        // );
      }
    );

    this.getCampaigns();
  }

  ngOnInit(): void {
    this.scrollManager
      .onScrollToBottom(this.scrollContainer.nativeElement)
      .subscribe((onBottom) => {
        if (onBottom) {
          this.getCampaigns(++this.page);
        }
      });
  }

  onGoBack() {
    this.goBack.emit();
  }

  onCreate() {
    this.create.emit();
  }

  getCampaigns(page = 1) {
    this.store.dispatch(
      CampaignStore.fetchUserCampaigns({
        page,
        pageSize: 15,
        filter: this.filter,
      })
    );
  }

  filterBy(filter: 'Active' | 'Completed') {
    this.filter = filter;
    this.page = 1;
    this.store.dispatch(CampaignStore.clearCampaigns());
    this.getCampaigns(this.page);
  }

  search(term: string) {
    this.search$.next(term);
  }

  toggleSearch() {
    this.showSearch = !this.showSearch;
  }

  setView(view: OutboundDashboardViews) {
    this.view = view;
  }

  onEdit(campaign: Campaign) {
    this.selectedCampaign = campaign;
    this.setView(OutboundDashboardViews.Edit);
  }

  backToMain() {
    this.setView(OutboundDashboardViews.Main);
  }
}
