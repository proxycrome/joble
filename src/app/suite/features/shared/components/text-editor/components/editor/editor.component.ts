import { HttpEventType } from '@angular/common/http';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import * as TeamMemberStore from '@store/team-member.store';
import { ContentChange, QuillEditorComponent } from 'ngx-quill';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { UtilityService } from 'src/app/suite/features/shared/services/utility.service';
import { environment } from 'src/environments/environments';
import 'unicode-emoji-picker';
import { v4 as uuid } from 'uuid';
import { HyperlinkControlComponent } from '../../../../../product-packages/features/chat/components/hyperlink-control/hyperlink-control.component';
import {
  Chat,
  ChatUser,
  FileDto,
} from '../../../../../product-packages/features/chat/model/interfaces';
import { ChatSocketService } from '../../../../../product-packages/features/chat/services/chat.socket.service';
import { FileuploadService } from '../../../../../product-packages/features/chat/services/fileupload.service';
import { isEmojiOnly } from '../../../../helpers/functions.helpers';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { Cursor } from '../../../../models/cursor';
import { TeamMemberModel } from '../../../../models/team/team-member.model';
import { ChatFormatService } from '../../../../services/chat-format.service';
import { ScheduleMessageService } from '../../../../services/schedule-message.service';
import { TextEditorService } from '../../text-editor.service';
// @ts-ignore
import Delta from 'quill-delta/lib/delta';
import Quill, { DeltaOperation } from 'quill';
import 'quill-mention';
import { Icons } from '../../../../constants/icons';
import QuillImageDropAndPaste from 'quill-image-drop-and-paste';
import {
  EmojiClickEvent,
  EmojiClickEventDetail,
} from 'emoji-picker-element/shared';
import { AiChatAgentService } from '../../../../services/ai-chat-agent.service';

Quill.register('modules/imageDropAndPaste', QuillImageDropAndPaste);

export interface Mentions {
  id: string;
  name: string;
}

export interface Mention {
  id: string;
  value: string;
  imageUrl?: string;
}

export interface CustomFile {
  file: File;
  progress: number;
  id?: string;
}

const Parchment = Quill.import('parchment');
const icons = Quill.import('ui/icons');

icons['bold'] = Icons.bold;
icons['underline'] = Icons.underline;
icons['italic'] = Icons.italic;
icons['strike'] = Icons.strikethrough;
icons['align'][''] = Icons.alignLeft;
icons['align']['center'] = Icons.alignCenter;
icons['align']['right'] = Icons.alignRight;
icons['list']['ordered'] = Icons.listOrdered;
icons['list']['bullet'] = Icons.listBullet;

function isWhitespace(character: any) {
  var whiteSpace = false;
  if (character == ' ' || character == '\t' || character == '\n') {
    whiteSpace = true;
  }
  return whiteSpace;
}

@Component({
  selector: 'app-editor-v2',
  templateUrl: './editor.component.html',
  styleUrls: ['./editor.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class EditorComponent
  implements OnInit, AfterViewInit, OnChanges, OnDestroy
{
  @Output() emitSend = new EventEmitter<{ text: string; file: any[] }>();
  @Output() emitAudio = new EventEmitter();
  @Output() emitFile = new EventEmitter();
  @Output() emitCancel = new EventEmitter();
  @Output() emitMentions: EventEmitter<string[]> = new EventEmitter();
  @Output() emitEmojiToggle: EventEmitter<boolean> = new EventEmitter();
  @Output() emitTyping: EventEmitter<boolean> = new EventEmitter();
  @Output() emitFiles = new EventEmitter<FileDto[]>();
  @Output() emitUploadInProgress = new EventEmitter<boolean>();
  @Input() selectedMessage: any;
  @Input() btnColor = '#2907B0';
  @Input() canShow: boolean = false;
  @Input() chat!: Chat;
  @Input() showJoin$ = new Observable<boolean>();
  @Output() cancel = new EventEmitter<void>();
  @Output() save = new EventEmitter<string>();
  @Output() draft = new EventEmitter<{ text: string; files: FileDto[] }>();
  // @Input() teamMembersMap = new Map<string, ChatTeamMember>();
  @Input() placeholderText = 'Write something';
  @Input() isMobile = false;
  @Input() inputControl = new FormControl('');
  @Input() resetEditor$ = new Subject<void>();
  @Input() setText$ = new Subject<string | null>();
  @Input() showMention = true;
  @Input() showEmoji = true;
  @Input() showSchedule = true;
  @Input() showUpload = true;
  @Input() showAddLink = true;
  @Input() showSender = true;
  @Input() showRecorder = true;
  @Input() showList = true;
  @Input() showCode = false; //TODO: enable code
  @Input() showAlign = true;
  @Input() showStrikeThrough = true;
  @Input() showUnderLine = true;
  @Input() showFormat = true;
  @Input() isEdit = false;
  @Input() draftFiles: FileDto[] = [];
  @Input() processFiles$ = new Subject<File[]>();
  @Input() height = '100%';
  @Input() maxHeight = '100px';
  @Input() borderRadius = 20;
  @ViewChild('container') container?: ElementRef;
  @ViewChild('textarea') textarea: ElementRef = new ElementRef('');
  @ViewChild('unicode-emoji-picker') emoji = new ElementRef('');
  @ViewChild(QuillEditorComponent, { static: true })
  editor?: QuillEditorComponent;
  showEditor = false;
  canSendMessage: boolean = false;
  teamMembers: Mention[] = [];
  mentions: string[] = [];
  matchingMembers: any[] = [];
  showEmojiModal: boolean = false;
  isRecording: boolean = false;
  selectedFiles: CustomFile[] = [];
  emojiSelectSub: any;
  fileUploadInProgress = false;
  isFocused: boolean = false;
  showPlaceholder = true;
  user!: ChatUser;
  files: FileDto[] = [];
  @Input() actionMenuTemplate: TemplateRef<any> | null = null;
  @Input() headerTemplate: TemplateRef<any> | null = null;
  selected_files: {
    file: any;
    is_upload_in_progress: boolean;
    upload_result: any;
  } = {
    file: null,
    is_upload_in_progress: false,
    upload_result: null,
  };
  file_upload_config = {
    API: this.global_utilities.getAPI('chatApi') + 'file/s3upload',
    MIME_types_accepted: `application/pdf,image/png,image/jpg,image/jpeg,video/mp4,video/ogg,audio/mp3,application/msword,
    application/vnd.openxmlformats,application/epub+zip,audio/webm,audio/wav,video/webm,image/webp,video/3gpp,audio/3gpp,text/plain,
    audio/aac,video/x-msvideo,text/css,image/gif,video/mpeg`,
    is_multiple_selection_allowed: true,
    data: null,
  };
  public resizeObserver!: ResizeObserver;
  resetEditorSubscription!: Subscription;
  cursor = new Cursor();
  input$ = new Subject<void>();
  cursorPosition = 0;
  iconAssets = environment.assetsIconsBaseUrl;
  unsubscriber = new Subject<void>();
  uploadSubs: { [x: string]: Subscription } = {};
  truncateView = false;
  public Icons = Icons;
  bindings = {
    shiftEnter: {
      key: 13,
      shiftKey: true,
      handler: (range: any, context: any) => {
        this.editor?.quillEditor.insertText(range.index, '\n');
      },
    },
    enter: {
      key: 13,
      shiftKey: null,
      handler: () => {
        this.sendMessage();
      },
    },
  };

  modules = {
    keyboard: {
      bindings: this.bindings,
    },
    mention: {
      allowedChars: /^[A-Za-z\sÅÄÖåäö]*$/,
      onSelect: (item: any, insertItem: any) => {
        const editor = this.editor!.quillEditor;
        insertItem(item);
        editor.insertText(editor.getLength() - 1, '', 'user');
      },
      source: (searchTerm: any, renderList: any) => {
        const values = this.teamMembers;

        if (searchTerm.length === 0) {
          renderList(values, searchTerm);
        } else {
          const matches: any[] = [];

          values.forEach((entry) => {
            if (
              entry.value.toLowerCase().indexOf(searchTerm.toLowerCase()) !== -1
            ) {
              matches.push(entry);
            }
          });
          renderList(matches, searchTerm);
        }
      },
      renderItem: (item: Mention, searchTerm: string) => {
        const element = document.createElement('div');
        const initial = item.value
          .split(' ')
          .slice(0, 2)
          .map((d) => d.substring(0, 1))
          .join('');
        element.innerHTML = `<span class="profile-avatar"><img data-initial="${initial}" src="${item.imageUrl}" onerror="this.parentElement.innerHTML ='<span>' + this.dataset.initial + '</span>'"></span>${item.value}`;
        element.classList.add('cql-list-item-inner');
        return element;
      },
    },
    imageDropAndPaste: {
      // add an custom image handler
      handler: (imageUrl: string, type: string, imageData: ImageData) =>
        this.imageHandler(imageUrl, type, imageData),
    },
    toolbar: [],
  };
  @Input() mode: 'chat' | 'agent' = 'chat';

  constructor(
    private dialog: MatDialog,
    private chatSocketService: ChatSocketService,
    private fileUploadService: FileuploadService,
    private global_utilities: UtilityService,
    private toastr: ToastrService,
    private ref: ChangeDetectorRef,
    private scheduleMessageService: ScheduleMessageService,
    private textEditorService: TextEditorService,
    private chatFormatService: ChatFormatService,
    private store: Store,
    private chatAgentService: AiChatAgentService
  ) {}

  ngOnInit() {
    this.user = this.chatSocketService.user;
    this.files = [...this.draftFiles];
    this.resetEditor$.pipe(takeUntil(this.unsubscriber)).subscribe(() => {
      this.resetEditor();
    });

    this.setText$.pipe(takeUntil(this.unsubscriber)).subscribe((text) => {
      const timeout = setTimeout(() => {
        if (text !== null) this.inputControl.patchValue(text);
        clearTimeout(timeout);
      }, 10);
    });

    this.store
      .select(TeamMemberStore.selectAllTeamMembers)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        this.normalizeMembers(members);
      });

    this.processFiles$.pipe(takeUntil(this.unsubscriber)).subscribe((files) => {
      this.processFiles(files);
    });

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        let width = entry.contentRect.width;
        if (entry.contentBoxSize) {
          width = entry.contentBoxSize[0].inlineSize;
        }
        this.computeView(width);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngAfterViewInit(): void {}

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  normalizeMembers(users: TeamMemberModel[]) {
    this.teamMembers = users
      .filter((user) => user.Id !== this.user?.jobProUserId)
      .map((d) => {
        return {
          id: d.Id,
          value: `${d.FirstName ?? ''} ${d.LastName ?? ''}`.trim(),
          imageUrl: d.ProfilePictureUrl,
        };
      });
    this.teamMembers.unshift({ value: 'All', id: 'all' });
  }

  get users() {
    return (this.chat ? this.chat.users ?? [] : []).filter(
      (d) => d.jobProUserId !== this.user.jobProUserId
    );
  }

  get quill() {
    return this.editor?.quillEditor;
  }

  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const textarea = this.textarea.nativeElement;
    this.cursorPosition = this.cursor.getPosition(textarea);
    const clipboardData = event.clipboardData ?? (window as any).clipboardData;
    const files: File[] = [...(clipboardData.files ?? [])];
    const customFiles: CustomFile[] = files.map((file) => ({
      file,
      progress: 0,
    }));
    customFiles.forEach((file) => this.uploadFile(file));
    this.selectedFiles = [...this.selectedFiles, ...customFiles];
    let text = (clipboardData.getData('text') ?? '').replace(
      /(\n\r|\n){1,}/g,
      '<br>'
    );
    text = `<p>${text}</p>`;
    this.cursor.insertTextAtCursor(text, true);
    this.focus(this.cursorPosition);
    this.input$.next();
  }

  startRecording() {
    if (!this.isRecording) this.isRecording = true;
  }

  uploadFile(file: CustomFile) {
    const formData = new FormData();
    formData.append('file', file.file);
    file.progress = 1;
    file.id = uuid();
    this.setUploadProgress(true);

    this.uploadSubs[file.id] = this.fileUploadService
      .uploadFile(formData, this.file_upload_config.API)
      .subscribe({
        next: (e) => {
          if (e.type === HttpEventType.UploadProgress) {
            file.progress = Math.round((100 / (e.total ?? 0)) * e.loaded);
          } else if (e.type === HttpEventType.Response) {
            this.files = [...this.files, e?.body];
            file.progress = 0;
            this.setUploadProgress(false);
            this.emitFiles.emit(this.files);
            this.ref.detectChanges();
            delete this.uploadSubs[file.id!];
            this.toDraft();
          }
        },
        error: (error) => {
          // this.selected_files.upload_result = error.message;
          // this.selected_files.is_upload_in_progress = false;
          // this.files = [];
          // this.selected_files.file = null;
          file.progress = 0;
          this.ref.detectChanges();
          delete this.uploadSubs[file.id!];
          this.setUploadProgress(Object.keys(this.uploadSubs).length > 0);
        },
      });
  }

  sendMessage() {
    if (!this.showSender || this.isEdit) return;
    const text = (this.inputControl.value ?? '').trim();

    if (!text && this.files.length === 0) return;
    if (this.fileUploadInProgress === false) {
      let mentions: string[] = this.mentions;
      const hasAll = mentions.includes('all');
      if (hasAll) {
        mentions = this.users.map((e) => e.jobProUserId);
      }
      this.emitMentions.emit(mentions);
      this.emitSend.emit({
        text: this.chatFormatService.normalizeMention(text),
        file: this.files,
      });
      this.emitTyping.emit(false);
      this.resetEditor();
    } else {
      this.toastr.info('File upload is still in progress. Please wait.');
    }
  }

  closeReplyBox() {
    this.emitCancel.emit('cancel');
  }

  focus(position = 0) {
    const textarea: HTMLElement = this.textarea.nativeElement;
    textarea.click();
    textarea.focus();
    if (position <= 0) {
      this.cursor.setPositionAtEnd(textarea);
    } else {
      this.cursor.setPosition(textarea, position);
    }
  }

  showHyperlinkControlDialog(data?: any) {
    const cursorPosition = this.editor?.quillEditor.getSelection()?.index ?? 0;
    this.dialog
      .open(HyperlinkControlComponent, { data })
      .afterClosed()
      .subscribe((e) => {
        if (e) {
          const tag = this.getLinkTag({
            name: e.data.name,
            url: e.data.url,
          });
          this.insert(tag, cursorPosition);
        }
      });
  }

  onFileSelected(event: any) {
    let selectedFiles: File[] = event.target.files ?? [];
    this.processFiles(selectedFiles);
    event.target.value = '';
  }

  processFiles(files: File[]) {
    if (this.isEdit) return;
    let selectedFiles = files;
    let updatedSelectedFiles: CustomFile[] = [];

    if (selectedFiles.length > 0) {
      Array.from(selectedFiles).forEach((file: File, index) => {
        if (updatedSelectedFiles[index] === undefined) {
          updatedSelectedFiles[index] = <CustomFile>{};
        }

        updatedSelectedFiles[index].file = file;
        updatedSelectedFiles[index].progress = 0;
        const files = [...this.selectedFiles, ...updatedSelectedFiles];
        const uniqueFiles = new Set([...files]);
        this.selectedFiles = [...uniqueFiles];
      });
      this.selectedFiles.forEach((file) => {
        const fileExists = this.files
          .map((e) => e.originalname)
          .includes(file.file.name);
        if (!fileExists) {
          debugger;
          switch (this.mode) {
            case 'chat':
              this.uploadFile(file);
              break;
            case 'agent':
              this.uploadAgentFile(file);
              break;
          }
        }
      });
    }
  }

  removeFile(index: number) {
    this.files = [...this.files];
    this.files.splice(index, 1);
    const [file] = this.selectedFiles.splice(index, 1);

    this.emitFiles.emit(this.files);
    const sub = this.uploadSubs[file.id!];
    if (sub) sub.unsubscribe();
    this.ref.detectChanges();
  }

  removeDraftFile(file: FileDto) {
    this.files = this.files.filter((e) => e.filename !== file.filename);
    this.draftFiles = this.draftFiles.filter(
      (e) => e.filename !== file.filename
    );

    this.emitFiles.emit(this.files);
    this.toDraft();
  }

  openEmojiModal() {
    this.showEmojiModal = true;
    this.emitEmojiToggle.emit(this.showEmojiModal);
  }

  closeEmojiModal() {
    this.showEmojiModal = false;
    this.emitEmojiToggle.emit(this.showEmojiModal);
  }

  get isEmojiOnly() {
    const content = this.inputControl.value ?? '';
    return isEmojiOnly(content);
  }

  handleEmojiSelection(emoji: EmojiClickEventDetail) {
    this.insert(emoji.unicode ?? '');
  }

  textColor(color: string): string {
    const hexColor = color.slice(1);
    const red = parseInt(hexColor.substring(0, 2), 16);
    const green = parseInt(hexColor.substring(2, 4), 16);
    const blue = parseInt(hexColor.substring(4, 6), 16);
    const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
    return luminance > 0.3 ? '#000000' : '#FFFFFF';
  }

  onScheduleMessage() {
    this.scheduleMessageService
      .openSchedule({ chatId: this.chat.id })
      .subscribe(() => {});
  }

  setUploadProgress(inProgress = false) {
    this.fileUploadInProgress = inProgress;
    this.emitUploadInProgress.emit(inProgress);
  }

  getUserTag(member: any) {
    return this.textEditorService.getUserTag(member);
  }

  getLinkTag(data: { name: string; url: string }) {
    return this.textEditorService.getLinkTag(data);
  }

  onEditLink(ev: Event) {
    const element: any = ev.currentTarget;
    if (element) {
      const group = this.textEditorService.getMetaData(element)['link'];
      let data = group ? group.pop() : '';

      if (data) {
        this.showHyperlinkControlDialog(data);
      }
    }
  }

  resetEditor() {
    this.canSendMessage = false;
    this.mentions = [];
    this.showEmojiModal = false;
    this.isRecording = false;
    this.selectedFiles = [];
    this.fileUploadInProgress = false;
    this.isFocused = false;
    this.files = [];
    this.showEmojiModal = false;
    this.selectedFiles = [];
    this.isRecording = false;
    this.cursorPosition = 0;
    this.draftFiles = [];
    this.closeReplyBox();
    this.editor!.quillEditor.deleteText(
      0,
      this.editor!.quillEditor.getText().length
    );
    this.inputControl.patchValue('');
  }

  onCancel() {
    this.cancel.emit();
  }

  onSave() {
    const content = this.inputControl.value ?? '';
    if (!content) return;
    this.save.emit(content);
  }

  toDraft() {
    // const textarea: HTMLElement = this.textarea.nativeElement;
    const text = this.inputControl.value ?? '';
    const content = this.chatFormatService.normalizeMention(text);
    this.draft.emit({ text: content, files: this.files });
  }

  getName(member: TeamMemberModel) {
    return `${member.FirstName ?? ''} ${member.LastName ?? ''}`.trim();
  }

  onEditorCreated() {
    this.showEditor = true;
    this.ref.detectChanges();
    const editor = this.editor?.quillEditor!;
    let typingTimeout: any;

    editor.root.addEventListener('input', (evt) => {
      if (typingTimeout) clearTimeout(typingTimeout);

      this.emitTyping.emit(true);
      this.toDraft();
      typingTimeout = setTimeout(() => {
        this.emitTyping.emit(false);
        typingTimeout = null;
      }, 1000);
    });

    editor.root.addEventListener('blur', (evt) => {
      if (typingTimeout) clearTimeout(typingTimeout);
      this.emitTyping.emit(false);
    });

    editor.root.style.height = this.height;
    editor.root.style.maxHeight = this.maxHeight;
    this.linkMatcher();
    this.linkMatcherTyping();
    this.imageMatcher();
    this.resizeObserver.observe(this.editor?.editorElem!);
  }

  onRecorded(file?: CustomFile) {
    if (!file) return;
    this.isRecording = false;
    this.selectedFiles.push(file);
    this.uploadFile(file);
  }

  onCancelRecord() {
    this.isRecording = false;
  }

  insert(data: string, position = -1) {
    if (!this.editor) return;
    const editor = this.editor!;
    const cursorPosition =
      position >= 0 ? position : editor.quillEditor.getSelection()?.index ?? 0;
    const clipboardDelta = this.editor.quillEditor.clipboard.convert(data);
    const delta = new Delta().retain(cursorPosition).concat(clipboardDelta);
    this.editor.quillEditor.updateContents(delta, 'user');
  }

  onContentChange(change: ContentChange) {
    const ops: DeltaOperation[] = change.content.ops ?? [];
    this.mentions = ops
      .filter(
        (op: any) => typeof op.insert === 'object' && 'mention' in op.insert
      )
      .map((op: any) => op.insert.mention.id);
  }

  linkMatcher() {
    const quill = this.editor?.quillEditor!;
    quill.clipboard.addMatcher(Node.TEXT_NODE, function (node, delta) {
      var regex = /https?:\/\/[^\s]+/g;
      if (typeof node.data !== 'string') return delta;
      var matches = node.data.match(regex);

      if (matches && matches.length > 0) {
        var ops = [];
        var str = node.data;
        matches.forEach(function (match: any) {
          var split = str.split(match);
          var beforeLink = split.shift();
          ops.push({ insert: beforeLink });
          ops.push({ insert: match, attributes: { link: match } });
          str = split.join(match);
        });
        ops.push({ insert: str });
        delta.ops = ops;
      }

      return delta;
    });
  }

  linkMatcherTyping() {
    const quill = this.editor?.quillEditor!;
    quill.on('text-change', function (delta, oldDelta, source) {
      var regex = /https?:\/\/[^\s]+$/;
      if (
        delta.ops?.length === 2 &&
        delta.ops[0].retain &&
        isWhitespace(delta.ops[1].insert)
      ) {
        var endRetain = delta.ops[0].retain;
        var text = quill.getText().substr(0, endRetain);
        var match = text.match(regex);

        if (match !== null) {
          var url = match[0];

          var ops: any[] = [];
          if (endRetain > url.length) {
            ops.push({ retain: endRetain - url.length });
          }

          ops = ops.concat([
            { delete: url.length },
            { insert: url, attributes: { link: url } },
          ]);

          quill.updateContents({
            ops: ops,
          } as any);
        }
      }
    });
  }

  computeView(width: number) {
    if (width >= 600) {
      this.truncateView = false;
    } else {
      this.truncateView = true;
    }
  }

  align(pos = '') {
    this.quill?.formatLine(0, 1, 'align', pos);
  }

  list(style = 'ordered') {
    this.quill?.formatLine(1, 1, 'list', style);
  }

  imageMatcher() {
    if (!this.quill) return;
    this.quill.clipboard.addMatcher('img', (node: any) => {
      const base64 = node.getAttribute('src');
      console.log(base64);
      const delta = new Delta();
      return delta;
    });
  }

  async imageHandler(imageDataUrl: string, type: string, imageData: ImageData) {
    const reader = new FileReader();
    reader.onload = () => {};

    const response = await fetch(imageDataUrl);
    const blob = await response.blob();
    const file = new File(
      [blob],
      `${Date.now()}-${Math.round(Math.random() * 1e5)}`,
      { type: blob.type }
    );
    this.processFiles([file]);
  }

  uploadAgentFile(file: CustomFile) {
    const formData = new FormData();
    formData.append('file', file.file);
    file.progress = 1;
    file.id = uuid();
    this.setUploadProgress(true);

    this.uploadSubs[file.id] = this.chatAgentService
      .uploadDocument([file.file], ['Joble', 'Productivity', 'Tool'])
      .subscribe({
        next: (event) => {
          console.log(event);
          if (event.type === HttpEventType.UploadProgress) {
            file.progress = Math.round(
              (100 / (event.total ?? 0)) * event.loaded
            );
          } else if (event.type === HttpEventType.Response) {
            const uploaded = event.body?.uploaded_documents.at(0);
            if (uploaded) {
              this.files = [
                ...this.files,
                {
                  filename: uploaded.filename!,
                  originalname: uploaded.original_filename,
                  size: uploaded.size,
                  type: '',
                  url: '',
                  id: uploaded.id,
                },
              ];
            }
            file.progress = 0;
            this.setUploadProgress(false);
            this.emitFiles.emit(this.files);
            this.ref.detectChanges();
            delete this.uploadSubs[file.id!];
          }
        },
        error: () => {
          file.progress = 0;
          this.ref.detectChanges();
          delete this.uploadSubs[file.id!];
          this.setUploadProgress(Object.keys(this.uploadSubs).length > 0);
        },
      });
  }
}
