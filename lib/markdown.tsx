/**
 * A deliberately small markdown → React renderer for the blog posts. It covers
 * exactly the subset the drafts use — headings, bold, italics, links, lists,
 * tables, hard line breaks, horizontal rules and paragraphs — with no
 * third-party dependency. Internal
 * links render with next/link; external links open safely in a new tab.
 */
import { Fragment, type ReactNode } from "react";
import Link from "next/link";

const INLINE = /(\*\*[^*]+\*\*|\*[^*\s](?:[^*\n]*[^*\s])?\*|\[[^\]]+\]\([^)]+\))/g;

function renderInline(text: string, keyBase: string): ReactNode[] {
  const parts = text.split(INLINE).filter(Boolean);
  return parts.map((part, i) => {
    const key = `${keyBase}-${i}`;
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={key} className="font-semibold text-bark">{renderInline(bold[1], key)}</strong>;
    const italic = part.match(/^\*([^*]+)\*$/);
    if (italic) return <em key={key}>{renderInline(italic[1], key)}</em>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      if (href.startsWith("/")) {
        return (
          <Link key={key} href={href} className="text-clay font-medium underline underline-offset-4 hover:text-clay/85">
            {label}
          </Link>
        );
      }
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-clay font-medium underline underline-offset-4 hover:text-clay/85"
        >
          {label}
        </a>
      );
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

type Kind = "hr" | "h1" | "h2" | "h3" | "ul" | "ol" | "table" | "p";

interface Block {
  kind: Kind;
  lines: string[];
}

function kindOf(line: string): Kind {
  if (/^-{3,}$/.test(line)) return "hr";
  if (line.startsWith("### ")) return "h3";
  if (line.startsWith("## ")) return "h2";
  if (line.startsWith("# ")) return "h1";
  if (/^[-*] /.test(line)) return "ul";
  if (/^\d+\. /.test(line)) return "ol";
  if (line.startsWith("|")) return "table";
  return "p";
}

/** Works line by line, so a list directly under its lead-in sentence is still a list. */
function toBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let open: Block | null = null;
  for (const raw of source.split("\n")) {
    const line = raw.trim();
    if (!line) {
      open = null;
      continue;
    }
    const kind = kindOf(line);
    // Trailing double space is markdown's hard break; keep it for the paragraph renderer.
    const kept = kind === "p" && raw.endsWith("  ") ? `${line}  ` : line;
    if (open && open.kind === kind && (kind === "p" || kind === "ul" || kind === "ol" || kind === "table")) {
      open.lines.push(kept);
    } else {
      open = { kind, lines: [kept] };
      blocks.push(open);
    }
  }
  return blocks;
}

const cells = (row: string) => row.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export function Markdown({ source }: { source: string }) {
  return (
    <>
      {toBlocks(source).map(({ kind, lines }, i) => {
        const key = `b-${i}`;
        switch (kind) {
          case "hr":
            return <hr key={key} className="my-[40px] border-bark/12" />;
          case "h3":
            return (
              <h3 key={key} className="mt-[40px] mb-[14px] font-display text-[clamp(20px,2.4vw,26px)] font-medium text-bark">
                {renderInline(lines[0].slice(4), key)}
              </h3>
            );
          case "h2":
            return (
              <h2 key={key} className="mt-[52px] mb-[18px] font-display text-[clamp(26px,3.4vw,38px)] font-medium leading-[1.15] text-bark">
                {renderInline(lines[0].slice(3), key)}
              </h2>
            );
          case "h1":
            return (
              <h2 key={key} className="mt-[8px] mb-[20px] font-display text-[clamp(30px,4.4vw,48px)] font-medium leading-[1.1] text-bark">
                {renderInline(lines[0].slice(2), key)}
              </h2>
            );
          case "ul":
          case "ol": {
            const List = kind;
            return (
              <List key={key} className={`my-[18px] space-y-[8px] pl-[22px] text-deodar ${kind === "ul" ? "list-disc" : "list-decimal"}`}>
                {lines.map((li, j) => (
                  <li key={`${key}-${j}`} className="leading-[1.7]">
                    {renderInline(li.replace(/^(?:[-*]|\d+\.) /, ""), `${key}-${j}`)}
                  </li>
                ))}
              </List>
            );
          }
          case "table": {
            const [head, ...rest] = lines.filter((l) => !/^[|\s:-]+$/.test(l)).map(cells);
            return (
              <div key={key} className="my-[24px] overflow-x-auto">
                <table className="w-full min-w-[480px] border-collapse text-left text-[15px] text-deodar">
                  <thead>
                    <tr className="border-b border-bark/25">
                      {head.map((c, j) => (
                        <th key={j} scope="col" className="py-[10px] pr-[16px] align-bottom font-semibold text-bark">
                          {renderInline(c, `${key}-h${j}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rest.map((row, r) => (
                      <tr key={r} className="border-b border-bark/10">
                        {row.map((c, j) => (
                          <td key={j} className="py-[10px] pr-[16px] align-top leading-[1.6]">
                            {renderInline(c, `${key}-${r}-${j}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          default:
            return (
              <p key={key} className="my-[18px] text-[clamp(15px,1.7vw,17.5px)] font-light leading-[1.85] text-deodar">
                {lines.map((line, j) => (
                  <Fragment key={`${key}-${j}`}>
                    {j > 0 && (lines[j - 1].endsWith("  ") ? <br /> : " ")}
                    {renderInline(line.trimEnd(), `${key}-${j}`)}
                  </Fragment>
                ))}
              </p>
            );
        }
      })}
    </>
  );
}
