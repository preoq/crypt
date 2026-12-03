import Markdown, { type Components } from 'react-markdown';
import { textLink } from '../../../shared/textLink';

/** The markdown a note body may use. Anything else (headings, images, raw HTML) shows as its text, or not at all. */
const ALLOWED = ['p', 'em', 'strong', 'blockquote', 'ul', 'ol', 'li', 'code', 'a'];

const components: Components = {
  ul: ({ children }) => <ul className="list-disc pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-6">{children}</ol>,
  blockquote: ({ children }) => <blockquote className="border-l-[1.5px] border-ink pl-4">{children}</blockquote>,
  // Only web links, and always in a new tab; any other link is left as its text.
  a: ({ href, children }) =>
    href && /^https?:\/\//.test(href) ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={textLink}>
        {children}
      </a>
    ) : (
      <>{children}</>
    ),
};

/** Molecule: a note body rendered from markdown, never as HTML. [[ ]] links stay plain text for now. */
export function NoteMarkdown({ body }: { body: string }) {
  return (
    <div className="text-body [&>*+*]:mt-4">
      <Markdown allowedElements={ALLOWED} unwrapDisallowed skipHtml components={components}>
        {body}
      </Markdown>
    </div>
  );
}
