import { Component, EventEmitter, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectAllCampaigns } from '@store/campaign.store';
import { Campaign } from 'src/app/suite/features/shared/models/contact';

enum OutboundViews {
  Main,
  Form,
}

@Component({
  selector: 'app-outbound-call-manager',
  templateUrl: './outbound-call-manager.component.html',
  styleUrls: ['./outbound-call-manager.component.scss'],
})
export class OutboundCallManagerComponent {
  @Output() goBack = new EventEmitter<void>();
  public view = OutboundViews.Main;
  public OutboundViews = OutboundViews;

  constructor(private readonly store: Store) {
    // this.store.select(selectAllCampaigns).subscribe((campaigns) => {
    //   const hasOutbounds = campaigns.length > 0;
    //   this.view = hasOutbounds ? OutboundViews.Main : OutboundViews.Form;
    // });
  }

  setView(view: OutboundViews) {
    this.view = view;
  }

  onGoBack() {
    this.goBack.emit();
  }

  backToMain() {
    this.setView(OutboundViews.Main);
  }
}
