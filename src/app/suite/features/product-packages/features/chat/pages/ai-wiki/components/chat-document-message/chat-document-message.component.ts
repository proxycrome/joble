import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import * as moment from 'moment';
import { ColorUtil } from 'src/app/utils/color.util';
import { environment } from 'src/environments/environments';
import { ChatFormatService } from 'src/app/suite/features/shared/services/chat-format.service';
import {
  WikiBatchFile,
  WikiFile,
  WikiFileDepartmentAccess,
} from 'src/app/suite/features/shared/models/wiki';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { Subject, takeUntil } from 'rxjs';
import { selectWikiFilesByBatchId } from '@store/wiki-file';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { updateWikiBatchFileAccess } from '@store/wiki-batch-file';

@Component({
  selector: 'app-chat-document-message',
  templateUrl: './chat-document-message.component.html',
  styleUrls: ['./chat-document-message.component.scss'],
})
export class ChatDocumentMessageComponent implements OnInit, OnChanges {
  @Input() batch!: WikiBatchFile;
  colors: string[] = [];
  iconAssets = environment.assetsIconsBaseUrl;
  messageStyle: { [x: string]: boolean } = {};
  messageContentStyle: { [x: string]: boolean } = {};
  user?: UserModel | null;
  files: WikiFile[] = [];
  access: WikiFileDepartmentAccess[] = [];
  unsubscriber = new Subject<void>();

  constructor(
    private chatFormatService: ChatFormatService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.messageContentStyle['stacked'] = this.files.length > 1;

    this.store
      .select(selectCurrentUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.user = user;
        this.messageStyle['current'] = this.isCurrentUser;
      });

    this.store
      .select(selectWikiFilesByBatchId(this.batch.BatchId))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((files) => {
        this.files = files.slice(0, 3);
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.access = [...this.batch.DepartmentAccess];
    this.colors = getRandomColor(this.access.length);
  }

  get senderProfile() {
    return { username: this.batch.UploadedBy, profilePictureUrl: '' };
  }

  get date() {
    return moment(this.batch.CreatedAt)
      .format('ddd, Do MMM')
      .replace(/\s/g, '&nbsp;');
  }

  get time() {
    return moment(this.batch.CreatedAt)
      .format('hh:mm A')
      .replace(/\s/g, '&nbsp;');
  }

  get text() {
    return this.batch.TextContent;
  }

  // get access() {
  //   return this.batch.DepartmentAccess ?? [];
  // }

  get isCurrentUser() {
    return this.batch.UploadedById === this.user?.Id;
  }

  // get isRead() {
  //   return this.batch.readStatus === 1;
  // }

  getLuminance(color: string) {
    return ColorUtil.getMatchColor(color);
  }

  trackAccessBy(index: number, department: WikiFileDepartmentAccess) {
    return department.DepartmentId;
  }

  trackFileBy(index: number, { Id }: WikiFile) {
    return Id;
  }

  removeAccess(department: WikiFileDepartmentAccess) {
    const index = this.access.findIndex(
      (d) => d.DepartmentId === department.DepartmentId
    );
    if (index !== -1) {
      this.access.splice(index, 1);
    }
    this.store.dispatch(
      updateWikiBatchFileAccess({
        request: {
          BatchId: this.batch.BatchId,
          WikiDepartmentAccess: [
            { DepartmentId: department.DepartmentId, IsActive: false },
          ],
        },
      })
    );
  }
}
