import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  Inject,
  ViewChild,
  ElementRef,
  Renderer2,
} from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { map, Observable, Subject, takeUntil } from 'rxjs';
import { InputMatChipsComponent } from 'src/app/suite/features/shared/components/input-mat-chips/input-mat-chips.component';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { environment } from 'src/environments/environments';
import * as aiActions from '@store/ai-avatar.store';
import * as AuthActions from '@store/auth.store';
import { TeamMemberService } from 'src/app/suite/features/shared/services/team-member.service';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';
import { selectAllTeamMembers } from '@store/team-member.store';
import { AISkillSuggestion } from 'src/app/suite/features/shared/models/ai-models';
import { MeetingTeamMember } from 'src/app/suite/features/shared/models/project/meeting.model';

@Component({
  selector: 'app-add-team-member',
  templateUrl: './add-team-member.component.html',
  styleUrls: ['./add-team-member.component.scss'],
})
export class AddTeamMemberComponent {
  @ViewChild(InputMatChipsComponent) child!: InputMatChipsComponent;
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();
  processingEfficiency: boolean = false;
  processingDate: boolean = false;
  processingTime: boolean = false;
  userRole!: string;
  tenant: any;
  skill_match: any;
  suggestedDate: any;
  suggested_skills!: AISkillSuggestion[];
  meeting_agenda!: any[];
  openModal: boolean = false;
  avatarCharacter!: AvatarCharacterModel | null;
  meetingID!: string;
  fileOversize: boolean = false;
  meetingAgenda: any;
  isAiSuggestedDate!: boolean;
  addParticipant: boolean = false;
  selectedTeamMembers: MeetingTeamMember[] = [];
  selectedTeamMembersId: string[] = [];
  private userId!: string;
  meetingOwner: any;
  efficiencyList!: any[];
  teamMembers!: any[];
  teamMemberOptions: any[] = [];
  private userTenantTeamMembers$: Observable<any[]> = new Subject();
  suggestedSkillsOptions!: string[];
  selectedParticipantSuggestedSkills: any = [];
  showSuggestedSkills: { [key: number]: boolean } = {};
  participantSuggestSkills: { [id: string]: any[] } = {};
  recommendedSkills: Record<string, string[]> = {};

  constructor(
    public dialogRef: MatDialogRef<AddTeamMemberComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private meetingService: MeetingService,
    private store: Store,
    private teamService: TeamMemberService,
    private calService: CalendarDateService,
    private renderer: Renderer2,
    private el: ElementRef
  ) {
    let unsubscriber = new Subject<void>();
    this.initTenantUsers();
    this.store.select(AuthActions.selectCurrentUser).subscribe((user) => {
      unsubscriber.next();
      unsubscriber.complete();
      unsubscriber = new Subject<void>();

      // this.userTenantTeamMembers$ = this.store
      //   .select(TeamActions.selectAllTeamMembersWithSkills)
      //   .pipe(
      //     takeUntil(unsubscriber),
      //     map((data) => data.filter((rec) => rec.auth_user_id != this.userId)),
      //     map((data) => {
      //       return data.map((user) => {
      //         const member = members.find((d) => d.Id === user.auth_user_id);

      //         return {
      //           id: user.auth_user_id,
      //           email: user.user.company_email ?? member?.Email ?? '',
      //           photoURL: user.user.picture ?? member?.ProfilePictureUrl,
      //           designation: user.profession,
      //           skills: user.skills,
      //           name: `${user.user.first_name} ${user.user.last_name}`,
      //           avatarText: `${user.user?.first_name?.slice(
      //             0,
      //             1
      //           )}${user.user?.last_name?.slice(0, 1)}`,
      //         };
      //       });
      //     })
      //   );

      this.userTenantTeamMembers$ = this.store
        .select(selectAllTeamMembers)
        .pipe(
          map((members) => {
            return (
              members
                // .filter((member) => member.Id !== user?.Id)
                .map((member) => ({
                  id: member.Id,
                  email: member.Email,
                  photoURL: member.ProfilePictureUrl,
                  designation: member.Designation,
                  skills: Object.values(member.Skills ?? {})
                    .map((skills) => skills.map((skill) => skill.Skill))
                    .flat(),
                  name: `${member.FirstName ?? ''} ${
                    member.LastName ?? ''
                  }`.trim(),
                  avatarText: `${(member.FirstName ?? '')[0]}${
                    (member.LastName ?? '')[0]
                  }`.trim(),
                }))
            );
          })
        );

      this.userTenantTeamMembers$
        .pipe(
          takeUntil(unsubscriber),
          // map((data) => data.filter((rec) => rec.Id != this.userId)),
          map((data) => {
            return data.map(
              ({
                id: _id,
                photoURL: photo,
                avatarText: avatar,
                email: id,
                name: value,
                skills,
              }) => ({ id, value, photo, avatar, skills, _id })
            );
          })
        )
        .subscribe((res) => {
          this.teamMembers = res;
          this.teamMemberOptions = res.filter((d) => d._id !== this.userId);
        });
    });
    // this.userTenantTeamMembers$ = this.store
    //   .select(TeamActions.selectAllTeamMembersWithSkills)
    //   .pipe(
    //     takeUntil(this.unsubscribe$),
    //     startWith([]),
    //     tap((data) => console.log(data)),
    //     map((data) => data.filter((rec) => rec.auth_user_id != this.userId)),
    //     map((data) => {
    //       debugger;
    //       return data.map((user) => ({
    //         // ...user,
    //         id: user.auth_user_id,
    //         email: user.user.company_email,
    //         photoURL: user.user.picture,
    //         designation: user.profession,
    //         skills: user.skills,
    //         name: `${user.user.first_name} ${user.user.last_name}`,
    //         avatarText: `${user.user?.first_name?.slice(
    //           0,
    //           1
    //         )}${user.user?.last_name?.slice(0, 1)}`,
    //       }));
    //     })
    //   );

    // this.userTenantTeamMembers$
    //   .pipe(
    //     takeUntil(this.unsubscribe$),
    //     map((data) => data.filter((rec) => rec.Id != this.userId)),
    //     map((data) => {
    //       debugger;
    //       return data.map(
    //         ({
    //           photoURL: photo,
    //           avatarText: avatar,
    //           email: id,
    //           name: value,
    //         }) => ({ id, value, photo, avatar })
    //       );
    //     })
    //   )
    //   .subscribe((res) => {
    //     this.teamMembers = res;
    //   });
    this.selectedTeamMembersId = data.selectedTeamMembersId;
    this.selectedTeamMembers = data.selectedTeamMembers || [];
    // this.suggested_skills = data.suggested_skills;

    this.calService.suggested_skills$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((skills: AISkillSuggestion[]) => {
        this.suggested_skills = skills;
        this.suggestedSkillsOptions = skills?.map((sk: any) => sk.skill);
      });

    this.calService.generated_agenda$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((agenda: any) => {
        this.meeting_agenda = agenda;
      });
    this.selectedParticipantSuggestedSkills = data.participantSuggestedSkills;

    if (data?.skill_match) {
      this.skill_match = data?.skill_match;
      this.efficiencyList = Object.entries(
        this.skill_match?.skill_distribution
      ).map(([title, data]) => ({ title, data }));
    }

    this.store
      .select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((avatar: any) => {
        this.avatarCharacter = avatar;
      });

    this.selectedTeamMembers.forEach((member, index) => {
      this.showSuggestedSkills[index] = false;
    });
  }

  ngOnInit(): void {
    this.participantSuggestSkills = this.participantSuggestSkillsForMember;
  }

  close() {
    this.dialogRef.close();
  }

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
      });
  }

  selectTeamMember(members: MeetingTeamMember[]) {
    let tenantMembers: any;
    if (members?.length > 0) {
      this.userTenantTeamMembers$.subscribe((res) => (tenantMembers = res));
      const selectedMembers = tenantMembers?.filter((e: any) =>
        members.some((i: any) => i.id === e.email)
      );
      const externalMembers = members.filter((i: any) => i.isExternalMember);

      this.selectedTeamMembers = [...selectedMembers, ...externalMembers];
      this.selectedTeamMembersId = this.selectedTeamMembers.map(
        (rec) => rec.id
      );
    }
  }

  skillMatch() {
    const added_participants = [
      ...this.selectedTeamMembersId.filter((value: any) => value !== false),
      this.userId,
    ];
    const payload = {
      suggested_skills: this.suggested_skills,
      added_participants,
      meeting_agenda: this.meeting_agenda,
      recommended_skills: this.recommendedSkills,
    };

    // payload.added_participants.push(this.data.meetingOwner?.id);

    this.processingEfficiency = true;
    this.skill_match = undefined;
    // this.efficiencyList = [];
    this.meetingService
      .getSkillMatch(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.processingEfficiency = false;
          this.skill_match = res;
          this.efficiencyList = Object.entries(res?.skill_distribution).map(
            ([title, data]) => ({ title, data })
          );
        },
        error: (err: HttpErrorResponse) => {
          this.processingEfficiency = false;
        },
      });
  }

  setWidth(e: any) {
    setTimeout(() => {
      const child = document.querySelector('.team-skill-dropdown');
      if (child) {
        // this.renderer.setStyle(child.parentElement, 'width', '100%'); // Set custom width safely
        // this.renderer.setStyle(
        //   child.parentElement,
        //   'transition',
        //   'width .35s ease-in-out'
        // ); // Set custom width safely
      }
    }, 100);
  }

  removeTeamMember(index: any, { id, email }: { email?: string; id?: string }) {
    if (!email) return;
    this.selectedTeamMembers.splice(index, 1);
    this.child.remove(email);
    this.selectedParticipantSuggestedSkills =
      this.selectedParticipantSuggestedSkills.filter(
        (e: any) => e.auth_user_id != id
      );
  }

  saveTeam() {
    this.dialogRef.close({
      selectedTeamMembers: this.selectedTeamMembers,
      skill_match: this.skill_match,
      participantSuggestedSkills: this.selectedParticipantSuggestedSkills,
    });
  }

  getAvailableSkill(skills: any) {
    if (!skills || skills.length < 1) {
      return null;
    }
    if (!this.suggested_skills || this.suggested_skills?.length < 1) {
      return null;
    }

    const suggested_skills = Array.from(
      this.suggested_skills,
      (e: any) => e.skill
    );
    // const participant_skills = Array.from(skills, (e: any) => e.name);
    const a_skill = skills.filter((skill: any) =>
      suggested_skills.includes(skill)
    );
    return a_skill.join(', ');
  }

  participantSuggestedSkills({ value, id }: { value: string[]; id: string }) {
    this.selectedParticipantSuggestedSkills =
      this.selectedParticipantSuggestedSkills.filter(
        (e: any) => e.auth_user_id != id
      );
    if (value) {
      this.selectedParticipantSuggestedSkills.push({
        auth_user_id: id,
        suggested_skills: value ?? [],
      });
    }

    if (id) {
      this.recommendedSkills[id] = value ?? [];
      this.skillMatch();
    }
  }

  toggleSuggestedSkills(index: number) {
    this.showSuggestedSkills[index] = !this.showSuggestedSkills[index];
  }

  getPartcipantSuggestSkills(id: string) {
    const currentMember = this.selectedParticipantSuggestedSkills.find(
      (member: any) => member.auth_user_id == id
    );
    return currentMember || [];
  }

  get participantSuggestSkillsForMember(): { [id: string]: any[] } {
    // debugger;
    // Map `selectedParticipantSuggestedSkills` into a key-value pair object
    const mappedSkills: { [id: string]: any[] } = {};
    this.selectedParticipantSuggestedSkills.forEach((member: any) => {
      mappedSkills[member.auth_user_id] = member.suggested_skills || [];
    });
    return mappedSkills;
  }
}
