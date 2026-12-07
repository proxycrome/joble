import { Component, Input, OnInit } from '@angular/core';
import { CustomQuestionAnswer } from 'src/app/suite/features/shared/models/project/meeting.model';
import { MatTreeModule, MatTreeNestedDataSource } from '@angular/material/tree';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NestedTreeControl } from '@angular/cdk/tree';

interface QuestionNode {
  text: string;
  children?: QuestionNode[];
}

@Component({
  selector: 'app-booked-meeting-faq',
  standalone: true,
  imports: [MatTreeModule, MatButtonModule, MatIconModule],
  templateUrl: './booked-meeting-faq.component.html',
  styleUrls: ['./booked-meeting-faq.component.scss'],
})
export class BookedMeetingFaqComponent implements OnInit {
  @Input() questions: CustomQuestionAnswer[] = [];
  public treeControl = new NestedTreeControl<QuestionNode>(
    (node) => node.children
  );
  public dataSource = new MatTreeNestedDataSource<QuestionNode>();

  constructor() {}

  hasChild = (_: number, node: QuestionNode) =>
    !!node.children && node.children.length > 0;

  ngOnInit(): void {
    this.dataSource.data = this.questions.map((question) => {
      return {
        text: question.Question,
        children: [{ text: question.Answer || 'No Answer' }],
      };
    });
  }
}
