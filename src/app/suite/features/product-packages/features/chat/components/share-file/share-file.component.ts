import {
  Component,
  ElementRef,
  Inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UtilityService } from 'src/app/suite/features/shared/services/utility.service';
import { UserService } from '../../services/UserService';
// import { ChannelService } from '../../../job-chat/services/channel.service';
// import { FileuploadService } from '../../../job-chat/services/fileupload.service';

@Component({
  selector: 'app-share-file',
  templateUrl: './share-file.component.html',
  styleUrls: ['./share-file.component.scss'],
})
export class ShareFileComponent implements OnInit {
  uploadedFiles: any[] = [];
  user!: any;
  @ViewChild('text') editor!: ElementRef;
  emitCancel: any;
  text: string | undefined;
  emitSend: any;
  constructor(
    private global_utilities: UtilityService,
    // private fileUploadService: FileuploadService,
    private dialogRef: MatDialogRef<ShareFileComponent>,
    private userService: UserService,
    @Inject(MAT_DIALOG_DATA) public data: any // private channelService: ChannelService
  ) {
    this.userService.userSubject.subscribe((user) => (this.user = user));
  }
  ngOnInit(): void {
    console.log('data: ', this.data);

    console.log('text to send: ', this.editor?.nativeElement);

    setTimeout(() => {
      console.log('content: ', document.getElementById('text')?.textContent);
    }, 2000);
  }
  file_upload_config = {
    API: this.global_utilities.getAPI('chatApi') + 'file/s3upload',
    MIME_types_accepted: `application/pdf,image/png,image/jpg,image/jpeg,video/mp4,video/ogg,audio/mp3,application/msword,
    application/vnd.openxmlformats,application/epub+zip,audio/webm,video/webm,image/webp,video/3gpp,audio/3gpp,text/plain,
    audio/aac,video/x-msvideo,text/css,image/gif,video/mpeg`,
    is_multiple_selection_allowed: true,
    data: null,
  };
  close() {
    this.dialogRef.close();
  }
  ngOnDestroy(): void {
    // this.global_utilities.unsubscribeAll([
    //   this.file_selection_sub,
    //   this.file_upload_sub
    // ]);
  }
  getUploaded(uploaded: any) {
    console.log('added: ', uploaded);

    this.uploadedFiles.push(uploaded);
  }
  send(text: any) {
    console.log('text in share: ', text, this.editor?.nativeElement);

    let message;
    if (this.data.is_private) {
      message = {
        text: text,
        is_private: this.data?.is_private,
        has_file: this.uploadedFiles?.length ? true : false,
        files: this.uploadedFiles,
        receiverId: this.data?.receiverId,
        parentId: null,
      };
    } else {
      message = {
        text: text,
        room: { id: this.data?.channel?._id, ...this.data?.channel },
        is_private: this.data?.is_private,
        has_file: this.uploadedFiles?.length ? true : false,
        files: this.uploadedFiles,
        receiverId: this.data?.receiverId,
        parentId: null,
      };
    }
    console.log('message to send: ', message);

    // this.channelService.sendMessage(message);
    this.dialogRef.close(this.uploadedFiles);
  }
  removeFile(del: any) {
    // console.log('all files in share 0: ', this.uploadedFiles, 'file: ', del[0].file.name);
    this.uploadedFiles = this.uploadedFiles.filter(
      (file) => file.originalname != del[0].file.name
    );
    // console.log('all files in share: ', this.uploadedFiles);
  }
  cancel() {
    this.emitCancel.emit('cancel');
  }
  bold() {
    document.execCommand('bold');
  }
  underline() {
    document.execCommand('underline');
  }
  italize() {
    document.execCommand('italic');
  }
  alignLeft() {
    // const selection = document.getSelection();
    // console.log('selection', selection);

    // if (!selection) {
    //   document.execCommand('align-left')
    // } else {
    const content = document.getElementById('text');
    content!.style!.textAlign = 'left';
    // }
  }
  alignCenter() {
    const content = document.getElementById('text');
    content!.style!.textAlign = 'center';
  }
  alignRight() {
    const content = document.getElementById('text');
    content!.style!.textAlign = 'right';
  }
  justify() {
    const content = document.getElementById('text');
    content!.style!.textAlign = 'justify';
  }
  sendMessage() {
    const message = document.getElementById('text');
    this.text = message?.innerHTML;
    // this.emitSend.emit(this.text);
    console.log(
      'text content: ',
      this.text,
      'editor: ',
      this.editor.nativeElement.innerHTML
    );

    message!.innerHTML = ``;
  }
  orderItems() {
    const selection = document.getSelection();
    // selection.
  }
}
