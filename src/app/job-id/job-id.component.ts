import { Component, inject } from '@angular/core';
import { environment } from 'src/environments/environments';
import { SKILLS } from '../suite/features/shared/constants/skills.constants';
import { FormControl, Validators } from '@angular/forms';
import { map, Observable, startWith } from 'rxjs';
import { UserService } from '../suite/features/shared/services/user.service';
import { Store } from '@ngrx/store';
import { loginSuccess, selectCurrentUser, selectCurrentUserId, selectCurrentUserProfile } from '@store/auth.store';
import { ToastrService } from 'ngx-toastr';
import { updateProfileModel } from '../suite/features/shared/models/user/user.model';
import { AuthService } from '../suite/features/shared/services/auth.service';
import { PersonalityTestResult } from '../suite/features/shared/models/personality-test/personality-test';
import { NgxIndexedDBService } from 'ngx-indexed-db';

export interface SkillGroup {
  id: number;
  category: string;
  skills: string[];
}

@Component({
  selector: 'app-job-id',
  templateUrl: './job-id.component.html',
  styleUrls: ['./job-id.component.scss']
})
export class JobIdComponent {
  iconBaseUrl = environment.assetsIconsBaseUrl;
  imagesBaseUrl = environment.assetsImagesBaseUrl;
  user$ = inject(UserService)
  store = inject(Store)
  toast$ = inject(ToastrService)
  auth$ = inject(AuthService)

  workList: any = [
    { name: 'QA', timeline: 'Oct 2024 - Present' },
    { name: 'QAE', timeline: '0 Years' },
    { name: 'Senior Product Owner', timeline: 'Dec - Present' },
    { name: 'QAE', timeline: 'Oct 2024 - Present' },
  ];

  meetings: any = [
    { name: 'My meeting', people: ['MA', 'MB', 'MC'], time: 'Today 09:30 AM' },
    { name: 'My Second meeting', people: ['MA', 'MB', 'MC'], time: 'Today 09:30 AM' },
  ];

  chats: any = [
    { name: 'Osigwe Chidozie', chat: 'I sent you a message' },
    { name: 'Jude Ihemen', chat: 'I am sending you money' },
  ];

  skillsArray = SKILLS;

  skills: {
    Category: number,
    Skills: string[]
  }[] = []

  editSkills: boolean = false
  skill: string = '';

  rawskills: string[] = []

  skillGroup = new FormControl('', [Validators.required]);
  skillGroupOptions!: Observable<SkillGroup[]>;
  userid: string = '';
  currentUser: any;
  profilePic!: any;
  bio: string = '';
  username: string = '';
  personalityTestResult!: PersonalityTestResult;

  constructor(
    private dbService: NgxIndexedDBService,
  ){
    this.getDashboardData()
  }

  ngOnInit(): void {
    this.store.select(selectCurrentUserId).subscribe(id => this.userid = id || '')
    this.store.select(selectCurrentUserProfile).subscribe(user => this.currentUser = user)

    this.skillGroupOptions = this.skillGroup!.valueChanges.pipe(
      startWith(''),
      map(value => this._filterGroup(value || '')),
    );
    this.getSkills()
  }

  private _filterGroup(value: string): SkillGroup[] {
    if (value) {
      return this.skillsArray
        .map(group => ({ category: group.category, skills: _filter(group.skills, value), id: group.id }))
        .filter(group => group.skills.length > 0);
    }
    return this.skillsArray;
  }

  getSkills() {
    this.user$.getUserSkills(this.userid).subscribe({
      next: res => {
        res.Data.map((s: any) => {
          this.rawskills.push(s.Skill)
          let sk = this.skillsArray.find(e => e.category.replaceAll(' ', '').toLowerCase() == s.Category.toLowerCase())
          if (sk) {
            let sks = this.skills.find(e => e.Category == sk?.id)
            if (this.skills.length && sks) {
              sks.Skills.push(s.Skill)
            } else {
              this.skills.push({ Category: sk.id, Skills: [s.Skill] })
            }
          }
        })
      }
    })
  }

  enterSkill(eve: any) {
    console.log(eve.key.toLowerCase());
    let skill = this.skillGroup.value || ''
    if (eve.key.toLowerCase() == 'enter') {
      this.rawskills.push(skill)
      this.skillsArray.find(e => e.id == 23)?.skills.push(skill)
      this.skillGroup.reset('')
    }
  }

  selectSkill(skill: string, cate: SkillGroup) {
    console.log(skill, cate);

    let category = this.skills.find(s => s.Category == cate.id)
    if (category) {
      this.skills.map(sk => {
        if (sk.Category == cate.id) {
          sk.Skills.includes(skill) ? sk.Skills.splice(sk.Skills.indexOf(skill), 1) : sk.Skills.push(skill)
        }
      })
    } else {
      let skillk = {
        Category: cate.id,
        Skills: [skill]
      }
      this.skills.push(skillk)
    }
    this.rawskills.includes(skill) ? this.rawskills.splice(this.rawskills.indexOf(skill), 1) : this.rawskills.push(skill)
    // CategoryAndkills
  }

  removeChip(chip: string) {
    this.rawskills.splice(this.rawskills.indexOf(chip), 1)
    this.skills.map(sk => {
      sk.Skills.splice(sk.Skills.indexOf(chip), 1)
    })
  }

  saveSkills() {
    if (this.editSkills) {
      this.editSkills = false
      let load = {
        UserId: this.userid,
        CategoryAndkills: [...this.skills]
      }

      this.user$.saveUserSkills(load).subscribe({
        next: res => {
          this.toast$.success('', res.ResponseMessage)
        }, error: err => {
          this.toast$.error('', err.error.ResponseMessage)
        }
      })
    }
  }

  timebio: any;
  timename: any;

  timepos: any;
  designation: any;

  enterBio(key: any) {
    if (this.username.length > 50) {
      this.toast$.warning('Bio is to long', 'Warning')
      return
    }

    this.bio = key.target.innerText
    clearTimeout(this.timebio)

    if (key.key.toLowerCase() == 'enter') {
      this.updateProfile()
    }
    this.timebio = setTimeout(() => {
      this.updateProfile()
    }, 1000);
  }

  enterName(key: any) {
    if (this.username.length > 30) {
      this.toast$.warning('Name is to long', 'Warning')
      return
    }

    this.username = key.target.innerText
    clearTimeout(this.timename)

    if (key.key.toLowerCase() == 'enter') {
      this.updateProfile()
    }
    this.timename = setTimeout(() => {
      this.updateProfile()
    }, 1000);
  }

  enterPos(key: any) {
    if (this.username.length > 15) {
      this.toast$.warning('Designation is to long', 'Warning')
      return
    }
    this.designation = key.target.innerText
    clearTimeout(this.timepos)

    if (key.key.toLowerCase() == 'enter') {
      this.updateProfile()
    }
    this.timepos = setTimeout(() => {
      this.updateProfile()
    }, 1000);
  }


  uploadImg(img: Event) {
    const files = (img.target as HTMLInputElement).files ?? [];
    // this.profilePic = files[0];
    this.displaySelectedImages(files[0]);
  }

  fileURL!: { url: string; file: File };

  displaySelectedImages(file: File) {
    const fileURL = URL.createObjectURL(file);
    this.fileURL = { url: fileURL, file };

    if (file) {
      const reader = new FileReader();

      reader.onload = function (e: any) {
        const base64String = e.target.result;
        console.log(base64String); // This is the Base64 string
      };

      this.profilePic = reader.readAsDataURL(file); // Converts file to base64 string
    }

    this.updateProfile()
  }


  updateProfile() {
    let payload: any = {
      FirstName: this.username.split(' ')[0] || this.currentUser.FirstName,
      LastName: !this.username ? this.currentUser.LastName : this.username.split(' ').length > 1 ? this.username.split(' ')[this.username.split(' ').length - 1] : '',
      PhoneNumber: this.currentUser.PhoneNumber,
      UserId: this.currentUser.UserId,
      Bio: this.bio || this.currentUser.Bio,
      Designation: this.designation,
    }

    let formdata = new FormData

    for (const key in payload) {
      formdata.append(key, payload[key])
    }

    if (this.fileURL?.file) {
      formdata.append('ProfilePicture', this.fileURL.file)
    }

    this.user$.updateCurrentUser(formdata).subscribe({
      next: res => {
        this.auth$.postLogin().subscribe({
          next: res => {
            if (res) {
              this.store.dispatch(loginSuccess({ user: res }));
              this.toast$.success('', res.ResponseMessage)
            }
          }
        })
      }
    })
  }

  getDashboardData() {
    this.dbService.getAll('dashboard')
      .subscribe((dashboard: any) => {
        if (dashboard) {
          dashboard.map((entry: { key: string, value: any, id: number }) => {
            // if (entry.key == "productivityComparison") this.getProductivityComparission(entry.value);
            // if (entry.key == "globalProductivityComparison") this.getGlobalProductivityComparisson(entry.value);
            // if (entry.key == "speedStaminaAnalytics") this.getSpeedStaminaAnalytics(entry.value);
            if (entry.key == "personalityTestResult") this.getPersonalityTestResult(entry.value);
          })
        }
      })
  }

  getPersonalityTestResult(personalityData: PersonalityTestResult) {
    if (personalityData) {
      this.personalityTestResult = personalityData;
    }
  }
}

export const _filter = (opt: string[], value: string): string[] => {
  const filterValue = value.toLowerCase();

  return opt.filter(item => item.toLowerCase().includes(filterValue));
};
