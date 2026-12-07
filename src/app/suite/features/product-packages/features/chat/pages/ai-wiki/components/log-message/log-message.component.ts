import { Component, Input, OnInit, signal, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectWikiFilesByBatchId } from '@store/wiki-file';
import {
  WikiBatchFile,
  WikiFile,
} from 'src/app/suite/features/shared/models/wiki';

@Component({
  selector: 'app-log-message',
  templateUrl: './log-message.component.html',
  styleUrls: ['./log-message.component.scss'],
})
export class LogMessageComponent implements OnInit {
  @Input({ required: true }) batch!: WikiBatchFile;
  files: Signal<WikiFile[]> = signal([]);

  constructor(private readonly store: Store) {}

  ngOnInit(): void {
    this.files = this.store.selectSignal(
      selectWikiFilesByBatchId(this.batch.BatchId)
    );
  }
}
