import { distinctUntilChanged, fromEvent, map } from 'rxjs';

export enum ScrollDirection {
  None = -1,
  Up,
  Down,
  Left,
  Right,
}

export class ScrollManager {
  private _direction = ScrollDirection.None;
  private _prevScrollPos = { x: 0, y: 0 };

  public get direction() {
    return this._direction;
  }

  public onScrollWindow() {
    return this.onScroll(window);
  }

  public onScrollWindowToBottom() {
    return this.onScrollToBottom(window);
  }

  public onScrollToBottom(target: Window | HTMLElement) {
    return this.onScroll(target).pipe(
      map((value) => {
        let height = 0;
        let scrollHeight = 0;

        if (target instanceof Window) {
          height = target.innerHeight;
          scrollHeight = document.body.offsetHeight;
        } else {
          height = target.clientHeight;
          scrollHeight = target.scrollHeight;
        }

        return Math.abs(value) + height >= scrollHeight - 100;
      }),
      distinctUntilChanged()
    );
  }

  public onScrollToTop(target: Window | HTMLElement) {
    return this.onScroll(target).pipe(
      map((value) => {
        let height = 0;
        let scrollHeight = 0;

        if (target instanceof Window) {
          height = target.innerHeight;
          scrollHeight = document.body.offsetHeight;
        } else {
          height = target.clientHeight;
          scrollHeight = target.scrollHeight;
        }

        // console.log(value, height, scrollHeight);

        // const result = ((Math.abs(value) + height - 50) / scrollHeight) * 100;
        // console.log(value);
        return value <= 10;
        // return Math.abs(value) + height >= scrollHeight - 100;
      }),
      distinctUntilChanged()
    );
  }

  public onScroll(target: Window | Element) {
    return fromEvent(target, 'scroll').pipe(
      map((e: Event): number => {
        const element = e.currentTarget as any;
        const posY = Math.abs(element.scrollTop ?? element.scrollY);
        if (this._prevScrollPos.y < posY) {
          this._direction = ScrollDirection.Up;
        } else {
          this._direction = ScrollDirection.Down;
        }
        this._prevScrollPos.y = posY;
        return posY;
      }),
      distinctUntilChanged()
    );
  }
}
