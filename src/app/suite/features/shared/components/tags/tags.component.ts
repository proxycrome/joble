import { Component, ElementRef, EventEmitter, HostListener, OnInit, Output, Input, SimpleChanges } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import * as SprintActions from '@store/sprint.store';
import { selectCurrentUserCompany } from '@store/auth.store';
import { Subject, take, takeUntil } from 'rxjs';
import { SprintTag } from '../../models/project/tag.model';
import { Store } from '@ngrx/store';

interface tag { name: string, value: string, selected: boolean }
@Component({
  selector: 'app-tags',
  templateUrl: './tags.component.html',
  styleUrls: ['./tags.component.scss']
})
export class TagsComponent implements OnInit {
  private unsubscribe: Subject<void> = new Subject();

  @Output() selectedTag = new EventEmitter<string>();
  @Output() editSelectedTag = new EventEmitter<string>();
  @Output() closeTag = new EventEmitter<void>();
  @Input() editTagValue?: string;
  @Input() editTag?: boolean = false;

  type: string = 'new'

  todoTagsFromApi: tag[] = []
  todoTagsFromApiFilter: tag[] = []
  @Output() selectedTags = new EventEmitter<tag>();
  @Input() searchTag: string = '';
  @Input() addaTag: string = '';
  companyUser: any;
  tagLoading: boolean = false;
  new: boolean = false;

  constructor(private elementRef: ElementRef, private actions$: Actions, private store$: Store) {
    this.store$.select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(comp => {
        this.companyUser = comp
        if (comp)
          this.store$.dispatch(SprintActions.fetchSprintTags({ TenantId: comp?.UserId }));
      });
    this.fetchTenantTags()
  }

  ngOnInit() {
    // Set initial input value if provided
    // const inputElement = this.elementRef.nativeElement.querySelector('.input_box');
    // if (inputElement && this.initialTag) {
    //   inputElement.value = this.initialTag;
    // } else {
    //   inputElement.value = '';
    // }
  }

  ngOnChanges(simpleChanges: SimpleChanges) {
    if (simpleChanges['searchTag']?.currentValue) {
      this.searchTag = simpleChanges['searchTag'].currentValue      
      this.checkForTag()
    }
    if (simpleChanges['addaTag']?.currentValue) {
      let k = this.todoTagsFromApiFilter.find((h) => h.name.toLowerCase() == this.searchTag.toLowerCase())
      
      if (k){
        k.selected = true
        this.selectedTags.emit(k)
      } 
      else this.addTag()
    }
  }

  fetchTenantTags(type?: string) {
    this.actions$.pipe(ofType(SprintActions.fetchSprintTagsSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res) => {
        let tags = res.tags.map((tag: SprintTag) => ({ name: tag.TagName, value: tag.Id, selected: false }))
        // if (!this.todoTagsFromApi.length) this.todoTagsFromApi = tags
        if(this.todoTagsFromApiFilter.length){
          tags.filter((tg) => {
            let same = this.todoTagsFromApiFilter.find(t => t.value == tg.value && t.selected)
            if(same) tg.selected = true
          })
        }
        if (this.new) {
          let tag = tags.find((t: any) => t.name.toLowerCase() == this.searchTag.toLowerCase())
          if(tag) tag.selected = true
          this.selectedTags.emit(tag)
        }

        this.tagLoading = false
        this.todoTagsFromApi = tags
        this.todoTagsFromApiFilter = tags
        // this.todoTagsFromApi = tags.filter((tg: any) => this.todoTagsFromApi.find((t: any) => t.value == tg.value))
      });
  }

  selectTag(tag: tag) {
    tag.selected = true
    this.todoTagsFromApiFilter.map(l => l.name == tag.name ? l.selected = true : null)
    this.selectedTags.emit(tag);
  }

  checkForTag() {
    if(this.searchTag == ''){
      this.todoTagsFromApi = this.todoTagsFromApiFilter
      return
    }
    this.todoTagsFromApi = this.todoTagsFromApiFilter.filter((k) =>
      k.name.toLowerCase().includes(this.searchTag.toLowerCase()))
  }

  addTag() {
    let tenantId = this.companyUser.tenant.Id;
    let userId = this.companyUser.UserId;
    this.tagLoading = true
    if (tenantId) {
      this.store$.dispatch(SprintActions.createSprintTag({ TagName: this.searchTag, TenantId: tenantId, UserId: userId }));

      this.actions$.pipe(ofType(SprintActions.createSprintTagSuccess))
        .pipe(takeUntil(this.unsubscribe), take(1))
        .subscribe((res) => {
          this.store$.dispatch(SprintActions.fetchSprintTags({ TenantId: this.companyUser.UserId }));
          this.new = true
          // this.fetchTenantTags('new'); console.log('recalled')
        });
    }
  }

  onEnterPress(event: any) {
    const value = event.target.value.trim();
    if (value) {
      this.selectedTag.emit(value);
      event.target.value = '';  // Clear input
    }
  }

  onEditTag(event: any) {
    const value = event.target.value.trim();
    if (value) {
      this.editSelectedTag.emit(value);
      event.target.value = '';  // Clear input
    }
  }

  // close() {
  //   this.closeTag.emit(false);
  // }

  @HostListener('document:click', ['$event.target'])
  onClickOutside(target: HTMLElement) {
    if (!this.elementRef.nativeElement.contains(target)) {
      this.closeTag.emit();
    }
  }

}
