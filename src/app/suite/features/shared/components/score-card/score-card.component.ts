import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { UiStateService } from '../../services/ui-state.service';

@Component({
  selector: 'score-card',
  templateUrl: './score-card.component.html',
  styleUrls: ['./score-card.component.scss']
})
export class ScoreCardComponent implements OnInit {
  @Input() title!: string;
  @Input() imgUrl!: string;
  @Input() rating: any;

  constructor(
  ) {

  }

  ngOnInit() {

  }

  ngOnChanges(simpleChanges: SimpleChanges){
    if(simpleChanges['rating'].currentValue){
      this.rating = simpleChanges['rating']?.currentValue
    }
  }
}
