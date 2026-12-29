import React from "react";
import { parseSafeMarkdown } from "@/lib/validation";

function renderInline(text: string): React.ReactNode[] {
  // Supports **bold** and *italic* safely as React nodes (ZERO innerHTML!)
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**")) {
      parts.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else {
      parts.push(<em key={key++}>{token.slice(1, -1)}</em>);
    }
    lastIndex = match.index + token.length;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function SafeMarkdown({ content }: { content: string }) {
  const blocks = parseSafeMarkdown(content);
  return (
    <div className="nd-prose">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "h2":
            return <h2 key={idx}>{renderInline(block.text)}</h2>;
          case "h3":
            return <h3 key={idx}>{renderInline(block.text)}</h3>;
          case "quote":
            return <blockquote key={idx}>{renderInline(block.text)}</blockquote>;
          case "ul":
            return (
              <ul key={idx}>
                {block.items.map((item, i) => (
                  <li key={i}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={idx}>
                {block.items.map((item, i) => (
                  <li key={i}>{renderInline(item)}</li>
                ))}
              </ol>
            );
          default:
            return <p key={idx}>{renderInline(block.text)}</p>;
        }
      })}
    </div>
  );
}
