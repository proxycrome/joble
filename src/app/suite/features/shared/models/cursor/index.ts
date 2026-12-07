export class Cursor {
  constructor() {}

  private createRange(
    node: Node,
    chars: { count: number },
    range: Range | null = null
  ): Range {
    if (!range) {
      range = document.createRange();
      range.selectNode(node);
      range.setStart(node, 0);
    }

    if (chars.count === 0) {
      range.setEnd(node, chars.count);
    } else if (node && chars.count > 0) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.textContent!.length < chars.count) {
          chars.count -= node.textContent!.length;
        } else {
          range.setEnd(node, chars.count);
          chars.count = 0;
        }
      } else {
        for (var lp = 0; lp < node.childNodes.length; lp++) {
          range = this.createRange(node.childNodes[lp], chars, range);

          if (chars.count === 0) {
            break;
          }
        }
      }
    }
    return range;
  }

  private nodeWalk(node: Node, cb: (node: Node) => boolean) {
    var result = cb(node);
    for (
      node = node.firstChild!;
      result !== false && node;
      node = node.nextSibling!
    )
      result = this.nodeWalk(node, cb);
    return result;
  }

  setPosition(targetInput: Element, chars: number) {
    if (chars >= 0) {
      let selection = window.getSelection();

      let range = this.createRange(targetInput, {
        count: chars,
      });

      if (range && selection) {
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  }

  getPosition(element: Element) {
    let pos = this.getSelectionPosition(element);
    if (pos) {
      return pos[1];
    }
    return 0;
  }

  getSelectionPosition(element: Element) {
    var selection = window.getSelection();
    var cum_length = [0, 0];

    if (selection) {
      if (selection.anchorNode == element) {
        cum_length = [
          selection.anchorOffset,
          (selection as any)['extentOffset'],
        ];
      } else {
        var nodes_to_find: Node[] = [
          selection.anchorNode,
          (selection as any)['extentNode'],
        ];
        if (
          !element.contains(selection.anchorNode) ||
          !element.contains((selection as any)['extentNode'])
        ) {
          return undefined;
        } else {
          var found = [0, 0];
          var i;
          this.nodeWalk(element, function (node: any) {
            for (i = 0; i < 2; i++) {
              if (node == nodes_to_find[i]) {
                found[i] = 1;
                if (found[i == 0 ? 1 : 0]) return false; // all done
              }
            }

            if (node.textContent && !node.firstChild) {
              for (i = 0; i < 2; i++) {
                if (!found[i]) cum_length[i] += node.textContent.length;
              }
            }
            return true;
          });
          cum_length[0] += selection.anchorOffset;
          cum_length[1] += (selection as any)['extentOffset'] ?? 0;
        }
      }
    }

    if (cum_length[0] <= cum_length[1]) return cum_length;
    return [cum_length[1], cum_length[0]];
  }

  setPositionAtEnd(element: Element, offset = 0) {
    let selection: Selection;
    let range: Range;
    if (Selection && Range) {
      range = new Range();
      range.selectNodeContents(element);
      range.collapse(true);
      range.setStart(element, element.childNodes.length);

      selection = window.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(range);
    } else if ((document.body as any)['createTextRange']) {
      range = (document.body as any)['createTextRange']();
      (range as any)['moveToElementText'](element);
      range.collapse(true);
      (range as any)['select']();
    }
  }

  insertTextAtCursor(text: string, isHTML = false) {
    let selection: any = window.getSelection();
    let range: any = selection.getRangeAt(0);
    range.deleteContents();
    const element = document.createElement('div');
    element.innerHTML = text;
    let node = isHTML ? element.firstChild : document.createTextNode(text);
    range.insertNode(node);

    for (let position = 0; position != text.length; position++) {
      selection.modify('move', 'right', 'character');
    }
  }
}
