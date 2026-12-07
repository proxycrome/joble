import { Component, Input, OnInit } from '@angular/core';
import { WeeklyComparison } from '../../models/others/weekly-comparison';

@Component({
  selector: 'app-leader-board',
  templateUrl: './leader-board.component.html',
  styleUrls: ['./leader-board.component.scss']
})
export class LeaderBoardComponent implements OnInit {

  @Input() racers!: WeeklyComparison[]
  
  constructor() { }

  ngOnInit() {
  }

}
