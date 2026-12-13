import type { Root, RootContent } from 'mdast';
import type { ContainerDirective } from 'mdast-util-directive';
import { toString } from 'mdast-util-to-string';
import { visit } from 'unist-util-visit';

/** Callout kinds usable as `:::kind` in Markdown; labels match src/components/callouts/*.astro. */
export const calloutLabels = { info: 'Info', tip: 'Tip', warn: 'Warn', error: 'Error' } as const;
type Kind = keyof typeof calloutLabels;
const isKind = (name: string): name is Kind => Object.hasOwn(calloutLabels, name);

/**
 * Turns `:::warn ... :::` (needs remark-directive before it) into the markup of
 * src/components/callouts/Callout.astro: <aside class="callout warn" role="note"><p class="mono tag">…</p><div class="body">…</div></aside>.
 * An optional `:::warn[Label]` replaces the default label. Uses `data.hName`/`hProperties`, see
 * https://github.com/remarkjs/remark-directive#use. The styles live in src/styles/global.css.
 */
export function remarkCallouts() {
  return (tree: Root): void => {
    // `Use JUnit:suspend` is not a directive: give inline/leaf directive syntax back as the literal text.
    visit(tree, (node, index, parent) => {
      if ((node.type !== 'textDirective' && node.type !== 'leafDirective') || !parent || index === undefined) return;
      const label = node.children.length > 0 ? `[${toString(node)}]` : '';
      const prefix = node.type === 'leafDirective' ? '::' : ':';
      parent.children.splice(index, 1, { type: 'text', value: `${prefix}${node.name}${label}` });
    });
    visit(tree, 'containerDirective', (node: ContainerDirective) => {
      if (!isKind(node.name)) return;
      const [first, ...rest] = node.children;
      const hasLabel = first?.data !== undefined && 'directiveLabel' in first.data && first.data.directiveLabel === true;
      const label = hasLabel && first ? toString(first) : calloutLabels[node.name];
      const content: RootContent[] = hasLabel ? rest : node.children;
      const tag: ContainerDirective = {
        type: 'containerDirective',
        name: 'tag',
        children: [],
        data: { hName: 'p', hProperties: { className: ['mono', 'tag'] }, hChildren: [{ type: 'text', value: label }] },
      };
      const body: ContainerDirective = {
        type: 'containerDirective',
        name: 'body',
        children: content as ContainerDirective['children'],
        data: { hName: 'div', hProperties: { className: ['body'] } },
      };
      node.children = [tag, body];
      node.data = { hName: 'aside', hProperties: { className: ['callout', node.name], role: 'note' } };
    });
  };
}
