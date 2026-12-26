import { cn } from '../lib/utils';

const FENCE = /^\s{0,3}(`{3,}|~{3,})\s*([^\s]*)?.*$/;
const HEADING = /^\s{0,3}(#{1,6})\s+(.+?)(?:\s+#+)?\s*$/;
const LIST = /^\s*([-*+•]|\d+[.)])\s+(.+)$/;
const QUOTE = /^\s{0,3}>\s?(.*)$/;
const RULE = /^\s{0,3}(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/;
const TABLE_DIVIDER = /^:?-{3,}:?$/;

function tableCells(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '')
    .split('|').map((cell) => cell.trim());
}

function tableHeader(lines, index) {
  const header = lines[index];
  const divider = lines[index + 1];
  if (!header?.includes('|') || !divider?.includes('|')) return null;
  const columns = tableCells(header);
  const separators = tableCells(divider);
  if (
    columns.length < 2 ||
    columns.length !== separators.length ||
    !separators.every((cell) => TABLE_DIVIDER.test(cell))
  ) return null;

  return {
    columns,
    alignments: separators.map((cell) =>
      cell.startsWith(':') && cell.endsWith(':') ? 'center' :
      cell.endsWith(':') ? 'right' : 'left'
    ),
  };
}

function isBlockStart(lines, index) {
  const line = lines[index] || '';
  return !line.trim() || FENCE.test(line) || HEADING.test(line) ||
    LIST.test(line) || QUOTE.test(line) || RULE.test(line) ||
    Boolean(tableHeader(lines, index));
}

/** Parse a deliberately small Markdown subset without injecting any HTML. */
function parseBlocks(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }

    const fence = line.match(FENCE);
    if (fence) {
      const marker = fence[1];
      const language = fence[2] || '';
      const closing = new RegExp(
        '^\\s{0,3}' + marker[0] + '{' + marker.length + ',}\\s*$'
      );
      const code = [];
      i++;
      while (i < lines.length && !closing.test(lines[i])) {
        code.push(lines[i++]);
      }
      if (i < lines.length) i++;
      blocks.push({ type: 'code', language, text: code.join('\n') });
      continue;
    }

    const heading = line.match(HEADING);
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] });
      i++;
      continue;
    }

    if (RULE.test(line)) {
      blocks.push({ type: 'rule' });
      i++;
      continue;
    }

    const table = tableHeader(lines, i);
    if (table) {
      const rows = [];
      i += 2;
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        const row = tableCells(lines[i]);
        if (row.length !== table.columns.length) break;
        rows.push(row);
        i++;
      }
      blocks.push({ type: 'table', ...table, rows });
      continue;
    }

    const match = line.match(LIST);
    if (match) {
      const ordered = /^\d/.test(match[1]);
      const start = ordered ? parseInt(match[1], 10) : 1;
      const items = [];
      while (i < lines.length) {
        const item = lines[i].match(LIST);
        if (!item || /^\d/.test(item[1]) !== ordered || RULE.test(lines[i])) break;
        items.push(item[2]);
        i++;
      }

      blocks.push({ type: 'list', ordered, start, items });
      continue;
    }

    if (QUOTE.test(line)) {
      const quote = [];
      while (i < lines.length) {
        const match = lines[i].match(QUOTE);
        if (!match) break;
        quote.push(match[1]);
        i++;
      }
      blocks.push({ type: 'quote', text: quote.join('\n') });
      continue;
    }

    const paragraph = [line];
    i++;
    while (i < lines.length && !isBlockStart(lines, i)) {
      paragraph.push(lines[i++]);
    }
    blocks.push({ type: 'paragraph', text: paragraph.join('\n') });
  }
  return blocks;
}

/** Only ordinary HTTP(S), mailto and safe relative links are clickable. */
function safeHref(raw) {
  const href = raw.trim();
  if (!href || /[\u0000-\u001f\u007f]/.test(href)) return null;
  // Backslashes can be parsed as slashes by browsers; reject them.
  if (href.includes('\\')) return null;
  if (/^(https?:\/\/|mailto:)/i.test(href)) {
    try {
      const parsed = new URL(href);
      if (['http:', 'https:', 'mailto:'].includes(parsed.protocol)) return href;
    } catch { return null; }
  }
  if (href.startsWith('//')) return null;
  if (/^(\/|\.\.?\/|#)/.test(href)) return href;
  return null;
}

function inline(text) {
  const tokens = /(`[^`\n]+`|\[[^\]\n]+\]\([^)\n]+\)|\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|\*[^*\n]+\*|_[^_\n]+_)/g;
  const output = [];
  let last = 0;
  let match;

  while ((match = tokens.exec(text))) {
    if (match.index > last) output.push(text.slice(last, match.index));
    const token = match[0];
    const key = match.index;

    if (token.startsWith('`')) {
      output.push(
        <code key={key} className="break-all rounded-md border border-zinc-200/80 bg-zinc-100 px-1.5 py-0.5 font-mono text-[12px] text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      const href = link && safeHref(link[2]);
      if (link && href) {
        const external = /^https?:\/\//i.test(href);
        output.push(
          <a key={key} href={href} target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="break-words font-medium text-violet-700 underline decoration-violet-300 underline-offset-2 hover:text-violet-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:text-violet-300 dark:decoration-violet-700 dark:hover:text-violet-200">
            {link[1]}
          </a>
        );
      } else output.push(link ? link[1] : token);
    } else if (token.startsWith('**') || token.startsWith('__')) {
      output.push(<strong key={key} className="font-semibold text-zinc-950 dark:text-zinc-100">{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('~~')) {
      output.push(<del key={key} className="text-zinc-500">{token.slice(2, -2)}</del>);
    } else {
      output.push(<em key={key}>{token.slice(1, -1)}</em>);
    }
    last = match.index + token.length;
  }

  if (last < text.length) output.push(text.slice(last));
  return output.length ? output : text;
}

function renderBlock(block, key) {
  switch (block.type) {
    case 'heading': {
      // Headings start at h2 because this is embedded within another page.
      const Tag = `h${Math.min(block.level + 1, 6)}`;
      return (
        <Tag key={key} className={cn(
          'font-semibold leading-snug tracking-tight text-zinc-950 dark:text-zinc-100',
          block.level === 1 ? 'text-lg' : block.level === 2 ? 'text-base' : 'text-sm'
        )}>{inline(block.text)}</Tag>
      );
    }
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag key={key} start={block.ordered ? block.start : undefined}
          className={cn(
            'ml-5 space-y-1.5 pl-1 marker:font-medium marker:text-zinc-500 dark:marker:text-zinc-400',
            block.ordered ? 'list-decimal' : 'list-disc'
          )}>
          {block.items.map((item, index) => <li key={index} className="pl-0.5">{inline(item)}</li>)}
        </Tag>
      );
    }
    case 'quote':
      return (
        <blockquote key={key} className="whitespace-pre-wrap break-words rounded-r-xl border-l-2 border-violet-400 bg-zinc-50 px-3.5 py-2.5 text-zinc-600 dark:border-violet-500 dark:bg-zinc-900/70 dark:text-zinc-300">
          {inline(block.text)}
        </blockquote>
      );
    case 'code':
      return (
        <div key={key} className="min-w-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
          {block.language && (
            <div className="border-b border-zinc-200 px-3.5 py-2 font-mono text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              {block.language}
            </div>
          )}
          <pre className="overflow-x-auto px-3.5 py-3 text-[12px] leading-6 text-zinc-800 dark:text-zinc-200"><code className="font-mono">{block.text}</code></pre>
        </div>
      );
    case 'table':
      return (
        <div key={key} className="min-w-0 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full border-collapse text-left text-[13px] leading-6">
            <thead className="bg-zinc-100 text-zinc-900 dark:bg-zinc-800/80 dark:text-zinc-100">
              <tr>{block.columns.map((cell, index) => (
                <th key={index} scope="col" style={{ textAlign: block.alignments[index] }}
                  className="px-3 py-2 font-semibold">{inline(cell)}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, index) => (
                    <td key={index} style={{ textAlign: block.alignments[index] }}
                      className="break-words px-3 py-2 align-top">{inline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'rule':
      return <hr key={key} className="border-0 border-t border-zinc-200 dark:border-zinc-800" />;
    default:
      return <p key={key} className="whitespace-pre-wrap break-words">{inline(block.text)}</p>;
  }
}

export default function MarkdownText({ children, className }) {
  if (children == null || children === '') return null;
  const blocks = parseBlocks(String(children));
  if (!blocks.length) return null;

  return (
    <div className={cn(
      'min-w-0 space-y-3 break-words text-sm leading-7 text-zinc-700 dark:text-zinc-300',
      className
    )}>
      {blocks.map((block, index) => renderBlock(block, index))}
    </div>
  );
}
