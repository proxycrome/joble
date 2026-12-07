import { Component, OnInit, NgZone, Inject, HostListener } from '@angular/core';
import { Store } from '@ngrx/store';
import * as authActions from '@store/auth.store';
import { userProfileModel } from 'src/app/suite/features/shared/models/user/profile.model';
import { Subject, takeUntil } from 'rxjs';
import { CircleConfig } from 'src/app/suite/features/shared/components/dashboard-circle-profile/dashboard-circle-profile.component';
import { PersonalityTestService } from 'src/app/suite/features/shared/services/personality-test.service';
import { PersonalityTestResult } from 'src/app/suite/features/shared/models/personality-test/personality-test';
import { HttpErrorResponse } from '@angular/common/http';
import { DOCUMENT } from '@angular/common';
import { AiOnboardingService } from 'src/app/suite/features/shared/services/ai-onboarding.service';
import * as jobidActions from '@store/jobid.store';
import * as aiActions from '@store/ai-avatar.store';
import * as memberActions from '@store/team-member.store';
import { Actions, ofType } from '@ngrx/effects';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { CompareProductivityService } from 'src/app/suite/features/shared/services/compare-productivity.service';
import { SpeedAndStamina } from 'src/app/suite/features/shared/models/others/speed-stamina';
import { WeeklyComparison } from 'src/app/suite/features/shared/models/others/weekly-comparison';
import { TodoAnalytics } from 'src/app/suite/features/shared/models/others/todo';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-productivity-dashboard',
  templateUrl: './productivity-dashboard.component.html',
  styleUrls: ['./productivity-dashboard.component.scss'],
})
export class ProductivityDashboardComponent implements OnInit {
  duration = [
    { id: 'week', value: 'This Week' },
    { id: 'allTime', value: 'All Time' },
    // { id: 'year', value: 'This Year' }
  ];
  isEmpty: boolean = true;
  currentUser: userProfileModel = new userProfileModel();
  productivityRating = [
    {
      grade: 'A',
      color: '#06C270',
      border: '#095E2E',
      chart: ['#EAFFF5', '#05A660'],
    },
    {
      grade: 'B',
      color: '#00B7C4',
      border: '#AAD9FF',
      chart: ['#EFFFFF', '#00B7C4'],
    },
    {
      grade: 'C',
      color: '#FFCA62',
      border: '#F6941F',
      chart: ['#FFFEE5', '#E5B800'],
    },
    {
      grade: 'D',
      color: '#F6941F',
      border: '#CE7C1C',
      chart: ['#FFF8E5', '#E57A00'],
    },
    {
      grade: 'E',
      color: '#E65A71',
      border: '#D32F2F',
      chart: ['#FFEBEE', '#DB4E65'],
    },
    {
      grade: 'F',
      color: '#D32F2F',
      border: '#2A0D0A',
      chart: ['#FFF3F3', '#E53535'],
    },
  ];
  private unsubscribe: Subject<void> = new Subject();
  authUser: any;
  todoCompletionRate: any = '90';
  todoCompleted: any = '300';
  productivityScore: any = '95';
  personalityTestResult!: PersonalityTestResult;
  loggedInUserAuth: any;
  avatarCharacter!: AvatarCharacterModel | null;
  graphData = {};
  currentStep: number = 1;
  buttons: string[] = ['company', 'Industry', 'Globally'];
  selected: string = 'company';

  workUsers: CircleConfig[] = [];

  globalRanks: any = [
    {
      name: 'Mubeen Abdulhameed',
      role: 'Frontend Lead',
      image: 'assets/icons/ranks/1st.png',
    },
    {
      name: 'Kayode Oluwa',
      role: 'Project Manager',
      image: 'assets/icons/ranks/1st.png',
    },
    {
      name: 'Nurudeen Bala',
      role: 'Frontend Developer',
      image: 'assets/icons/ranks/1st.png',
    },
    {
      name: 'Stephen King',
      role: 'Frontend Developer',
      image: 'assets/icons/ranks/1st.png',
    },
    {
      name: 'Chidozie Smart',
      role: 'Backend Lead',
      image: 'assets/icons/ranks/1st.png',
    },
    {
      name: 'Tomiwa Folorunsho',
      role: 'Fullstack Developer',
      image: 'assets/icons/ranks/1st.png',
    },
    {
      name: 'Mubeen Abdulhameed',
      role: 'Frontend Lead',
      image: 'assets/icons/ranks/1st.png',
    },
    {
      name: 'Mubeen Abdulhameed',
      role: 'Frontend Lead',
      image: 'assets/icons/ranks/1st.png',
    },
  ];
  userid: any;
  productRating: string = 's';
  DailyPercentage: any;
  members: any;
  colorGrade:
    | { grade: string; color: string; border: string; chart: Array<string> }
    | undefined;
  productivityPercent: any;
  productivityDiff: any;
  productivityMessage: string = '';
  isRightOpen: boolean = false;
  chartLabels: any;
  chartData: any;
  productivityChart!: any;
  isFetchingChartData: boolean = false;
  isFetchingGlobalComparisson: boolean = false;
  globalComparisson!: any;
  loggedInUserRank!: any;
  isFetchingSpeedStamina: boolean = false;
  speed: SpeedAndStamina[] = [
    { number: 20, color: '#F66B6B', type: 'turtle', active: false },
    { number: 40, color: '#FF8800', type: 'snail', active: false },
    { number: 60, color: '#FFC374', type: 'deer', active: false },
    { number: 80, color: '#4AD2C9', type: 'fox', active: false },
    { number: 100, color: '#06C270', type: 'cheetah', active: false },
  ];
  stamina: SpeedAndStamina[] = [
    { number: 20, color: '#F66B6B', type: 'turtle', active: false },
    { number: 40, color: '#FF8800', type: 'snail', active: false },
    { number: 60, color: '#FFC374', type: 'deer', active: false },
    { number: 80, color: '#4AD2C9', type: 'fox', active: false },
    { number: 100, color: '#06C270', type: 'cheetah', active: false },
  ];
  todoAnalytics: TodoAnalytics = {
    TodoCompletionRateonTime: 0,
    WeeklyTodoCompletionRateOnTime: 0,
    TodoCompletedOnTime: 0,
    WeeklyTotalTodoCompletedOnTime: 0,
    WeeklyTotalTodo: 0,
    TotalCompletedTodo: 0,
    TotalTodo: 0,
    WeeklyTotalTodoCompleted: 0,
    WeeklyAnalytics: {
      Monday: 0,
      Tuesday: 0,
      Wednesday: 0,
      Thursday: 0,
      Friday: 0,
      Saturday: 0,
    },
  };
  industryComparison: WeeklyComparison[] = [];
  subDomain!: string;
  companyName!: string;
  selectedTodoAnalytics = {
    TotalCompletedTodo: 0,
    TodoCompletionRateonTime: 0,
  }
  selectedAnalytic: string = 'week';

  workCircleFilterParams = [
    { name: 'This Week', value: 'week' },
    { name: 'All Time', value: 'all-time-top-collaborators' },
  ]
  filterValue: string = 'This Week'
  isFilterDropdownOpen: boolean = false;
  isFetchingWorkCircle: boolean = false;

  constructor(
    @Inject(Store) private store$: Store,
    private personalityTestService: PersonalityTestService,
    private ngZone: NgZone,
    private dbService: NgxIndexedDBService,
    @Inject(DOCUMENT) private document: Document,
    private aiOnboardingService: AiOnboardingService,
    private ui: UiStateService
  ) {
    // this.store$
    //   .select(jobidActions.selectJobIdProfile)
    //   .pipe(takeUntil(this.unsubscribe))
    //   .subscribe((user: any) => {
    //     this.authUser = user;
    //   });

      this.store$
      .select(authActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((user: any) => {
        this.authUser = user;
      });

    this.store$
      .select(authActions.selectCurrentUser)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((user: any) => {
        this.loggedInUserAuth = user;
      });

    this.store$
      .select(authActions.selectCurrentUserId)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((id: any) => {
        this.userid = id;
      });

    this.store$
      .select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((avatar: any) => {
        this.avatarCharacter = avatar;
      });

    this.store$
      .select(memberActions.selectAllTeamMembers)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((teams: any) => {
        this.members = teams;
      });

    this.store$.select(authActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe)).subscribe((userCompany: any) => {
        this.companyName = userCompany.tenant.CompanyName
        this.subDomain = userCompany.tenant.Subdomain
      }
    )

    
    this.ui.refreshDashboard.next(true)
    this.ui.$dashboardUpdate.subscribe((e) => e ? this.getDashboardData() : '')
    this.ui.$rightSidebar.subscribe((e) => (this.isRightOpen = e));
    this.ui.$isFetchingWorkCircle.subscribe((v) => {
      this.isFetchingWorkCircle = v
    })
  }

  ngOnInit() {
    // this.getUserDetails();
    this.getAvatarCharacter();
    this.getDashboardData();
  }

  getDashboardData() {      
    this.dbService.getAll('dashboard')
      .subscribe((dashboard: any) => {
        
        if (dashboard) {
          dashboard.map((entry: { key: string, value: any, id: number }) => {
            if (entry.key == "weeklytodos") this.getWeeklyTodos(entry.value);
            if (entry.key == "todoAnalytics") this.getTodoAnalysis(entry.value);
            if (entry.key == "workCircle") this.getWorkCircle(entry.value);
            if (entry.key == "productivityComparison") this.getProductivityComparission(entry.value);
            if (entry.key == "globalProductivityComparison") this.getGlobalProductivityComparisson(entry.value);
            if (entry.key == "speedStaminaAnalytics") this.getSpeedStaminaAnalytics(entry.value);
            if (entry.key == "industryComparison") this.getIndustryProductivityComparisson(entry.value);
            if (entry.key == "personalityTestResult") this.getPersonalityTestResult(entry.value);
          })
        }
      })
  }

  processTodoAnalyticsData(data: any): any {
    const getValidNumber = (value: any): number => {
      return !isNaN(value) && value !== undefined && value !== null
        ? Math.round(value)
        : 0;
    };
  
    const validateObject = (obj: any): any => {
      const validatedObject: any = {};
      Object.keys(obj).forEach((key) => {
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          // Recursively validate nested objects
          validatedObject[key] = validateObject(obj[key]);
        } else {
          // Validate numeric values
          validatedObject[key] = getValidNumber(obj[key]);
        }
      });
      return validatedObject;
    };
  
    return validateObject(data);
  }
  

  getTodoAnalysis(res: any) {    
    this.todoAnalytics = this.processTodoAnalyticsData(res.Data);  
    // this.selectedTodoAnalytics.TotalCompletedTodo = this.todoAnalytics.WeeklyTotalTodoCompleted;
    // this.selectedTodoAnalytics.TodoCompletionRateonTime = this.todoAnalytics.WeeklyTodoCompletionRateOnTime;
  }

  getWorkCircle(res: any) {
    if (res.length) {
      this.workUsers = []
      
      res.map((member: any, index: number) => {
        let team_member = this.members.find(
          (mem: any) => mem.Id == member.jobId
        );

        let circle: CircleConfig = {
          name:
            team_member?.FirstName + ' ' + team_member?.LastName ||
            member.dm?.name ||
            'NA',
          badge: index + 1,
          callid: member.callId,
          role: team_member?.RoleName || member.dm?.description || 'NA',
          userid: member?.jobId,
          imgUrl: team_member?.ProfilePictureUrl || '',
          dm: member?.dm,
        };
        this.workUsers.push(circle);
      });
    }
  }

  getWeeklyTodos(res: any) {
    if (res.Data) {
      this.productRating = res.Data.Grade;
      this.colorGrade = this.productivityRating.find(
        (e) => e.grade == this.productRating
      );
      this.DailyPercentage = res.Data.DailyPercentage;
      this.productivityPercent = this.getValidNumber(
        res.Data.WeeklyPercentage
      );
      this.productivityDiff = this.getValidNumber(
        res.Data.PercentageDifference
      );
      this.isEmpty = false;
      let prev: any;
      let aft: any;
      if (this.colorGrade) {
        prev =
          this.productivityRating[
            this.productivityRating.indexOf(this.colorGrade) + 1
          ]?.grade;
        aft =
          this.productivityRating[
            this.productivityRating.indexOf(this.colorGrade) - 1
          ]?.grade;
      }
      this.productivityMessage =
        this.productivityDiff < 0
          ? `Try not to drop to level ${prev}`
          : `Try to get to level ${aft}`;
    }
  }
  
  filterProductivity(value: { id: "week" | "allTime" }) {
    this.selectedAnalytic = value.id;
  
    // const analyticsMap = {
    //   week: {
    //     TotalCompletedTodo: this.getValidNumber(this.todoAnalytics?.WeeklyTotalTodoCompleted),
    //     TodoCompletionRateonTime: this.getValidNumber(this.todoAnalytics?.WeeklyTodoCompletionRateOnTime)
    //   },
    //   allTime: {
    //     TotalCompletedTodo: this.getValidNumber(this.todoAnalytics?.TotalCompletedTodo),
    //     TodoCompletionRateonTime: this.getValidNumber(this.todoAnalytics?.TodoCompletionRateonTime) 
    //   }
    // };
  
    // const selectedAnalytics = analyticsMap[value.id];
    // console.log(selectedAnalytics, 'analytics');
    
    // if (selectedAnalytics) {
    //   this.selectedTodoAnalytics = { ...this.selectedTodoAnalytics, ...selectedAnalytics };
    //   this.todoAnalytics = { ...this.todoAnalytics, ...selectedAnalytics };
    //   console.log(this.todoAnalytics, 'analytics all');
    // }
  }
  

  goToPersonalityTest() {
    this.gotoPersonality();
  }

  gotoPersonality() {
    if (this.loggedInUserAuth) {
      const link = environment.personality;
      const targetDomain = environment.personality + 'index.html';
      
      // Create iFrame
      let iFrame = this.appendFrame(targetDomain);
      setTimeout(() => {
        let iWindow = (iFrame as HTMLIFrameElement).contentWindow;
        if (iWindow) {
          try {
            let msg = { key: 'tenantUser', data: this.loggedInUserAuth };
            iWindow.postMessage(JSON.stringify(msg), targetDomain);
            setTimeout(() => {
              this.ngZone.run(() => {
                window.open(link, '_blank');
              });
            }, 200); // Optional
          } catch (e) {
            alert('Pls try again!');
          }
        }
      }, 1000); // Some delay
    }
  }

  appendFrame(src: any) {
    const iframe = document.createElement('iframe');
    iframe.id = 'user-iframe';
    iframe.style.display = 'none';
    (<HTMLIFrameElement>iframe).src = src;

    document.body.appendChild(iframe);
    return this.document.getElementById('user-iframe');
  }

  getPersonalityTestResult(personalityData: PersonalityTestResult) {
    if (personalityData) {
      this.personalityTestResult = personalityData;
    }
  }

  startAiCustomization() {
    this.aiOnboardingService.changeStep(this.currentStep);
  }

  getAvatarCharacter() {
    this.store$.dispatch(aiActions.fetchAvatarCharacter());
  }

  getProductivityComparission(res: any) {
    this.processChartData(res.Data.slice(0, 8));
    this.isFetchingChartData = true;
  }

  processChartData(teamMembers: any): void {
    this.chartLabels = teamMembers;
    this.chartData = teamMembers.map((member: any) => member.WeeklyPercentage);
  }

  getGlobalProductivityComparisson(res: any) {
    if (res.Data) {
      this.globalComparisson = res.Data;
      this.loggedInUserRank = this.getUserCompanyFromGlobalCompanies(this.subDomain, this.globalComparisson);
      this.globalComparisson = this.globalComparisson.slice(0, 8);
      this.isFetchingGlobalComparisson = true;
    }
  }

  getIndustryProductivityComparisson(res: any) {
    this.industryComparison = res.Data;
  }

  getOrdinalSuffixOfRank(rank: number): string {
    const j = rank % 10,
      k = rank % 100;
    if (j == 1 && k != 11) {
      return rank + 'st';
    }
    if (j == 2 && k != 12) {
      return rank + 'nd';
    }
    if (j == 3 && k != 13) {
      return rank + 'rd';
    }
    return rank + 'th';
  }

  getSpeedStaminaAnalytics(res: any) {
    this.isFetchingSpeedStamina = true;

    this.isFetchingSpeedStamina = false;
    if (res.Data) {
      const speedStamina = res.Data;
      this.mapSpeedAndStamina(this.speed, speedStamina.Speed);
      this.mapSpeedAndStamina(this.stamina, speedStamina.Stamina);
    }
  }

  mapSpeedAndStamina(speedStamina: SpeedAndStamina[], value: number) {
    for (let s of speedStamina) {
      if (value >= s.number) {
        s.active = true;
      }
    }
  }

  getValidNumber(value: any): number {
    return !isNaN(value) && value !== undefined && value !== null
      ? Math.round(value)
      : 0;
  }

  onImageError(event: any) {
    event.target.src = 'assets/icons/ai_onboarding.png'; // Fallback image
  }

  mapLeaderboardPosition(data: any[]) {
    // Create a copy of the array to avoid modifying the original array
    const sortedRanks = [...data]
      .sort((a, b) => a.Rank - b.Rank)
      .map((item, index) => ({ UserId: item.UserId, Position: index + 1 }));

    data.forEach((item) => {
      const rankObj = sortedRanks.find(
        (rankItem) => rankItem.UserId === item.UserId
      );
      if (rankObj) {
        item.Position = rankObj.Position;
      }
    });
    return data;
  }

  getUserCompanyFromGlobalCompanies(subdomain: any, globalComaprison: any[]) {
    const index = globalComaprison.findIndex(company =>
      company.CompanyName.toLowerCase() === subdomain.toLowerCase()
    );

    if (index !== -1) {
      return globalComaprison.splice(index, 1)[0];
    }
    return undefined;
  }

  toggleFilterDropdown() {
    this.isFilterDropdownOpen = !this.isFilterDropdownOpen;
  }

  selectFilterValue(data: any) {
    let fValue = data.value;
    this.filterValue = data.name;
    this.ui.updateWorkCircleSource.next(true);
    this.ui.updateWorkCircleFilterValueSource.next(fValue);
    this.isFilterDropdownOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const targetElement = event.target as HTMLElement;

    // Close dropdown if the click is outside the custom-select container
    if (
      targetElement &&
      !targetElement.closest('.custom-select')
    ) {
      this.isFilterDropdownOpen = false;
    }
  }
}
