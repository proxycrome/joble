import { Injectable, Renderer2 } from '@angular/core';
import { environment } from 'src/environments/environments';
import { v4 as uuid } from 'uuid';
import { QOUTE_SEP, QOUTE_SEP_TEXT, SEP, SEP_TEXT } from '../../models/editor';

@Injectable({
  providedIn: 'root',
})
export class TextEditorService {
  constructor() {}

  private normalizeMention(member: any) {
    const firstName = (member.FirstName ?? '').toLowerCase().trim();
    const lastName = (member.LastName ?? '').toLowerCase().trim();

    return `@${this.titleCase(firstName)} ${
      this.titleCase(lastName) ?? ''
    }`.trim();
  }

  private getID() {
    return `meta-${uuid()}`;
  }

  titleCase(value: string) {
    if (!value) return value;
    let transform = '';
    for (let word of value.split(' ')) {
      word = word.trim();

      if (word) {
        transform +=
          ' ' + word[0].toUpperCase() + word.substring(1).toLowerCase();
      }
    }
    return transform.trim();
  }

  parsedMetaDeta(element: HTMLElement) {
    const data = element.dataset['appMeta'] ?? '';
    const pattern = new RegExp(`${QOUTE_SEP_TEXT}`, 'g');
    return JSON.parse(data.replace(pattern, QOUTE_SEP));
  }

  getMetaData(root: Element) {
    const result: { [x: string]: any[] } = {};
    const elements = Array.from(root.querySelectorAll('[data-app-meta]') ?? []);
    if (elements.length === 0) elements.push(root);

    for (const element of elements) {
      try {
        const meta = this.parsedMetaDeta(element as HTMLElement);
        result[meta.type] = result[meta.type] ?? [];
        result[meta.type].push(meta.data);
      } catch (error) {
        environment.production ? '' : console.log(error);
      }
    }
    return result;
  }

  getMention(text: string) {
    return (text.match(/@.+/g) ?? []).shift();
  }

  getLinkTag(data: { [x: string]: any }) {
    // const id = this.getID();
    // const meta = this.toJson({ type: 'link', data: { ...data, _id: id } });
    // return `<input id="${id}" type="button" class="tag link" data-app-meta="${meta}" value="${data['name']}"/>`;
    return `<a href="${data['url']}">${data['name']}</a>`;
  }

  getUserTag(member: any) {
    const mention = this.normalizeMention(member);
    const id = this.getID();
    // const meta = this.toJson({
    //   type: 'mention',
    //   data: { _id: id, id: member.Id, name: mention.replace('@', '').trim() },
    // });
    const name = mention.replace('@', '').trim();
    // return `<input id="${id}" type="button" class="tag user" data-app-meta="${meta}" value="${mention}"/>`;
    return `<span class="mention" data-index="1" data-denotation-char="@" data-id="${id}" data-value="${name}">&#xFEFF;<span contenteditable="false">${mention}</span>&#xFEFF;</span>`;
  }

  toJson(data: any) {
    const pattern = new RegExp(`${QOUTE_SEP}`, 'g');
    return JSON.stringify(data, null, 0).replace(pattern, QOUTE_SEP_TEXT);
  }

  nomalizeSeparator({
    text,
    source,
    target,
  }: {
    text: string;
    source: string;
    target: string;
  }) {
    const pattern = new RegExp(`${source}`, 'g');
    text = text ?? '';
    return text.replace(pattern, target);
  }

  normalizeTags(root: HTMLElement) {
    const mentions = Array.from(root.querySelectorAll('input.tag.user'));
    const links = Array.from(root.querySelectorAll('input.tag.link'));
    let content = root.innerHTML;

    for (const mention of mentions) {
      const meta = this.parsedMetaDeta(mention as HTMLElement);
      const data = meta.data ?? {};
      const tag = mention.outerHTML;

      const id = this.nomalizeSeparator({
        text: data.id ?? data.name,
        source: SEP,
        target: SEP_TEXT,
      });

      const name = this.nomalizeSeparator({
        text: data.name,
        source: SEP,
        target: SEP_TEXT,
      });

      content = content.replace(tag, `[MENTION:${id}]`);
    }

    for (const link of links) {
      const meta = this.parsedMetaDeta(link as HTMLElement);
      const data = meta.data ?? {};
      const tag = link.outerHTML;

      const url = this.nomalizeSeparator({
        text: data.url,
        source: SEP,
        target: SEP_TEXT,
      });
      const name = this.nomalizeSeparator({
        text: data.name,
        source: SEP,
        target: SEP_TEXT,
      });
      content = content.replace(tag, `[URL:${name}:${url}]`);
    }
    return content;
  }

  convertToHyperlink(text: string) {
    var urlRegex = /(https?:\/\/[^"<\s]+)(?![^<>]*>|[^"]*?<\/a)/g;
    var newText = text.replace(urlRegex, function (url) {
      return `<a href="${url}" target="_blank" data-link="chat">${url}</a>`;
    });

    return newText;
  }
}
