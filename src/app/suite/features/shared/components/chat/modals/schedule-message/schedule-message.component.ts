import { DIALOG_DATA } from '@angular/cdk/dialog';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  CHAT_TYPE,
  Chat,
  ChatUser,
  FileDto,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { environment } from 'src/environments/environments';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import {
  ScheduledMessageModel,
  MessageScheduleRecurringTypes,
  WeekDays,
  ScheduledMessageViews,
} from '../../../../models/chat/message-schedule';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { ScheduleMessageService } from '../../../../services/schedule-message.service';
import { MatDialogRef } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectAllChats } from '@store/chat/chat.selector';
import {
  createScheduledMessage,
  createScheduledMessageSuccess,
  createScheduledMessageFailure,
  updateScheduledMessage,
  updateScheduledMessageSuccess,
  updateScheduledMessageFailure,
  deleteScheduledMessage,
  deleteScheduledMessageFailure,
  deleteScheduledMessageSuccess,
} from '@store/schedule-message.store/schedule-message.action';

@Component({
  selector: 'app-schedule-message',
  templateUrl: './schedule-message.component.html',
  styleUrls: ['./schedule-message.component.scss'],
})
export class ScheduleMessageComponent implements OnInit, OnDestroy {
  iconBaseUrl = environment.assetsIconsBaseUrl;
  scheduleForm!: FormGroup;
  teamMembersMap = new Map<string, TeamMemberProfile>();
  MessageScheduleRecurringTypes = MessageScheduleRecurringTypes;
  options = [
    {
      key: MessageScheduleRecurringTypes.EveryDay,
      value: MessageScheduleRecurringTypes.EveryDay,
    },
    {
      key: MessageScheduleRecurringTypes.ParticularWeekDays,
      value: MessageScheduleRecurringTypes.ParticularWeekDays,
    },
  ];
  weekDays: { selected?: boolean; name: string }[] = [
    { name: WeekDays.Monday },
    { name: WeekDays.Tuesday },
    { name: WeekDays.Wednesday },
    { name: WeekDays.Thursday },
    { name: WeekDays.Friday },
    { name: WeekDays.Saturday },
    { name: WeekDays.Sunday },
  ];
  user!: ChatUser;
  files: FileDto[] = [];
  messageFiles: FileDto[] = [];
  mentions: any[] = [];
  chats: Chat[] = [];
  chatOptions: { key: string; value: string }[] = [];
  uploadInProgress = false;
  processing = false;
  unsubscriber = new Subject<void>();
  view = { main: false, info: false };
  message!: { title: string; content: string; icon: string };
  minDate = new Date();

  constructor(
    @Inject(DIALOG_DATA)
    public data: {
      chatId: string;
      scheduledMessage?: ScheduledMessageModel;
    },
    private dialogRef: MatDialogRef<ScheduleMessageComponent>,
    private fb: FormBuilder,
    private chatSocketService: ChatSocketService,
    private scheduleService: ScheduleMessageService,
    private toastr: ToastrService,
    private store: Store
  ) {}

  ngOnInit() {
    this.setView(ScheduledMessageViews.Main);
    this.createScheduleForm();
    this.chatId = this.data.chatId;

    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        if (user) this.user = user;
      });

    const scheduledMessage = this.data.scheduledMessage;
    if (scheduledMessage) {
      this.messageFiles = scheduledMessage.files;
      this.chatId = scheduledMessage.chatId;

      scheduledMessage.days.forEach((d) => {
        const weekDay = this.weekDays.find((day) => day.name === d);
        if (weekDay) weekDay.selected = true;
      });

      this.setScheduleForm({
        ...this.data.scheduledMessage,
        time: this.getScheduleMessageTime(scheduledMessage),
        dueDate: new Date(scheduledMessage.dueDate),
        recurringType:
          scheduledMessage.days.length === this.weekDays.length
            ? MessageScheduleRecurringTypes.EveryDay
            : MessageScheduleRecurringTypes.ParticularWeekDays,
      });
    }

    this.store
      .select(selectAllChats)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chats) => {
        this.chats = chats;
        this.chatOptions.push(
          ...chats
            .map((d) => {
              let name = d.name;
              if (d.chatType === CHAT_TYPE.DM) {
                name = this.getTeamMembers(d)
                  .map((d) => d.username as string)
                  .join(', ');
              }
              return { key: `${d.id}`, value: `${name}`, id: d.id };
            })
            .filter((d) => !!d.value)
        );
        this.chatOptions.sort((a, b) => {
          return a.value.localeCompare(b.value);
        });
        if (!this.chatId && chats.length > 0) {
          this.chatId = chats[0].id!;
        }
      });

    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) this.teamMembersMap = members;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  createScheduleForm() {
    this.scheduleForm = this.fb.group({
      chatId: ['', [Validators.required]],
      isRecurring: [false],
      recurringType: [this.options[0].value],
      text: ['', [Validators.required]],
      time: [new Date(), [Validators.required]],
      dueDate: [new Date(), [Validators.required]],
    });
  }

  setScheduleForm(data: any) {
    this.scheduleForm.patchValue(data);
  }

  setMentions(mentions: any[]) {
    this.mentions = mentions;
  }

  setFiles(files: any) {
    this.files = files;

    if (this.files.length > 0) {
      this.textControl.removeValidators([Validators.required]);
    } else {
      this.textControl.setValidators([Validators.required]);
    }
    this.textControl.updateValueAndValidity();
  }

  selectDay(value: any) {
    value.selected = !value.selected;
    const selectedDays = this.weekDays.filter((d) => d.selected);

    if (selectedDays.length === this.weekDays.length) {
      this.recurringType = MessageScheduleRecurringTypes.EveryDay;
    } else {
      this.recurringType = MessageScheduleRecurringTypes.ParticularWeekDays;
    }
  }

  get fc(): { [key: string]: FormControl<any> } {
    return this.scheduleForm.controls as any;
  }

  set isRecurring(isRecurring: boolean) {
    this.fc['isRecurring'].patchValue(isRecurring);
  }

  get isRecurring() {
    return this.fc['isRecurring'].value;
  }

  set recurringType(value: string) {
    this.fc['recurringType'].patchValue(value);
    if (value === MessageScheduleRecurringTypes.EveryDay) {
      this.weekDays.forEach((d) => (d.selected = true));
    }
  }

  get recurringType() {
    return this.fc['recurringType'].value;
  }

  set dueDate(date: Date) {
    const minDate = new Date(
      `${this.minDate.getFullYear()}-${
        this.minDate.getMonth() + 1
      }-${this.minDate.getDate()}`
    );
    const days = moment(date).diff(minDate, 'days');
    if (days > 0) {
      this.minDate = minDate;
    } else {
      this.minDate = new Date();
    }
    this.fc['dueDate'].patchValue(date);
  }

  get dueDate() {
    return this.fc['dueDate'].value;
  }

  set time(time: Date) {
    if (!time) {
      this.toastr.warning('Please ensure your time is not behind');
    }
    this.fc['time'].patchValue(time);
  }

  get time() {
    return this.fc['time'].value;
  }

  get textControl() {
    return this.fc['text'];
  }

  set chatId(id: string) {
    this.fc['chatId'].patchValue(id);
  }

  get chatId() {
    return this.fc['chatId'].value;
  }

  shortName(name: string) {
    return name.substring(0, 3);
  }

  get selectedWeekDays() {
    if (!this.isRecurring) return [];

    if (
      this.isRecurring &&
      this.recurringType === MessageScheduleRecurringTypes.EveryDay
    ) {
      this.weekDays.forEach((d) => (d.selected = true));
    }

    return this.weekDays.filter((d) => !!d.selected).map((d) => d.name);
  }

  get isEdit() {
    return !!this.data.scheduledMessage;
  }

  getScheduleMessageTime(schedule: ScheduledMessageModel) {
    const now = new Date();
    const time = schedule.time; //.replace('Z', '');
    return moment(
      `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()} ${time}`
    ).toDate();
  }

  save() {
    if (this.processing) return;
    if (this.uploadInProgress) {
      this.toastr.warning('Please wait...', 'Uploading', { timeOut: 2000 });
      return;
    }

    this.scheduleForm.markAllAsTouched();
    const dueDate = moment(this.dueDate)
      .hours(this.time.getHours())
      .minutes(this.time.getMinutes())
      .seconds(0);
    if (moment(dueDate).isBefore(moment())) {
      this.toastr.warning('Time can not be in the past', 'Time Error', {
        timeOut: 2000,
      });
      return;
    }

    if (this.scheduleForm.invalid) {
      console.log(this.scheduleForm.errors);
      console.log(this.scheduleForm.value);
      return;
    }

    this.processing = true;
    const formData = this.scheduleForm.value;
    const payload: ScheduledMessageModel = {
      chatId: formData.chatId,
      days: this.selectedWeekDays,
      dueDate: `${moment(formData.dueDate)
        .utc(false)
        .format('YYYY-MM-DDTHH:mm:ss')}Z`,
      files: this.files,
      isRecurring: this.isRecurring,
      jobProUserId: this.user.jobProUserId!,
      userId: this.user.id!,
      text: formData.text,
      time: `${moment(formData.time).utc(false).format('HH:mm:ss')}Z`,
    };

    if (this.data.scheduledMessage) {
      this.updateSchedule(payload);
    } else {
      this.createSchedule(payload);
    }
  }

  createSchedule(payload: ScheduledMessageModel) {
    this.store.dispatch(createScheduledMessage({ schedule: payload }));
    this.scheduleService.createSchedule(payload).subscribe({
      next: (response) => {
        this.processing = false;
        this.store.dispatch(
          createScheduledMessageSuccess({ schedule: response })
        );
        this.setView(ScheduledMessageViews.Info);

        const time = moment(this.time).format('hh:mm A');
        this.message = {
          title: 'Message Scheduled!',
          content: `Your Message has been scheduled for ${time}. You can edit schedule time
          and date`,
          icon: 'assets/images/smart-phone-message-receiver.png',
        };
      },
      error: ({ error }) => {
        this.processing = false;
        this.toastr.error(typeof error === 'string' ? error : error.message);
        this.store.dispatch(createScheduledMessageFailure({ err: error }));
      },
    });
  }

  updateSchedule(payload: ScheduledMessageModel) {
    const id = `${this.data.scheduledMessage?.id}`;
    payload = { ...payload, id };
    this.store.dispatch(updateScheduledMessage({ schedule: payload }));
    this.scheduleService.updateSchedule(id, payload).subscribe({
      next: (response: any) => {
        this.processing = false;

        const chat = this.chats.find((d) => d.id === this.chatId);
        this.store.dispatch(
          updateScheduledMessageSuccess({
            update: {
              id,
              changes: {
                ...response,
                chat: { ...chat, loadedMessages: [] },
                chatId: this.chatId,
              },
            },
          })
        );

        const time = moment(this.time).format('hh:mm A');
        this.message = {
          title: 'Message Rescheduled!',
          content: `Your Message has been rescheduled for ${time}.
          You can edit schedule time and date`,
          icon: 'assets/images/smart-phone-message-receiver.png',
        };
        this.setView(ScheduledMessageViews.Info);
      },
      error: ({ error }) => {
        this.processing = false;
        this.toastr.error(typeof error === 'string' ? error : error.message);
        this.store.dispatch(updateScheduledMessageFailure({ err: error }));
      },
    });
  }

  deleteScheduledMessage() {
    const id = `${this.data.scheduledMessage?.id}`;
    this.store.dispatch(deleteScheduledMessage({ id }));
    this.scheduleService.deleteSchedule(id).subscribe({
      next: () => {
        this.processing = false;
        this.dialogRef.close();
        this.store.dispatch(deleteScheduledMessageSuccess({ id }));
      },
      error: (error) => {
        this.processing = false;
        this.toastr.error(typeof error === 'string' ? error : error.message);
        this.store.dispatch(deleteScheduledMessageFailure({ err: error }));
      },
    });
  }

  setView(mode: ScheduledMessageViews) {
    this.view.info = mode === ScheduledMessageViews.Info;
    this.view.main = mode === ScheduledMessageViews.Main;
  }

  getTeamMembers(chat: Chat) {
    return this.chatSocketService.getTeamMembersInChat(chat.id, chat.users)
      .members;
  }
}
