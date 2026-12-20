import { Fragment } from "react";

/**
 * Minimal, safe Markdown renderer for generated reports: headings, bullet and
 * numbered lists, tables, rules, paragraphs, **bold** and `code`.
 * It builds React elements only and never injects HTML, so user-edited text
 * cannot execute script.
 */
function inline(text: string, key: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={`${key}-${i}`}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("`") && p.endsWith("`")) return <code key={`${key}-${i}`} className="rounded bg-muted px-1 font-mono text-[0.9em]">{p.slice(1, -1)}</code>;
    return <Fragment key={`${key}-${i}`}>{p.replace(/\\\|/g, "|")}</Fragment>;
  });
}

function cells(row: string): string[] {
  return row
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((c) => c.trim());
}

export function MarkdownLite({ source, className }: { source: string; className?: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const k = `l${i}`;
    if (!line.trim()) {
      i++;
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      const cls = ["", "text-xl font-semibold mt-2", "text-base font-semibold mt-5", "text-sm font-semibold mt-4", "text-sm font-medium mt-3"][level];
      const Tag = (`h${Math.min(level + 1, 6)}`) as "h2";
      out.push(<Tag key={k} className={cls}>{inline(h[2], k)}</Tag>);
      i++;
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      out.push(<hr key={k} className="my-4" />);
      i++;
      continue;
    }
    if (line.trim().startsWith("|") && lines[i + 1]?.trim().match(/^\|?\s*:?-+/)) {
      const header = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(cells(lines[i++]));
      out.push(
        <table key={k} className="my-3 w-full border-collapse text-sm">
          <thead>
            <tr>{header.map((c, j) => <th key={j} className="border-b px-2 py-1 text-left font-medium">{inline(c, `${k}h${j}`)}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri}>{r.map((c, j) => <td key={j} className="border-b px-2 py-1">{inline(c, `${k}r${ri}c${j}`)}</td>)}</tr>
            ))}
          </tbody>
        </table>,
      );
      continue;
    }
    if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/).test(lines[i])) {
        items.push(lines[i].replace(ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/, ""));
        i++;
      }
      const L = ordered ? "ol" : "ul";
      out.push(
        <L key={k} className={`my-2 space-y-1 pl-5 text-sm ${ordered ? "list-decimal" : "list-disc"}`}>
          {items.map((it, j) => <li key={j}>{inline(it, `${k}-${j}`)}</li>)}
        </L>,
      );
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*[-*]\s|\s*\d+\.\s|\||---)/.test(lines[i])) para.push(lines[i++].replace(/\s{2}$/, ""));
    out.push(<p key={k} className="my-2 text-sm leading-relaxed">{para.map((p, j) => <Fragment key={j}>{j > 0 && <br />}{inline(p, `${k}-${j}`)}</Fragment>)}</p>);
  }
  return <div className={className}>{out}</div>;
}
