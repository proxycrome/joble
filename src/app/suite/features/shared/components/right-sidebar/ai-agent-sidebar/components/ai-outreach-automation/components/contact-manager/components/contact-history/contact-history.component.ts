import { Component, EventEmitter, Input, Output, Signal } from '@angular/core';
import { Contact } from 'src/app/suite/features/shared/models/contact';

enum HistoryTabs {
  Call,
  Sms,
}

enum HistoryViews {
  Main,
  Chat,
}

@Component({
  selector: 'app-contact-history',
  templateUrl: './contact-history.component.html',
  styleUrls: ['./contact-history.component.scss'],
})
export class ContactHistoryComponent {
  @Input() contact!: Contact;
  @Output() goBack = new EventEmitter<void>();

  public activeTab = HistoryTabs.Call;
  public tabs = [
    { title: 'Calls', tab: HistoryTabs.Call },
    { title: 'SMS', tab: HistoryTabs.Sms },
  ];
  public HistoryTabs = HistoryTabs;
  public selectedContact?: Contact;
  public view = HistoryViews.Main;
  public HistoryViews = HistoryViews;

  onGoBack() {
    this.goBack.emit();
  }

  setTab(tab: HistoryTabs) {
    this.activeTab = tab;
  }

  setView(view: HistoryViews) {
    this.view = view;
  }

  onSelectSms(sms: any) {
    this.selectedContact = sms;
    this.setView(HistoryViews.Chat);
  }

  backToMain() {
    this.setView(HistoryViews.Main);
  }
}
