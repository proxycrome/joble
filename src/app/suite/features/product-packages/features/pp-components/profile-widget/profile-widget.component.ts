import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-profile-widget',
  templateUrl: './profile-widget.component.html',
  styleUrls: ['./profile-widget.component.scss']
})
export class ProfileWidgetComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;

  @Output() exportImgFile = new EventEmitter();
  @Output() exportImgBase64String = new EventEmitter();
  @Input() base64String: any = 'assets/images/avatar-2.jpg';
  
  file: any = '';
  imgPathPlaceHolder = '';
  fileSizeLimit = 5;

  constructor(private toastr: ToastrService) {}

  uploadClick(file: any){
    for (let index = 0; index < file.length; index++) {
      const element = file[index];
      var pattern = /image-*/;

      const fileSize = Math.round((element.size / 1024));

      //  console.log(element.size);
      if (!element.type.match(pattern)) {
        this.toastr.error('Wrong file type', 'File Error')
        return;
      }else if(fileSize > this.fileSizeLimit * 1024){
        this.toastr.error('File size is larger than '+this.fileSizeLimit+'mb', 'File Error')
        return
      } else {
        // alert('Correct Image Fomat');
        this.file = element;
        // this.imgPathPlaceHolder = element.name;
         console.log(element);

        // Export actual file
        this.exportImgFile.emit(this.file)

        let reader = new FileReader();
        this.simpleReadFile(this.file, reader);
      }
    }
  }

  simpleReadFile(file: any, reader: any) {
    reader.onload = () => {
      this.base64String = `${reader.result}`;
      //  console.log(this.base64String)
      this.exportImgBase64String.emit(this.base64String)
    };
    reader.readAsDataURL(file);
  }
}
