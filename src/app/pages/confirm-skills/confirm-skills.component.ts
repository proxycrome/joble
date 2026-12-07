import {
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule, NgFor } from '@angular/common';
import { AiSophiaAvatarComponent } from '../../suite/features/shared/components/avatar/ai-jane-avatar/ai-sophia-avatar.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  MatChipEditedEvent,
  MatChipInput,
  MatChipInputEvent,
  MatChipsModule,
} from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { map, Observable, startWith } from 'rxjs';
import { FirstLetterCapitalizeDirective } from 'src/app/suite/features/shared/directives/first-letter-capitalize.directive';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { UserSkill } from 'src/app/suite/features/shared/models/skill/user-skill';
import { SKILLS } from 'src/app/suite/features/shared/constants/skills.constants';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { ToastrService } from 'ngx-toastr';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

enum ConfirmSkillViews {
  Main,
  Feedback,
}

const General = 23;

@Component({
  selector: 'app-confirm-skills',
  standalone: true,
  imports: [
    CommonModule,
    AiSophiaAvatarComponent,
    MatFormFieldModule,
    MatChipsModule,
    NgFor,
    MatIconModule,
    MatAutocompleteModule,
    ReactiveFormsModule,
    FirstLetterCapitalizeDirective,
    RouterLink,
    MatProgressSpinnerModule,
  ],
  templateUrl: './confirm-skills.component.html',
  styleUrls: ['./confirm-skills.component.scss'],
})
export class ConfirmSkillsComponent implements OnInit {
  @ViewChild(MatChipInput)
  skillInput!: MatChipInput;
  public suggestedSkills: string[] = [];
  public addOnBlur = false;
  public readonly separatorKeysCodes = [ENTER, COMMA] as const;
  public selectedSkills: string[] = [];
  public userFormSkills: UserSkill[] = [];
  public userSkills: UserSkill[] = [];
  public skills: UserSkill[] = [];
  public skillsFiltered$!: Observable<UserSkill[]>;
  public skillsControl = new FormControl('');
  public announcer = inject(LiveAnnouncer);
  public currentUser?: UserModel | null;
  public currentView = ConfirmSkillViews.Main;
  public ConfirmSkillViews = ConfirmSkillViews;
  public meetingId = '';
  public processing = false;
  public skillsSuggestionLoading = false;
  public userSkillsLoading = false;
  constructor(
    private readonly activatedRoute: ActivatedRoute,
    private readonly meetingService: MeetingService,
    private readonly store: Store,
    private readonly toastr: ToastrService,
    private readonly userService: UserService
  ) {}

  ngOnInit(): void {
    this.meetingId = this.activatedRoute.snapshot.queryParams['meetingId'];

    this.getSkillSuggestions();
    this.store.select(selectCurrentUser).subscribe((user) => {
      this.currentUser = user;
      if (this.userSkills.length === 0) {
        this.getUserSkills();
      }
    });

    this.skillsFiltered$ = this.skillsControl.valueChanges.pipe(
      startWith(''),
      map((value) => this._filter(value || ''))
    );

    SKILLS.forEach((item) => {
      this.skills = [
        ...this.skills,
        ...item.skills.map((skill) => ({
          Skill: skill,
          Category: item.category,
          CategoryId: item.id,
        })),
      ];
    });
  }

  private _filter(value: string): UserSkill[] {
    const filterValue =
      typeof value === 'string' ? (value || '').toLowerCase() : '';

    return this.skills.filter(
      (skill) =>
        skill.Skill.toLowerCase().includes(filterValue) &&
        !this.userFormSkills.find(
          (d) => d.Skill.toLowerCase() === skill.Skill.toLowerCase()
        )
    );
  }

  setView(mode: ConfirmSkillViews) {
    this.currentView = mode;
  }

  getUserSkills() {
    if (!this.currentUser) return;

    this.userSkillsLoading = true;
    this.userService.getUserSkills(this.currentUser.Id).subscribe({
      next: (res) => {
        this.userSkillsLoading = false;
        this.userSkills = res.Data;
      },
    });
  }

  getSkillSuggestions() {
    this.skillsSuggestionLoading = true;
    this.meetingService.getSkillSuggestions(this.meetingId).subscribe({
      next: (res) => {
        this.skillsSuggestionLoading = false;
        if (res.Data) {
          const suggestion = res.Data.UserSkills.find(
            (d) => d.UserId === this.currentUser?.Id
          );
          if (suggestion) {
            this.suggestedSkills = suggestion.Skills;
          }
        }
      },
    });
  }

  selectSkill(skill: string) {
    if (!this.selectedSkills.includes(skill)) {
      this.selectedSkills.push(skill);
      return;
    }

    this.selectedSkills = this.selectedSkills.filter((d) => d !== skill);
  }

  addSkill(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();

    // Add our fruit
    if (value) {
      this.userFormSkills.push({ Skill: value, CategoryId: General });
    }

    // Clear the input value
    event.chipInput!.clear();
    this.skillsControl.patchValue('');
  }

  removeSkill(skill: UserSkill): void {
    const index = this.userFormSkills.indexOf(skill);

    if (index >= 0) {
      this.userFormSkills.splice(index, 1);

      this.announcer.announce(`Removed ${skill}`);
    }
  }

  editSkill(skill: UserSkill, event: MatChipEditedEvent) {
    const value = event.value.trim();

    // Remove fruit if it no longer has a name
    if (!value) {
      this.removeSkill(skill);
      return;
    }

    // Edit existing fruit
    const index = this.userFormSkills.indexOf(skill);
    if (index >= 0) {
      this.userFormSkills[index].Skill = value;
    }
  }

  selectOption(event: MatAutocompleteSelectedEvent) {
    const skill = event.option.value as UserSkill;
    this.userFormSkills.push(skill);
    this.skillsControl.patchValue('');
    this.skillInput.clear();
  }

  findAndAddToSource(
    skill: UserSkill,
    source: { Category: number; Skills: string[] }[]
  ) {
    let skillContainer = source.find((d) => d.Category === skill.CategoryId);
    if (!skillContainer) {
      skillContainer = {
        Category: skill.CategoryId,
        Skills: [],
      };
      source.push(skillContainer);
    }
    skillContainer.Skills.push(skill.Skill);
  }

  submit() {
    if (this.processing) return;
    if (this.selectedSkills.length === 0 && this.userFormSkills.length === 0) {
      this.toastr.warning('Please select at least one skill', 'Warning');
      return;
    }
    const skills: { Category: number; Skills: string[] }[] = [];

    for (const skill of this.selectedSkills) {
      debugger;
      let item = this.skills.find(
        (d) => d.Skill.toLowerCase() === skill.toLowerCase()
      );

      if (!item) {
        item = { Skill: skill, CategoryId: General };
      }
      this.findAndAddToSource(item, skills);
    }

    for (const item of this.userFormSkills) {
      this.findAndAddToSource(item, skills);
    }
    this.processing = true;
    this.userService
      .saveUserSkills({
        UserId: this.currentUser?.Id,
        CategoryAndkills: skills,
      })
      .subscribe({
        next: (response) => {
          this.processing = false;
          this.setView(ConfirmSkillViews.Feedback);
        },
        error: (err) => {
          this.processing = false;
          this.toastr.error(httpErrorMessage(err));
        },
      });
  }
}
