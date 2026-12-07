import { Injectable } from '@angular/core';
import {
  ChatMessage,
  DraftChatMessage,
} from '../../product-packages/features/chat/model/interfaces';
import { TextEditorService } from '../components/text-editor/text-editor.service';
import { MetaTypes, SEP, SEP_TEXT } from '../models/editor';
import { Store } from '@ngrx/store';
import { selectTeamMemberEntities } from '@store/team-member.store';
import { Dictionary } from '@ngrx/entity';
import { TeamMemberModel } from '../models/team/team-member.model';

@Injectable({
  providedIn: 'root',
})
export class ChatFormatService {
  private defaultMentions = ['@all', '@everyone', '@team'];
  private teamMembers: Dictionary<TeamMemberModel> = {};
  private newLine = '<br>' as const;

  constructor(
    private textEditorService: TextEditorService,
    private store: Store
  ) {
    this.store.select(selectTeamMemberEntities).subscribe((entities) => {
      this.teamMembers = entities;
    });
  }

  getMessageText(
    { text, chatId }: { text?: string; chatId?: string },
    color = '#005da9'
  ) {
    if (!text) return '';

    const pattern = /\[.+?\]/g;
    const metaList = Array.from(text.match(pattern) ?? []);

    for (const meta of metaList) {
      const data = meta.substring(1, meta.length - 1);
      let [type, key, value] = data.split(':').map((d) =>
        this.textEditorService.nomalizeSeparator({
          text: d,
          source: SEP_TEXT,
          target: SEP,
        })
      );

      type = type ?? '';
      key = key ?? '';
      value = value ?? '';
      switch (type) {
        case MetaTypes.Mention:
          let tag = '';
          if (key.toLowerCase() === 'all') {
            tag = this.getUserGenericTag(`@${key}`, color);
          } else {
            const user = this.teamMembers[key];
            // tag = user ? this.getUserTag(key, chatId ?? '', color) : '';
            tag = this.getUserTag(key, chatId ?? '', color);
          }
          text = text.replace(meta, tag);
          break;
        case MetaTypes.Url:
          text = text.replace(meta, this.getLinkTag(key, value));
          break;
      }
    }

    return text;
  }

  formatEditMessageText(message?: ChatMessage | DraftChatMessage) {
    if (!message) return '';
    let text = message.text ?? '';
    const pattern = /\[.+?\]/g;
    const metaList = Array.from(text.match(pattern) ?? []);

    for (const meta of metaList) {
      const data = meta.substring(1, meta.length - 1);
      let [type, key, value] = data.split(':').map((d) =>
        this.textEditorService.nomalizeSeparator({
          text: d,
          source: SEP_TEXT,
          target: SEP,
        })
      );

      type = type ?? '';
      key = key ?? '';
      value = value ?? '';

      switch (type) {
        case MetaTypes.Mention:
          let tag = '';
          if (key.toLowerCase() === 'all') {
            tag = this.textEditorService.getUserTag({ FirstName: 'All' });
          } else {
            const user = this.teamMembers[key];
            tag = user
              ? this.textEditorService.getUserTag({
                  FirstName: user.FirstName,
                  LastName: user.LastName,
                  Id: key,
                })
              : meta;
          }
          text = text.replace(meta, tag);
          break;
        case MetaTypes.Url:
          text = text.replace(
            meta,
            this.textEditorService.getLinkTag({ name: key, url: value })
          );
          break;
      }
    }
    return text;
  }

  getMessagePlainText({ text }: { text?: string }, color = '#005da9') {
    if (!text) return '';
    const pattern = /\[.+?\]/g;
    const metaList = Array.from(text.match(pattern) ?? []);

    for (const meta of metaList) {
      const data = meta.substring(1, meta.length - 1);
      let [type, key, value] = data.split(':').map((d) =>
        this.textEditorService.nomalizeSeparator({
          text: d,
          source: SEP_TEXT,
          target: SEP,
        })
      );

      type = type ?? '';
      key = key ?? '';
      value = value ?? '';

      switch (type) {
        case MetaTypes.Mention:
          let tag = '';
          if (key.toLowerCase() === 'all') {
            tag = `@All`;
          } else {
            const user = this.teamMembers[key];
            tag = user ? `@${user.FirstName} ${user.LastName}` : meta;
          }
          text = text.replace(meta, tag);
          break;
        case MetaTypes.Url:
          text = text.replace(meta, value);
          break;
      }
    }
    const element = document.createElement('div');
    element.innerHTML = text;
    return element.textContent ?? '';
  }

  getMemberProfile(jobProUserId: string) {
    return { ...this.teamMembers[jobProUserId], id: jobProUserId };
  }

  getMemberUsername(jobProUserId: string) {
    const profile = this.getMemberProfile(jobProUserId);
    if (!profile) return '';
    return `${profile.FirstName ?? ''} ${profile.LastName ?? ''}`.trim();
  }

  getUserTag(userId: string, chatId: string, color: string) {
    return `<app-user-tag user-id="${userId}" chat-id="${chatId}" color="${color}"></app-user-tag>`;
  }

  getLinkTag(name: string, url: string) {
    return `<app-url title="${name}" link="${url}" ></app-url>`;
  }

  getUserGenericTag(text: string, color: string) {
    return `<span class="user-tag" style="color: ${color}">${text}</span>`;
  }

  addUserTag({
    text,
    tag,
    userId,
    chatId,
    color,
  }: {
    text: string;
    tag: string;
    userId: string;
    chatId: string;
    color: string;
  }) {
    const pattern = RegExp(`${tag}`, 'gi');

    const html = `<app-user-tag user-id="${userId}" chat-id="${chatId}" color="${color}"></app-user-tag>`;
    return text.replace(pattern, html);
  }

  addGeneralTag(text: string, tag: string, color = '#005da9') {
    const pattern = RegExp(`${tag}`, 'gi');
    const html = `<span class="user-tag" style="color: ${color}">${tag}</span>`;
    return text.replace(pattern, html);
  }

  linkify(html: string) {
    let regx =
      /(?!<a[^>]*>[^<])(((([A-Za-z]{3,9}:(?:\/\/)?)(?:[-;:&=\+\$,\w]+@)?[A-Za-z0-9.-]+|(?:www.|[-;:&=\+\$,\w]+@)[A-Za-z0-9.-]+)((?:\/[\+~%\/.\w-_]*)?\??(?:[-\+=&;%@.\w_]*)#?(?:[\w]*))?))(?![^<]*<\/a>)/gi;
    html = html.replace(regx, (match) => {
      return this.getLinkTag(match, match);
    });
    return html;
  }

  markDownText(rawText: string) {
    const boldTextPattern = /\d*?\.?\s?\*\*.+?\*\*/g;
    const newLinePattern = /\\?\\n|\\?\\r\\?\\n|\r?\n/g;
    let markedDown = (rawText ?? '').trim();

    const boldTexts = markedDown.match(boldTextPattern) ?? [];
    for (const text of boldTexts) {
      markedDown = markedDown.replace(text, this.bold(text));
    }

    const newLines = markedDown.match(newLinePattern) ?? [];
    for (const line of newLines) {
      markedDown = markedDown.replace(line, this.newLine);
    }
    return markedDown;
  }

  private bold(text: string) {
    return `<b>${text.replace(/\*\*/g, '')}</b>`;
  }

  public normalizeMention(text: string) {
    let transformedHTML = document.createElement('div');
    transformedHTML.innerHTML = text;
    const mentions = transformedHTML.querySelectorAll('span.mention');
    // Extract the profileIds from each mention
    mentions.forEach((mention) => {
      mention.outerHTML = `[MENTION:${(mention as HTMLElement).dataset['id']}]`;
    });
    return transformedHTML.innerHTML;
  }

  public normalizeLinks(text: string) {
    let transformedHTML = document.createElement('div');
    transformedHTML.innerHTML = text;
    const links = transformedHTML.querySelectorAll('a');
    // Extract the url and titles
    links.forEach((link) => {
      const element = link as HTMLAnchorElement;
      const url = element.href;
      const title = element.innerHTML;
      link.outerHTML = `[URL:${title}:${url}]`;
    });
    return transformedHTML.innerHTML;
  }
}
