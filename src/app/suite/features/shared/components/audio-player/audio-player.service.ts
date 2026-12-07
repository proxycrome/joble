import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environments';

@Injectable({
  providedIn: 'root',
})
export class AudioPlayerService {
  private player!: HTMLAudioElement;

  constructor() {}

  public play(player: HTMLAudioElement): void {
    try {
      if (this.player !== player) {
        if (this.player) this.player.pause();
        this.player = player;
      }

      if (!this.player.paused) {
        this.player.pause();
        return;
      }

      this.player.play();
    } catch (error) {
      if (!environment.production) console.log(error);
    }
  }
}
