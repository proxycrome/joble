import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { fetchTeams, selectAllTeams, selectTeamPage } from '@store/team.store';
import { BehaviorSubject, combineLatest, Subject, take, takeUntil } from 'rxjs';
import { ScrollManager } from 'src/app/suite/features/shared/models/scroll/scroll-manager';
import { TeamModel } from 'src/app/suite/features/shared/models/team/team.model';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-departments-access',
  templateUrl: './departments-access.component.html',
  styleUrls: ['./departments-access.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class DepartmentsAccessComponent implements OnInit {
  @Input() selectedDepartments: string[] = [];
  @Input() isWrapped = false;
  @Output() selectionChange = new EventEmitter<string[]>();
  @ViewChild('scrollContainer', { static: true })
  scrollContainer!: ElementRef<HTMLElement>;
  departments: TeamModel[] = [];
  iconAssets = environment.assetsIconsBaseUrl;

  page = 1;
  page$ = new Subject<number>();
  search$ = new BehaviorSubject<string>('');
  scrollManager = new ScrollManager();
  unsubscriber = new Subject<void>();

  constructor(private readonly store: Store) {}

  ngOnInit(): void {
    this.scrollManager
      .onScrollToBottom(this.scrollContainer.nativeElement)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((isBottom) => {
        if (isBottom) {
          this.page$.next(++this.page);
        }
      });
    this.page$.pipe(takeUntil(this.unsubscriber)).subscribe((page) => {
      this.store.dispatch(
        fetchTeams({ page: page <= 0 ? 1 : page, pageSize: 100 })
      );
    });

    this.store
      .select(selectTeamPage)
      .pipe(take(1))
      .subscribe((page) => this.page$.next(page));

    combineLatest([this.search$, this.store.select(selectAllTeams)])
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(([search, teams]) => {
        // const agentLuna = teams.find((d) => d.Name === 'Luna');
        // if (agentLuna) {
        //   if (!this.selectedDepartments.includes(agentLuna.Id)) {
        //     this.selectedDepartments.push(agentLuna.Id);
        //     this.selectionChange.emit(this.selectedDepartments);
        //   }
        // }

        this.departments = teams.filter((d) =>
          d.Name.toLowerCase().includes(search)
        );
      });
  }

  onSelect(department: TeamModel) {
    const index = this.selectedDepartments.findIndex(
      (d) => d === department.Id
    );

    if (index != -1) {
      this.selectedDepartments.splice(index, 1);
      return;
    }
    this.selectedDepartments.push(department.Id);
  }

  isDepartmentSelected(department: TeamModel) {
    return this.selectedDepartments.includes(department.Id);
  }

  search(term: string) {
    this.search$.next(term);
  }
}
