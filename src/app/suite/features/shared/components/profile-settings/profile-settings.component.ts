import { Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { Eye } from '../../models/ai-models/eye';
import { AiOnboardingService } from '../../services/ai-onboarding.service';
import {
  AvatarCharacterModel,
  Glass,
  Hair,
  UpdateAvatarCharacterModel,
} from '../../models/ai-models/avatar-character';
import { Store } from '@ngrx/store';
import * as aiActions from '@store/ai-avatar.store';
import { Observable, Subject, takeUntil, tap } from 'rxjs';
import { updateActivityLogFailure } from '@store/activity-log.store';
import { Actions, ofType } from '@ngrx/effects';
import { IStepOption, TourService } from 'ngx-ui-tour-md-menu';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-profile-settings',
  templateUrl: './profile-settings.component.html',
  styleUrls: ['./profile-settings.component.scss'],
})
export class ProfileSettingsComponent implements OnInit {
  @Output() previousClicked = new EventEmitter<void>();

  currentCustomizationStep: number = 1;

  avatarIconBaseUrl: string = 'assets/images/ai-avatar/';

  avatarCharacter!: AvatarCharacterModel | null;
  hairStyles$!: Observable<Hair | null>;
  glasses$!: Observable<Glass | null>;
  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;
  aiName!: any;

  avatarBackgroundColor: string = 'white';
  avatarImg: string = '';

  updated$!: Observable<any>;
  hasError$: Observable<any>;
  selectedFile: any | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  isLoading!: boolean;
  avatar = {
    name: '',
    eyeColor: '',
    skinColor: '',
    backgroundColor: '',
    voice: 'masculine',
    glassId: 0,
    hairId: 0,
    facialHairId: 0,
  };

  skinColor: string[] = [
    '#EFC7B1',
    '#F3D4CF',
    '#E59C8B',
    '#D9B8AF',
    '#E9B995',
    '#F5AF95',
    '#F5AF95',
    '#E19E95',
    '#DAA488',
    '#ECC4B8',
    '#F6E4E2',
    '#EEAA83',
    '#CDA184',
    '#93614A',
    '#764630',
    '#753915',
    '#582812',
    '#4C2D18',
  ];

  avatarLists: string[] = [
    'avatar1',
    'avatar2',
    'avatar3',
    'avatar4',
    'avatar5',
    'avatar6',
    'avatar7',
    'avatar8',
    'avatar9',
    'avatar10',
    'avatar11',
    'avatar12',
    'avatar13',
    'avatar14',
  ];

  backgroundColor: string[] = [
    '#55B2FE',
    '#D285E6',
    '#7270A2',
    '#5EB383',
    '#E3556D',
    '#074622',
    '#D44333',
    '#0075D4',
    '#BC48D9',
  ];

  hairAndBeards: string[] = [
    'H1',
    'H2',
    'H3',
    // "H4",
    'H5',
  ];

  eyeColor: Eye[] = [
    {
      eyeColorImage: 'assets/images/ai-avatar/eye-colors/eye-color1.png',
      eyeColor: '#C7DAE9',
    },
    {
      eyeColorImage: 'assets/images/ai-avatar/eye-colors/eye-color2.png',
      eyeColor: '#7FA2CA',
    },
    {
      eyeColorImage: 'assets/images/ai-avatar/eye-colors/eye-color3.png',
      eyeColor: '#7A7A7A',
    },
    {
      eyeColorImage: 'assets/images/ai-avatar/eye-colors/eye-color4.png',
      eyeColor: '#648783',
    },
    {
      eyeColorImage: 'assets/images/ai-avatar/eye-colors/eye-color5.png',
      eyeColor: '#B3AF82',
    },
    {
      eyeColorImage: 'assets/images/ai-avatar/eye-colors/eye-color6.png',
      eyeColor: '#8D544B',
    },
    {
      eyeColorImage: 'assets/images/ai-avatar/eye-colors/eye-color7.png',
      eyeColor: '#8B7160',
    },
    {
      eyeColorImage: 'assets/images/ai-avatar/eye-colors/eye-color8.png',
      eyeColor: '#352B33',
    },
  ];

  eyeGlasses: string[] = [
    'assets/images/ai-avatar/glass1.png',
    'assets/images/ai-avatar/glass2.png',
    'assets/images/ai-avatar/glass3.png',
    'assets/images/ai-avatar/glass4.png',
    'assets/images/ai-avatar/glass5.png',
    'assets/images/ai-avatar/glass6.png',
  ];

  private unsubscribe: Subject<void> = new Subject();
  private readonly tourService = inject(TourService);
  private readonly tourStep: IStepOption[] = [
    {
      anchorId: 'chooseAvatar',
      content:
        'Explore customization options and tailor the look of your assistant to reflect your unique taste and personality.',
      title:
        'Make your AI assistant truly yours by giving it a personalized touch',
    },
    {
      anchorId: 'backgroudColor',
      content:
        'Add a splash of personality! Choose a background color that reflects your style and mood.',
      title: 'Set a background color for your AI assistant',
    },
  ];
  public selectedAvatarIndex?: number | null = null;

  constructor(
    private aiOnboardingService: AiOnboardingService,
    private store$: Store,
    private actions$: Actions,
    private toastr: ToastrService
  ) {
    // this.avatarCharacter$ = this.store$.select(aiActions.selectAvatar);
    // this.hairStyles$ = this.store$.select(aiActions.selectHairStyle);
    // this.glasses$ = this.store$.select(aiActions.selectGlasses);
    // this.loading$ = this.store$.select(aiActions.selectLoading);
    // this.error$ = this.store$.select(aiActions.selectError);

    this.updated$ = this.actions$.pipe(
      ofType(aiActions.updateAvatarCharacterSuccess)
    );
    this.hasError$ = this.actions$.pipe(
      ofType(aiActions.updateAvatarCharacterFailure)
    );

    this.aiName = this.aiOnboardingService.getAiName();
    this.store$
      .select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((avatar: any) => {
        this.avatarCharacter = avatar;
      });
  }

  ngOnInit() {
    // this.getAvatarCharacter();
    // this.getHairStyles();
    // this.getGlasses();
    this.tourService.initialize(this.tourStep, {
      enableBackdrop: true,
      backdropConfig: {
        zIndex: '100000',
      },
    });
    // this.tourService.start()
  }

  previous(): void {
    this.previousClicked.emit();
  }

  async getAvatar(name: string) {
    const response = await fetch(`/assets/ai-avatars/${name}.png`, {
      method: 'GET',
    });
    return response.blob();
  }

  async createAvatar() {
    // if (!this.avatarCharacter?.image_url && !this.selectedFile) {
    //   this.toastr.info('Please upload an image');
    //   return;
    // }
    const formData = new FormData();
    formData.append('name', this.aiName);
    formData.append('eye_color', this.avatar.eyeColor);
    formData.append('skin_color', this.avatar.skinColor);
    formData.append('background_color', this.avatar.backgroundColor);
    formData.append('voice', this.avatar.voice);
    formData.append('glass_id', `${this.avatar.glassId}`);
    formData.append('hair_id', `${this.avatar.hairId}`);
    formData.append('facial_hair_id', `${this.avatar.facialHairId}`);
    // const payload = JSON.stringify({
    //   name: this.aiName,
    //   eye_color: this.avatar.eyeColor,
    //   skin_color: this.avatar.skinColor,
    //   background_color: this.avatar.backgroundColor,
    //   voice: this.avatar.voice,
    //   glass_id: this.avatar.glassId,
    //   hair_id: this.avatar.hairId,
    //   facial_hair_id: this.avatar.facialHairId,
    // });
    // avatar.append('payload', payload);
    this.isLoading = true;
    if (typeof this.selectedAvatarIndex === 'number') {
      try {
        const filename = `${this.selectedAvatarIndex + 1}`;
        const aiAvatar = await this.getAvatar(filename);
        const picture = new File([aiAvatar], `${filename}`, {
          type: aiAvatar.type,
        });
        formData.append('picture', picture);
      } catch (error) {
        console.log(error);
      }
    } else {
      if (this.selectedFile) {
        formData.append('picture', this.selectedFile);
      }
    }
    this.aiOnboardingService.updateAvatarCharacter(formData).subscribe({
      next: () => {
        this.isLoading = false;
        this.toastr.success('AI updated successfully', 'Success!');
        this.getAvatarCharacter();
        this.next();
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(
          err?.error?.ResponseMessage || 'Avatar update failed',
          'Update Avatar Failed'
        );
      },
    });
  }

  next(): void {
    this.currentCustomizationStep++;
    this.aiOnboardingService.changeCustomizationStep(
      this.currentCustomizationStep
    );
  }

  toggleAvatarBackgroundColor(color: string) {
    this.avatarBackgroundColor = color;
  }

  toggleAvatar(avatar: string, index: number) {
    this.avatarImg = avatar;
    this.selectedAvatarIndex = index;
  }

  selctHair(hair: string) {
    if (this.avatarImg.includes('avatar1')) {
      this.avatarImg = '';
      this.avatarImg = 'avatar1' + hair;
    }
  }

  getAvatarCharacter() {
    this.store$.dispatch(aiActions.fetchAvatarCharacter());
  }

  getHairStyles() {
    this.store$.dispatch(aiActions.fetchHairStyle());
  }

  getGlasses() {
    this.store$.dispatch(aiActions.fetchGlasses());
  }

  startTour() {
    this.tourService.start();
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  onImageError(event: any) {
    event.target.src = 'assets/icons/ai_onboarding.png'; // Fallback image
  }
}
