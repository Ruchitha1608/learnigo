import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

// Function to auto-link URLs in text
const autoLinkUrls = (text: string) => {
  const urlRegex = /(https?:\/\/[^\s\)\]\}]+)/g;
  const parts = text.split(urlRegex);

  return parts.map((part, index) => {
    if (urlRegex.test(part)) {
      const cleanUrl = part.replace(/[.,;:!?\]\}]+$/, "");
      const trailingPunct = part.slice(cleanUrl.length);

      return (
        <React.Fragment key={index}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:text-primary/80 hover:underline font-semibold transition-colors duration-200 cursor-pointer break-words inline"
            style={{
              textDecoration: "none",
              borderBottom: "1px solid currentColor",
              lineHeight: "inherit",
            }}
            onClick={(e) => {
              e.preventDefault();
              window.open(cleanUrl, "_blank", "noopener,noreferrer");
            }}
            title={cleanUrl}
          >
            <span className="hidden sm:inline">{cleanUrl}</span>
            <span className="sm:hidden">
              {cleanUrl.length > 40
                ? `${cleanUrl.substring(0, 37)}...`
                : cleanUrl}
            </span>
          </a>
          {trailingPunct}
        </React.Fragment>
      );
    }
    return part;
  });
};

// Function to clean escaped characters from markdown content
const cleanMarkdownContent = (text: string): string => {
  if (!text) return "";

  return text
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\r/g, "\r")
    .trim();
};

const MarkdownRenderer = ({ content }: { content: string }) => {
  const cleanedContent = cleanMarkdownContent(content);

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={{
        h1: ({ children }) => (
          <h1 className="text-xl font-bold mb-4 text-foreground">
            {children}
          </h1>
        ),
        h2: ({ children }) => (
          <h2 className="text-lg font-semibold mb-3 text-foreground">
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3 className="text-base font-medium mb-2 text-foreground">
            {children}
          </h3>
        ),
        p: ({ children, ...props }) => (
          <p {...props} className="text-foreground leading-relaxed">
            {React.Children.map(children, (child) =>
              typeof child === "string" ? autoLinkUrls(child) : child
            )}
          </p>
        ),
        strong: ({ children }) => (
          <strong className="font-semibold text-foreground">
            {children}
          </strong>
        ),
        ul: ({ children, ...props }) => (
          <ul
            {...props}
            className="my-3 ml-6 list-outside list-disc space-y-2 text-foreground marker:text-foreground [&>li]:leading-relaxed"
          >
            {children}
          </ul>
        ),
        ol: ({ children, ...props }) => (
          <ol
            {...props}
            className="my-3 ml-6 list-outside list-decimal space-y-3 text-foreground marker:font-bold marker:text-primary [&>li]:leading-relaxed"
          >
            {children}
          </ol>
        ),
        li: ({ children, ...props }) => (
          <li {...props} className="leading-relaxed text-foreground">
            {React.Children.map(children, (child) =>
              typeof child === "string" ? autoLinkUrls(child) : child
            )}
          </li>
        ),
        em: ({ children }) => (
          <em className="italic text-foreground">{children}</em>
        ),
        code: ({ children, className }) => {
          const isInline = !className;
          return isInline ? (
            <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-foreground">
              {children}
            </code>
          ) : (
            <pre className="bg-muted p-3 rounded-lg overflow-x-auto">
              <code className="text-sm font-mono text-foreground">
                {children}
              </code>
            </pre>
          );
        },
        blockquote: ({ children }) => (
          <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground mb-3">
            {children}
          </blockquote>
        ),
        a: ({ href, children, ...props }) => (
          <a
            {...props}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.preventDefault();
              if (href) {
                window.open(href, "_blank", "noopener,noreferrer");
              }
            }}
            className="text-primary hover:text-primary/80 hover:underline font-semibold transition-colors duration-200 cursor-pointer break-words inline"
            style={{
              textDecoration: "none",
              borderBottom: "1px solid currentColor",
              lineHeight: "inherit",
            }}
            title={typeof children === "string" ? children : href}
          >
            {typeof children === "string" && children.length > 40 ? (
              <>
                <span className="hidden sm:inline">{children}</span>
                <span className="sm:hidden">
                  {children.substring(0, 37)}...
                </span>
              </>
            ) : (
              children
            )}
          </a>
        ),
        table: ({ children, ...props }) => (
          <div className="overflow-x-auto my-8">
            <table {...props} className="min-w-full divide-y divide-border border border-border rounded-lg">
              {children}
            </table>
          </div>
        ),
        thead: ({ children, ...props }) => (
          <thead {...props} className="bg-muted/50">
            {children}
          </thead>
        ),
        tbody: ({ children, ...props }) => (
          <tbody {...props} className="divide-y divide-border bg-background">
            {children}
          </tbody>
        ),
        tr: ({ children, ...props }) => (
          <tr {...props} className="hover:bg-muted/30 transition-colors">
            {children}
          </tr>
        ),
        th: ({ children, ...props }) => (
          <th {...props} className="px-4 py-3 text-left text-sm font-semibold text-foreground">
            {children}
          </th>
        ),
        td: ({ children, ...props }) => (
          <td {...props} className="px-4 py-3 text-sm text-foreground">
            {children}
          </td>
        ),
      }}
    >
      {cleanedContent}
    </ReactMarkdown>
  );
};

export default MarkdownRenderer;
