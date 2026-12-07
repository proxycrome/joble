import { Component, ElementRef, EventEmitter, Output, ViewChild, ViewEncapsulation } from '@angular/core';
import { AvatarModule } from '../../avatar/avatar.module';
import { FormElementsModule } from '../form-elements.module';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { SharedDirectiveModule } from '../../../directives/shared-directive.module';
import { CommonModule } from '@angular/common';
import { combineLatest, Subject, take, takeUntil } from 'rxjs';
import { SearchboxComponent } from '../searchbox/searchbox.component';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { selectAllTeamMembers } from '@store/team-member.store';

@Component({
  selector: 'app-searchbox-users',
  templateUrl: './searchbox-users.component.html',
  styleUrls: ['./searchbox-users.component.scss'],
  standalone: true,
  imports: [AvatarModule, FormElementsModule, MatMenuModule, SharedDirectiveModule, CommonModule],
  encapsulation: ViewEncapsulation.None,
})
export class SearchboxUsersComponent {
  private unsubscriber = new Subject<void>();
  @ViewChild(MatMenuTrigger) trigger!: MatMenuTrigger;
  @ViewChild('searchBox', { static: false }) searchBox?: SearchboxComponent;

  public results: any[] = [];
  public search$ = new Subject<string>();

  @Output() selectUser = new EventEmitter();

  constructor(
    private readonly router: Router,
    private readonly store: Store
  ) { }

  ngOnInit(): void {
    this.search$.pipe(takeUntil(this.unsubscriber)).subscribe((term) => {
      if (term === '') {
        this.trigger.closeMenu();
        this.focus();
        return;
      }
      this.results = []
      combineLatest([
        this.store.select(selectAllTeamMembers),
      ])
        .pipe(take(1))
        .subscribe((members) => {
          members.map((member) => {
            member.map(mem => {
              if (mem.FirstName.toLowerCase().includes(term.toLowerCase()) || mem.LastName.toLowerCase().includes(term.toLowerCase())) {
                this.results.push(mem)
              }
            })
          });

          if (this.results.length > 0) {
            this.trigger.openMenu();
          } else {
            this.trigger.closeMenu();
            this.focus();
          }
        });
    });
  }

  select(result: any) {
    if (this.input) this.input.value = result.FirstName + ' ' + result?.LastName;
    this.selectUser.emit(result)
    this.trigger.closeMenu();
  }

  search(term: string) {
    this.search$.next(term);
  }

  menuOpened() {
    this.focus();
  }

  closeMenu() {
    this.trigger.closeMenu();
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete;
  }

  get input() {
    const input: ElementRef<HTMLInputElement> | undefined =
      this.searchBox?.input;
    return input?.nativeElement;
  }

  focus() {
    setTimeout(() => {
      if (!this.input) return;
      this.input.focus();
    }, 0);
  }
}
