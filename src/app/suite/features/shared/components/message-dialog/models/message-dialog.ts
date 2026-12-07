import { MessageDialogTypes } from './message-dialog-enums';

export interface MessageDialogConfig {
  size?: 'sm' | 'md' | 'lg';
  disableClose?: boolean;
  title?: string;
  body?: string;
  type?: MessageDialogTypes;
  actionText?: { accept: string; decline: string };
}
