import { useMemo } from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Components } from 'react-markdown';

interface MarkdownPreviewProps {
  content: string;
  frontmatter?: Record<string, string | number | boolean | string[]>;
  onNavigateWikilink: (target: string) => void;
}

const WIKILINK_PREFIX = 'obsidian-wikilink://';

/** react-markdown blanks unknown protocols, which would turn every wikilink into a dead link. */
function keepWikilinks(url: string): string {
  return url.startsWith(WIKILINK_PREFIX) ? url : defaultUrlTransform(url);
}

function stripLeadingFrontmatter(raw: string): string {
  return raw.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
}

/**
 * Converts [[Target]], [[Target|Alias]], and [[Target#Heading]] into safe Markdown links
 * outside of fenced and inline code blocks.
 */
function transformWikilinks(markdown: string): string {
  const parts = markdown.split(/(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`)/g);
  return parts
    .map((segment, index) => {
      // Odd indices are code blocks/spans — leave untouched
      if (index % 2 === 1) return segment;
      return segment.replace(/(!)?\[\[([^\]\n]+)\]\]/g, (_match, embed, inner) => {
        if (embed) return `*[Embedded: ${String(inner).trim()}]*`;
        const [targetPart, aliasPart] = String(inner).split('|');
        const [pathPart, headingPart] = (targetPart || '').split('#');
        const target = (pathPart || '').trim();
        if (!target) return String(inner);
        const label = (aliasPart || (headingPart ? `${target} > ${headingPart}` : target)).trim();
        return `[${label}](${WIKILINK_PREFIX}${encodeURIComponent(target)})`;
      });
    })
    .join('');
}

export default function MarkdownPreview({
  content,
  frontmatter,
  onNavigateWikilink,
}: MarkdownPreviewProps) {
  const processed = useMemo(
    () => transformWikilinks(stripLeadingFrontmatter(content)),
    [content]
  );

  const fmEntries = useMemo(() => Object.entries(frontmatter || {}), [frontmatter]);

  const components: Components = useMemo(
    () => ({
      a({ href, children, ...rest }) {
        if (href && href.startsWith(WIKILINK_PREFIX)) {
          const target = decodeURIComponent(href.slice(WIKILINK_PREFIX.length));
          return (
            <button
              type="button"
              className="md-wikilink"
              title={`Open [[${target}]]`}
              onClick={() => onNavigateWikilink(target)}
            >
              {children}
            </button>
          );
        }
        return (
          <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
            {children}
          </a>
        );
      },
    }),
    [onNavigateWikilink]
  );

  return (
    <article className="md-preview">
      {fmEntries.length > 0 && (
        <div className="md-frontmatter">
          {fmEntries.map(([key, val]) => (
            <div key={key} className="md-fm-row">
              <span className="md-fm-key">{key}</span>
              <span className="md-fm-val">
                {Array.isArray(val) ? val.join(', ') : String(val)}
              </span>
            </div>
          ))}
        </div>
      )}
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components} urlTransform={keepWikilinks}>
        {processed}
      </ReactMarkdown>
    </article>
  );
}
