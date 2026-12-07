export interface PreloadItem {
  tag: 'audio' | 'iframe' | 'img' | 'link' | 'script' | 'video';
  src: string;
  isAppend: boolean;
  target?: string;
  isHidden?: boolean;
  data?: any;
}
