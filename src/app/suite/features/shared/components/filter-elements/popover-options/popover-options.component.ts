import { Component, EventEmitter, Input, Output } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'popover-options',
  templateUrl: './popover-options.component.html',
  styleUrls: ['./popover-options.component.scss']
})
export class PopoverOptionsComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  @Input() name = 'Default';
  @Input() options: any[] = [];

  @Output() exportSelectedIds = new EventEmitter();

  @Input() showOptions = false;
  selectAll = false;
  selectedOptions: any[] = ['-1'];
  optionStateIndex = null;

  exportSelection(selection: any, index: any) {
     console.log(selection, index);
    this.optionStateIndex = index;
    
    this.selectedOptions.includes(selection.id) ? 
    this.selectedOptions = this.selectedOptions.filter(x => x != selection.id) :
    this.selectedOptions.push(selection.id);

    this.exportSelectedIds.emit(this.selectedOptions);

     console.log(this.selectedOptions);
    
  }

  togglesSelectAll() {
    this.selectAll = !this.selectAll;
    this.selectedOptions = [];

    if (this.selectAll) {
      this.options.forEach(opt => this.selectedOptions.push(opt.id))
    } else this.selectedOptions.push('-1')

    this.exportSelectedIds.emit(this.selectedOptions);
     console.log(this.selectedOptions);
  }

  trackByMethod(index:number, el:any): number {
    return el.id;
  }
}
