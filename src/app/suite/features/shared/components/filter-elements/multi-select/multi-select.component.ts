import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-multi-select',
  templateUrl: './multi-select.component.html',
  styleUrls: ['./multi-select.component.scss']
})
export class MultiSelectComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  @Input() name = 'Default';
  @Input() fontSize = '15px';
  @Input() options: any[] = [];
  @Input() isAll: boolean = false;

  @Output() exportSelectedIds = new EventEmitter();

  showOptions = false;
  selectAll = false;
  @Input() selectedOptions: any[] = ['-1'];
  optionStateIndex = null;

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['selectedOptions']?.currentValue){
      this.selectedOptions = changes['selectedOptions'].currentValue
      if(changes['selectedOptions']?.currentValue.length == changes['options']?.currentValue.length){
        this.selectAll = true
      } else this.selectAll = false
    }
  }

  exportSelection(selection: any, index: any) {
    this.optionStateIndex = index;
    
    this.selectedOptions.includes(selection.id) ? 
    this.selectedOptions = this.selectedOptions.filter(x => x != selection.id) :
    this.selectedOptions.push(selection.id);

    this.exportSelectedIds.emit(this.selectedOptions);

    
  }

  togglesSelectAll() {
    this.selectAll = !this.selectAll;
    this.selectedOptions = [];

    if (this.selectAll) {
      this.options.forEach(opt => this.selectedOptions.push(opt.id))
    } else this.selectedOptions.push('-1')

    this.exportSelectedIds.emit(this.selectedOptions);
  }

  trackByMethod(index:number, el:any): number {
    return el.id;
  }
}
