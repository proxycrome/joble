import { Component, OnInit, Input } from '@angular/core';
import { PersonalityTestResult } from "src/app/suite/features/shared/models/personality-test/personality-test";

@Component({
  selector: 'personality-test',
  templateUrl: './personality-test.component.html',
  styleUrls: ['./personality-test.component.scss']
})
export class PersonalityTestComponent implements OnInit{
  @Input() title!: string;
  @Input() personalityTestResult?: PersonalityTestResult;


  constructor(

  ) {
  }

  ngOnInit() {
    
    
  }
}
