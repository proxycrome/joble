import { Injectable } from '@angular/core';
import { PreloadItem } from '../models/preload/preload';

@Injectable({
  providedIn: 'root',
})
export class PreloadService {
  cache: { [x: string]: PreloadItem } = {};

  constructor() {}

  loader(item: PreloadItem) {
    return new Promise((resolve, reject) => {
      if (this.cache[item.src]) {
        return resolve(item.src);
      }
      const tag = document.createElement(item.tag);
      if (tag instanceof HTMLLinkElement) {
        tag.href = item.src;
        tag.rel = 'stylesheet';
        tag.type = 'text/css';
        tag.media = 'all';
      } else if (
        tag instanceof HTMLAudioElement ||
        tag instanceof HTMLVideoElement
      ) {
        const source = document.createElement('source');
        source.src = item.src;
        tag.append(source);
        source.onload = (event: any) => {
          item.data = event.target['result'];
          this.cache[item.src] = item;
          resolve(item.data);
        };
        source.onerror = (ev) => reject(ev);
      } else {
        tag.src = item.src;
      }
      tag.onload = (event: any) => {
        item.data = event.target['result'];
        this.cache[item.src] = item;
        resolve(item.data);
      };
      tag.onerror = (ev) => reject(ev);

      if (item.isHidden) tag.style.display = 'none';

      const parent = document.querySelector(item.target || 'body');
      if (parent) {
        item.isAppend ? parent.append(tag) : parent.prepend(tag);
      }
    });
  }
}
