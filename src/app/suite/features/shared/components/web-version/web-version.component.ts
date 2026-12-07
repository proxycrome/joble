import {
  Component,
  OnInit,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environments';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-web-version',
  standalone: true,
  imports: [CommonModule, MatTooltipModule],
  templateUrl: './web-version.component.html',
  styleUrls: ['./web-version.component.scss'],
})
export class WebVersionComponent implements OnInit {
  @ViewChild('versionTemplate', { static: true })
  versionTemplate!: TemplateRef<any>;
  public version = environment.version;
  public swVersion = '';
  public latestAppVersionHash = '';
  constructor(private readonly viewContainerRef: ViewContainerRef) {}

  ngOnInit(): void {
    this.viewContainerRef.createEmbeddedView(this.versionTemplate);
    this.viewContainerRef.element.nativeElement.remove();

    fetch('/ngsw/state').then(async (response) => {
      if (response.status === 200) {
        const debugInfo = await response.text();
        const swVersion = /Driver version: (.+)/.exec(debugInfo);
        if (swVersion) {
          this.swVersion = swVersion[1];
        }
        const latestAppVersionHash = /Latest manifest hash: (.+)/.exec(
          debugInfo
        );
        if (latestAppVersionHash) {
          this.latestAppVersionHash = `Hash: ${latestAppVersionHash[1]}`;
        }
      }
    });
  }
}
