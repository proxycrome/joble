import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { fetchTeams, selectAllTeams } from '@store/team.store';
import { BehaviorSubject, combineLatest, Subject, takeUntil } from 'rxjs';
import { TeamModel } from 'src/app/suite/features/shared/models/team/team.model';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-department-access-menu',
  templateUrl: './department-access-menu.component.html',
  styleUrls: ['./department-access-menu.component.scss'],
})
export class DepartmentAccessMenuComponent implements OnDestroy {
  @Input() selected: string[] = [];
  @Output() select = new EventEmitter<TeamModel>();
  @Output() remove = new EventEmitter<TeamModel>();

  public departments: TeamModel[] = [];
  public iconAssets = environment.assetsIconsBaseUrl;
  public search$ = new BehaviorSubject('');
  private unsubscribe$ = new Subject<void>();

  constructor(private readonly store: Store) {
    this.store.dispatch(fetchTeams({ page: 1, pageSize: 100 }));
    combineLatest([this.search$, this.store.select(selectAllTeams)])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([search, teams]) => {
        this.departments = teams.filter((d) =>
          d.Name.toLowerCase().includes(search)
        );
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  isDepartmentSelected(department: TeamModel) {
    return this.selected.includes(department.Id);
  }

  onSelect(event: Event, department: TeamModel) {
    this.disableClose(event);
    const index = this.selected.findIndex((d) => d === department.Id);

    if (index !== -1) {
      this.remove.emit(department);
      return;
    }
    this.select.emit(department);
  }

  disableClose(event: Event) {
    event.stopPropagation();
    event.preventDefault();
  }
}
