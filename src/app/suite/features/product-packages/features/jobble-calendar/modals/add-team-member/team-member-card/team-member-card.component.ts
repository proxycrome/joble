import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environments';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { SharedAvatarModule } from 'src/app/suite/features/shared/shared-avatar.module';

@Component({
  selector: 'app-team-member-card',
  standalone: true,
  imports: [CommonModule, MatSelectModule, FormsModule, SharedAvatarModule],
  templateUrl: './team-member-card.component.html',
  styleUrls: ['./team-member-card.component.scss'],
})
export class TeamMemberCardComponent implements OnInit, OnChanges {
  @Input() member: any;
  @Input() canEdit = true;
  @Input() canRemove = true;
  @Input() skillSuggestionOptions: any[] = [];
  @Input() skillSuggestion: any[] = [];
  @Input() recommendedSkills?: string[];
  @Input() isEdit = false;
  @Output() remove = new EventEmitter<any>();
  @Output() suggestSkill = new EventEmitter<{ id: string; value: string[] }>();

  public iconBaseUrl = environment.assetsIconsBaseUrl;
  public imgBaseUrl = environment.assetsImagesBaseUrl;
  public availableSkills: string | null = null;

  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {
    this.availableSkills = this.getAvailableSkill();
    console.log('Available', this.availableSkills);
  }

  onRemove() {
    this.remove.emit(this.member);
  }

  toggleEdit() {
    this.isEdit = !this.isEdit;
  }

  participantSuggestedSkills(input: any, id: string) {
    this.suggestSkill.emit({ id: this.member.id, value: input.value });
  }

  getAvailableSkill() {
    const skillSuggestions = [...(this.skillSuggestion || [])];
    const skills = [...(this.member.skills || [])];

    // if (!skills || skills.length < 1) {
    //   return null;
    // }
    // if (skillSuggestions.length === 0) {
    //   return null;
    // }

    // const participant_skills = Array.from(skills, (e: any) => e.name);
    const a_skill = skills.filter((skill: any) =>
      skillSuggestions.includes(skill)
    );
    return [...a_skill, ...(this.recommendedSkills || [])].join(', ');
  }
}
