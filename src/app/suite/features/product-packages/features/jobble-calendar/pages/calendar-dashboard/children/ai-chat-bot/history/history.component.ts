import { Component, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import * as aiActions from '@store/ai-avatar.store';
import { environment } from 'src/environments/environments';
import { IMeeting } from 'src/app/suite/features/shared/models/project/meeting.model';

@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.scss']
})
export class HistoryComponent {
  historyList = [
    {
      title: "Sync with JobPays Frontend developer",
      start_date: '2022-05-01',
      end_date: '2022-05-02',
      description: 'Synced with the JobPays Frontend developer to discuss the project requirements and potential solutions.',
      status: 'Completed',
      tags: ['Project Management', 'Frontend Development'],
      members: [
        {
            "name": {
                "title": "Miss",
                "first": "Ylva",
                "last": "Joa"
            },
            "picture": {
                "large": "https://randomuser.me/api/portraits/women/92.jpg",
            }
        },
        {
            "name": {
                "title": "Miss",
                "first": "Draginja",
                "last": "Hadžić"
            },
            "picture": {
                "large": "https://randomuser.me/api/portraits/women/95.jpg",
            }
        },
        {
            "name": {
                "title": "Mrs",
                "first": "بیتا",
                "last": "نكو نظر"
            },
            "picture": {
                "large": "https://randomuser.me/api/portraits/women/27.jpg",
            }
        },
        {
            "name": {
                "title": "Mr",
                "first": "Luka",
                "last": "Vidal"
            },
            "picture": {
                "large": "https://randomuser.me/api/portraits/men/12.jpg",
            }
        },
        {
            "name": {
                "title": "Miss",
                "first": "Freya",
                "last": "Lee"
            },
            "picture": {
                "large": "https://randomuser.me/api/portraits/women/47.jpg",
            }
        }
      ],
      type: 'Meeting'
    },
    {
      title: "Email sent to marketing team",
      date: '2022-05-01',
      description: 'Synced with the JobPays Frontend developer to discuss the project requirements and potential solutions.',
      status: 'Completed',
      tags: ['Project Management', 'Frontend Development'],
      members: [
        {
            "name": {
                "title": "Miss",
                "first": "Ylva",
                "last": "Joa"
            },
            "picture": {
                "large": "https://randomuser.me/api/portraits/women/92.jpg",
            }
        }
      ],
      type: 'Email'
    },
    {
      title: "Complete project proposal",
      date: '2022-05-01',
      description: 'Synced with the JobPays Frontend developer to discuss the project requirements and potential solutions.',
      status: 'Completed',
      tags: ['Project Management', 'Frontend Development'],
      members: [
        {
            "name": {
                "title": "Miss",
                "first": "Ylva",
                "last": "Joa"
            },
            "picture": {
                "large": "https://randomuser.me/api/portraits/women/92.jpg",
            }
        },
        {
            "name": {
                "title": "Miss",
                "first": "Draginja",
                "last": "Hadžić"
            },
            "picture": {
                "large": "https://randomuser.me/api/portraits/women/95.jpg",
            }
        },
        {
            "name": {
                "title": "Mrs",
                "first": "بیتا",
                "last": "نكو نظر"
            },
            "picture": {
                "large": "https://randomuser.me/api/portraits/women/27.jpg",
            }
        },
      ],
      type: 'To-do'
    },
    {
      title: "Chat feature implementation",
      date: '2022-05-01',
      description: 'Synced with the JobPays Frontend developer to discuss the project requirements and potential solutions.',
      status: 'Completed',
      tags: ['Project Management', 'Frontend Development'],
      members: [
        {
            "name": {
                "title": "Mr",
                "first": "Luka",
                "last": "Vidal"
            },
            "picture": {
                "large": "https://randomuser.me/api/portraits/men/12.jpg",
            }
        },
      ],
      type: 'To-do'
    },
  ]

  @Input() meetings!: IMeeting[];

  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  
  showHistory = true;
  selectedEvent: any = null;
  avatarCharacter!: AvatarCharacterModel | null;
  private unsubscribe: Subject<void> = new Subject();
  constructor(
    private store$: Store,
  ) { 
    this.store$.select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe)).subscribe((avatar: any) => {
        this.avatarCharacter = avatar
      }
    )

    // this.selectedEvent = {
    //   "Id": "b716c690-0b1f-434c-a1a5-08dd45c1b60c",
    //   "Name": "Revamping our existing e-commerce platform to enhance user experience and increase sales",
    //   "StartDate": "2025-02-07T08:43:00",
    //   "EndTime": "2025-02-07T09:43:00",
    //   "MeetingId": "bgp-dhe-ukk",
    //   "EndDate": "2025-02-07T09:43:00",
    //   "Location": "Online",
    //   "MeetLength": 60,
    //   "MeetingDuration": "60 mins",
    //   "MakeSchdulePrivate": true,
    //   "NotifyMe": "Email",
    //   "ScheduleType": "Meeting",
    //   "Frequency": "Weekly",
    //   "HasCustomFrequency": false,
    //   "MeetingLink": "https://meet.pactocoin.com/bgp-dhe-ukk?d=localhost",
    //   "NotifyMembersIn": 30,
    //   "IsCancelled": false,
    //   "HasThisMeetingHappened": false,
    //   "CreatedBy": "e52f4138-d730-4913-98a1-aac58c6d9d20",
    //   "RescheduleCount": 0,
    //   "CreatedAt": "2025-02-05T08:47:24.1629838",
    //   "UpdatedAt": "2025-02-05T08:47:24.1629855",
    //   "CustomFrequency": null,
    //   "MeetingResponse": {
    //       "Accepted": 0,
    //       "Rejected": 0,
    //       "Pending": 6
    //   },
    //   "Members": [
    //       {
    //           "Id": "261ab610-c763-4ea5-b75e-3c19eb21bf85",
    //           "FirstName": "Michael",
    //           "LastName": "Adeyeri",
    //           "Email": "mike@zarttech.com",
    //           "CompanyEmail": null,
    //           "PersonalEmail": null,
    //           "Username": null,
    //           "IpAddress": null,
    //           "IsIpLock": false,
    //           "RoleName": null,
    //           "RegionName": null,
    //           "Address": null,
    //           "Bio": null,
    //           "PhoneNumber": "+2348141211092",
    //           "ProfilePictureUrl": null,
    //           "Country": null,
    //           "State": null,
    //           "ZipCode": null,
    //           "TimeZone": null,
    //           "IsVerified": false,
    //           "TenantId": null,
    //           "Subdomain": null,
    //           "Designation": null,
    //           "ReferralCode": null
    //       },
    //       {
    //           "Id": "e6436982-acb3-47c9-871c-72de3a7a1f20",
    //           "FirstName": "Jubril",
    //           "LastName": "Otunbade",
    //           "Email": "jubril@zarttech.com",
    //           "CompanyEmail": null,
    //           "PersonalEmail": null,
    //           "Username": null,
    //           "IpAddress": null,
    //           "IsIpLock": false,
    //           "RoleName": null,
    //           "RegionName": null,
    //           "Address": null,
    //           "Bio": null,
    //           "PhoneNumber": "+2348098135821",
    //           "ProfilePictureUrl": null,
    //           "Country": null,
    //           "State": null,
    //           "ZipCode": null,
    //           "TimeZone": null,
    //           "IsVerified": false,
    //           "TenantId": null,
    //           "Subdomain": null,
    //           "Designation": null,
    //           "ReferralCode": null
    //       },
    //       {
    //           "Id": "61ed085b-5261-4f34-b499-87ae59906765",
    //           "FirstName": "Adekunle",
    //           "LastName": "Jegede",
    //           "Email": "adekunle@zarttech.com",
    //           "CompanyEmail": null,
    //           "PersonalEmail": null,
    //           "Username": null,
    //           "IpAddress": null,
    //           "IsIpLock": false,
    //           "RoleName": null,
    //           "RegionName": null,
    //           "Address": null,
    //           "Bio": null,
    //           "PhoneNumber": "+2348029927609",
    //           "ProfilePictureUrl": "https://storage.googleapis.com/jobpro-assets/B9548EE10550C04A870B08B0A9C99E98FB75-WhatsApp_Image_2024-05-23_at_20.23.43.jpeg?X-Goog-Algorithm=GOOG4-RSA-SHA256&X-Goog-Credential=jobpro-buckets%40vocal-framework-390413.iam.gserviceaccount.com%2F20250207%2Fauto%2Fstorage%2Fgoog4_request&X-Goog-Date=20250207T083611Z&X-Goog-Expires=604799&X-Goog-SignedHeaders=host&X-Goog-Signature=0f561266813acbfed86eda2552e13b34f07dce473735197f44b5ee3f39b07bb452b921ddbd7414526d1d32f9a979d0d5ed04043352f5fb4b8c4f9c18e6bad0fc184bf744f7f5054b98feab0caf12fa56cf9d98e1ff5ee48f9a0a519472f9b18ccf1c6d52b11474925a6ad0ba4fa67f9ce81df52d9b52b638420340d2254f314a75df5b9080df9dfc67e3f10cc830ce4f2cadced70813f0b46c1aaf39084710b9f57de3b98148a44e85ad3395288a93df31c4443a7075a538a7a3389bf94718e66b5aaf33b99157789a26428eb0b711347a02be664880504ee9b6b7983918930072be05308f77eb15e238f0f5797a8b13cc21cc2e0959de534b3d76ecd57c1d95",
    //           "Country": null,
    //           "State": null,
    //           "ZipCode": null,
    //           "TimeZone": null,
    //           "IsVerified": false,
    //           "TenantId": null,
    //           "Subdomain": null,
    //           "Designation": null,
    //           "ReferralCode": null
    //       },
    //       {
    //           "Id": "20fbfd21-301d-47ca-8c49-8fcf14cebfc2",
    //           "FirstName": "Wilfred",
    //           "LastName": "Oghenechohwo",
    //           "Email": "obruche@zarttech.com",
    //           "CompanyEmail": null,
    //           "PersonalEmail": null,
    //           "Username": null,
    //           "IpAddress": null,
    //           "IsIpLock": false,
    //           "RoleName": null,
    //           "RegionName": null,
    //           "Address": null,
    //           "Bio": null,
    //           "PhoneNumber": "+2348112272488",
    //           "ProfilePictureUrl": null,
    //           "Country": null,
    //           "State": null,
    //           "ZipCode": null,
    //           "TimeZone": null,
    //           "IsVerified": false,
    //           "TenantId": null,
    //           "Subdomain": null,
    //           "Designation": null,
    //           "ReferralCode": null
    //       },
    //       {
    //           "Id": "9df0b69d-3e57-445a-afa8-32126ce55b48",
    //           "FirstName": "Tomi",
    //           "LastName": "Ojebuoboh",
    //           "Email": "localhost@mailinator.com",
    //           "CompanyEmail": null,
    //           "PersonalEmail": null,
    //           "Username": null,
    //           "IpAddress": null,
    //           "IsIpLock": false,
    //           "RoleName": null,
    //           "RegionName": null,
    //           "Address": null,
    //           "Bio": null,
    //           "PhoneNumber": "+2348139004921",
    //           "ProfilePictureUrl": "https://storage.googleapis.com/jobpro-assets/54B3215208E4D04FF70B9F50EB3D13ABFA9B-pp.jpg?X-Goog-Algorithm=GOOG4-RSA-SHA256&X-Goog-Credential=jobpro-buckets%40vocal-framework-390413.iam.gserviceaccount.com%2F20250207%2Fauto%2Fstorage%2Fgoog4_request&X-Goog-Date=20250207T083611Z&X-Goog-Expires=604799&X-Goog-SignedHeaders=host&X-Goog-Signature=0e6c5fed8fdbd471b9b596c41e56e9edbf2bbc424dae2751202bf1b120b4d5c1b61ebf42f4e02bea753e8cca5c8ab27e779077348397ad3d62b5cacb76689e953f189cd616c33e2fee45ac8b285c69b3a08ed1637c1dda149ab958e2cccc8718c6d6ade2238ba1042ebd11e21328c9e9c991aa3e9c950d0f8b76133bd0913dd0584502847c5390047ecd2122d6471cc7119f5d1fd9a8a415ecdf076edae1f58cd37bcd6f7567d7449341f98996d065321081139fb43b96678803552d794e1c457978de1e3121d2336430ccb4775712a59f87cbe7bc294c245082864c083d8f40e1fe4b5c4e363e15328d5592c7952bc3d15ebeb909b909fa93a3c798ec8da44a",
    //           "Country": null,
    //           "State": null,
    //           "ZipCode": null,
    //           "TimeZone": null,
    //           "IsVerified": false,
    //           "TenantId": null,
    //           "Subdomain": null,
    //           "Designation": null,
    //           "ReferralCode": null
    //       },
    //       {
    //           "Id": "965c1d8a-ad9f-45e0-a899-1df3907698e5",
    //           "FirstName": "Oluwakayode",
    //           "LastName": "Asaolu",
    //           "Email": "h.kayode@zarttech.com",
    //           "CompanyEmail": null,
    //           "PersonalEmail": null,
    //           "Username": null,
    //           "IpAddress": null,
    //           "IsIpLock": false,
    //           "RoleName": null,
    //           "RegionName": null,
    //           "Address": null,
    //           "Bio": null,
    //           "PhoneNumber": "+2348100444919",
    //           "ProfilePictureUrl": "https://storage.googleapis.com/jobpro-assets/74926DD80F57D04335098B806C844A1F9B46-kk_test.png?X-Goog-Algorithm=GOOG4-RSA-SHA256&X-Goog-Credential=jobpro-buckets%40vocal-framework-390413.iam.gserviceaccount.com%2F20250207%2Fauto%2Fstorage%2Fgoog4_request&X-Goog-Date=20250207T083611Z&X-Goog-Expires=604799&X-Goog-SignedHeaders=host&X-Goog-Signature=1671722add312d78a8c65b4a16f10e525758d006751ca6fbb4c77608181afdfd848ccb858a14595cb8f668dcc1ace042a2eeab9f3d3fa5b33d2a56af8ca635613dbf44fb754fa5ed5ca426a1bed17d3316c12911fc2c3189476bcc431e98fff7af8ca4e22d863d56479cb2ddd070c6c678a562706fe1ace92fad23e7bd572a0af6a0847035e0414aae70b578fcc435236290dc235cc7be701431fc43ed796510f1df8fee0ee191d8e71e1de261969eaa7c1e4f74921cd2f5232a80b5cea2b2de6a37940f063234764fe43ba43fb861a8327f68f0b45b63aefb96c9e61356e4a709381b039d9c1a509fbf83913a9601c0cb5fb57b4eb48aac922dc0e2e658277b",
    //           "Country": null,
    //           "State": null,
    //           "ZipCode": null,
    //           "TimeZone": null,
    //           "IsVerified": false,
    //           "TenantId": null,
    //           "Subdomain": null,
    //           "Designation": null,
    //           "ReferralCode": null
    //       }
    //   ],
    //   "SubsequentMeetingDates": [],
    //   "Attachment": "",
    //   "MeetingOwner": {
    //       "Id": "e52f4138-d730-4913-98a1-aac58c6d9d20",
    //       "FirstName": "Mobarak",
    //       "LastName": "Inuwa",
    //       "Email": "i.mobarak@zarttech.com",
    //       "CompanyEmail": null,
    //       "PersonalEmail": null,
    //       "Username": null,
    //       "IpAddress": null,
    //       "IsIpLock": false,
    //       "RoleName": null,
    //       "RegionName": null,
    //       "Address": null,
    //       "Bio": null,
    //       "PhoneNumber": null,
    //       "ProfilePictureUrl": "https://storage.googleapis.com/jobpro-assets/00E5DDA008FE704E5E09077008C975A6756D-_DSC3977.jpeg?X-Goog-Algorithm=GOOG4-RSA-SHA256&X-Goog-Credential=jobpro-buckets%40vocal-framework-390413.iam.gserviceaccount.com%2F20250207%2Fauto%2Fstorage%2Fgoog4_request&X-Goog-Date=20250207T083611Z&X-Goog-Expires=604799&X-Goog-SignedHeaders=host&X-Goog-Signature=39c6cf6efedcf6933aae6561183d0c1d11235096826149e2662b33167f8fc143a8458c6f75843995a027e7a8d086b411d31806e9e7ceea1634a07410ce87569b2509556fed64c4e1ef2ec6e38ea72b2a5c0c2279af26d39c221957928415f8cf75f328726102286e2e594a450b0e801b7f94a86b4ac4e253d4eb792d27be7a63ddeb9a06cbfbf84cfc80af5a74896f4cec8fdf7561266fe002f81732ea578b680fedaeadf2320f397ae53ee122bf9ea039dafa3e8c13fd7ad17afcc9d23ada4a20d0d16b9ff4b0ed3ccc5d24319f58fa0873c6df6a50938e4301b48213acaddee85d345738b3355586e50d02ba06fcaa3c95856c762e65d002b395972d17d248",
    //       "Country": null,
    //       "State": null,
    //       "ZipCode": null,
    //       "TimeZone": null,
    //       "IsVerified": false,
    //       "TenantId": null,
    //       "Subdomain": null,
    //       "Designation": null,
    //       "ReferralCode": null
    //   },
    //   "ExternalMembers": [],
    //   "MeetingOwnerType": "TeamMember",
    //   "MeetingRecordingLink": null,
    //   "CreatedByAI": false,
    //   "MeetLink": "http://localhost:42332/suite/pkg/join-meeting/bgp-dhe-ukk"
    // };
  }

  onImageError(event: any) {
    event.target.src = 'assets/icons/ai_onboarding.png'; // Fallback image
  }
}
