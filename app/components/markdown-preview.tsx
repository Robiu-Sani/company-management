import type { ReactNode } from 'react';

function safeUrl(value: string) {
  const url = value.trim();
  return /^(https?:|mailto:|tel:|\/|#)/i.test(url) && !/^\/\//.test(url)
    ? url
    : undefined;
}

function inline(text: string): ReactNode[] {
  const pattern =
    /(!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)|\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)|`([^`]+)`|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*]+)\*|_([^_]+)_|~~([^~]+)~~)/g;
  const output: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (match.index > cursor) output.push(text.slice(cursor, match.index));
    if (match[2] !== undefined) {
      const src = safeUrl(match[3]);
      output.push(
        src ? (
          <img
            key={match.index}
            src={src}
            alt={match[2]}
            title={match[4]}
            className="my-3 max-h-96 max-w-full rounded-xl object-contain"
          />
        ) : (
          match[2]
        ),
      );
    } else if (match[5] !== undefined) {
      const href = safeUrl(match[6]);
      output.push(
        href ? (
          <a
            key={match.index}
            href={href}
            title={match[7]}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel={href.startsWith('http') ? 'noreferrer' : undefined}
            className="text-primary underline underline-offset-2"
          >
            {match[5]}
          </a>
        ) : (
          match[5]
        ),
      );
    } else if (match[8])
      output.push(
        <code
          key={match.index}
          className="bg-muted rounded px-1.5 py-0.5 font-mono text-[0.9em]"
        >
          {match[8]}
        </code>,
      );
    else if (match[9] || match[10])
      output.push(<strong key={match.index}>{match[9] || match[10]}</strong>);
    else if (match[11] || match[12])
      output.push(<em key={match.index}>{match[11] || match[12]}</em>);
    else output.push(<del key={match.index}>{match[13]}</del>);
    cursor = pattern.lastIndex;
  }
  if (cursor < text.length) output.push(text.slice(cursor));
  return output;
}

export function MarkdownPreview({
  source,
  className = '',
}: {
  source: string;
  className?: string;
}) {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index++;
      continue;
    }
    if (line.trim().startsWith('```')) {
      const language = line.trim().slice(3).trim();
      index++;
      const code: string[] = [];
      while (index < lines.length && !lines[index].trim().startsWith('```'))
        code.push(lines[index++]);
      if (index < lines.length) index++;
      blocks.push(
        <pre
          key={`code-${index}`}
          className="my-4 overflow-x-auto rounded-xl bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 p-4 text-sm text-slate-100 shadow-lg shadow-indigo-500/10"
        >
          <code data-language={language || undefined}>{code.join('\n')}</code>
        </pre>,
      );
      continue;
    }
    if (
      line.includes('|') &&
      index + 1 < lines.length &&
      /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[index + 1])
    ) {
      const cells = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());
      const headers = cells(line);
      index += 2;
      const rows: string[][] = [];
      while (
        index < lines.length &&
        lines[index].includes('|') &&
        lines[index].trim()
      )
        rows.push(cells(lines[index++]));
      blocks.push(
        <div
          key={`table-${index}`}
          className="my-4 overflow-x-auto rounded-xl border"
        >
          <table className="w-full border-collapse text-left">
            <thead className="bg-muted">
              <tr>
                {headers.map((cell, cellIndex) => (
                  <th
                    key={cellIndex}
                    className="border-b px-3 py-2 font-semibold"
                  >
                    {inline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="even:bg-muted/30">
                  {headers.map((_, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="border-b px-3 py-2 align-top"
                    >
                      {inline(row[cellIndex] || '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (heading) {
      const level = heading[1].length;
      const content = inline(heading[2]);
      const classes =
        level <= 2
          ? 'mt-7 mb-3 text-2xl font-bold tracking-tight'
          : level === 3
            ? 'mt-6 mb-2 text-xl font-bold'
            : 'mt-5 mb-2 text-lg font-semibold';
      blocks.push(
        <div key={`heading-${index}`} className={classes}>
          {content}
        </div>,
      );
      index++;
      continue;
    }
    if (/^\s*(---+|\*\*\*+|___+)\s*$/.test(line)) {
      blocks.push(<hr key={`hr-${index}`} className="border-border my-6" />);
      index++;
      continue;
    }
    if (/^\s*>/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^\s*>/.test(lines[index]))
        quote.push(lines[index++].replace(/^\s*>\s?/, ''));
      blocks.push(
        <blockquote
          key={`quote-${index}`}
          className="border-primary/40 text-muted-foreground my-4 border-l-4 pl-4"
        >
          {quote.map((item, i) => (
            <p key={i} className="my-1">
              {inline(item)}
            </p>
          ))}
        </blockquote>,
      );
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line)) {
      const list: string[] = [];
      while (index < lines.length && /^\s*[-*+]\s+/.test(lines[index]))
        list.push(lines[index++].replace(/^\s*[-*+]\s+/, ''));
      blocks.push(
        <ul key={`ul-${index}`} className="my-3 list-disc space-y-1 pl-6">
          {list.map((item, i) => (
            <li key={i}>{inline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const list: string[] = [];
      while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index]))
        list.push(lines[index++].replace(/^\s*\d+\.\s+/, ''));
      blocks.push(
        <ol key={`ol-${index}`} className="my-3 list-decimal space-y-1 pl-6">
          {list.map((item, i) => (
            <li key={i}>{inline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }
    const paragraph: string[] = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^(#{1,6}\s|\s*>|\s*[-*+]\s+|\s*\d+\.\s+|\s*```|\s*(---+|\*\*\*+|___+)\s*$)/.test(
        lines[index],
      )
    )
      paragraph.push(lines[index++]);
    if (paragraph.length)
      blocks.push(
        <p key={`p-${index}`} className="my-3 leading-7 whitespace-pre-wrap">
          {inline(paragraph.join(' '))}
        </p>,
      );
    else {
      blocks.push(
        <p key={`p-${index}`} className="my-3 leading-7">
          {inline(line)}
        </p>,
      );
      index++;
    }
  }
  return (
    <article
      className={`text-foreground min-w-0 text-sm break-words ${className}`}
    >
      {blocks.length ? (
        blocks
      ) : (
        <p className="text-muted-foreground text-sm italic">
          Markdown preview will appear here.
        </p>
      )}
    </article>
  );
}
