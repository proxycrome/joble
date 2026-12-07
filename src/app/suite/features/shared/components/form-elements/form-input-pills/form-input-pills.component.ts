import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FieldConfig } from '../../../models/form/field-config';

@Component({
  selector: 'form-input-pills',
  templateUrl: './form-input-pills.component.html',
  styleUrls: ['./form-input-pills.component.scss']
})
export class FormInputPillsComponent implements OnInit {
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() showAddBtn: Boolean = true;

  @Output() fieldValue = new EventEmitter();
  @Output() saveTagToApi = new EventEmitter();

  selectedTags: any = [];
  showOptions = false;
  copyOptions: any = [] ;

  cachedSearchTerm = '';

  ngOnInit() {
    this.resetOptions();
  }

  exportValue() {
    let tags = this.selectedTags.map((tag: any) => {
       console.log(tag)
     return tag.name
    });
     console.log(tags);
    
    this.fieldValue.emit(tags);
     console.log(this.selectedTags)
  }
  
  toggleSelect() {
    this.showOptions = !this.showOptions;
    this.resetOptions()
  }

  addTag(tag: any) {
     console.log(tag)
     console.log(this.selectedTags)
     console.log(this.selectedTags.find((t: any) => t.name === tag.name))
    if (!this.selectedTags.find((t: any) => t.name === tag.name)) {
      
      this.selectedTags.push(tag);
      this.toggleSelect();
      this.exportValue()
    }

    else this.removeTag(tag);
  }

  removeTag(tag: any) {
    this.selectedTags = this.selectedTags.filter((t:any) => t.name != tag.name);
    this.toggleSelect();
    this.exportValue()
  }

  searchTags($searchTerm: string) {
    this.resetOptions();
    this.cachedSearchTerm = $searchTerm;

    if (Array.isArray(this.copyOptions) && $searchTerm) {
      this.copyOptions = this.copyOptions.filter((o:any) => o.value.toLowerCase().includes($searchTerm.toLowerCase()))
    }
  } 

  resetOptions() {
    this.copyOptions = this.config.options?.map(option => ({ name: option.name, value: option.value.toLowerCase() }));
  }

  closeOnly() {
    this.showOptions = false;
  }

  saveThisTag() {
     console.log(this.cachedSearchTerm);
    
    // this.addTag(this.cachedSearchTerm);
    if (this.cachedSearchTerm) {
      this.closeOnly();
      this.saveTagToApi.emit(this.cachedSearchTerm);
    }
  }

  isSelectedAlready(option: any) {
    if (this.selectedTags.some((opt: any) => opt.name.toLowerCase() === option.name.toLowerCase() )) {
      return true;
    }
    return false;
  }

  isInList(term: any) {
    if (term) {
      if (this.copyOptions.some((opt: any) => opt.value.toLowerCase() === term.toLowerCase() )) {
        return true;
      }
    }
    return false;
  }
}
