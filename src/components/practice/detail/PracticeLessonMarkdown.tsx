"use client";

import { Children, isValidElement, type ReactNode } from "react";

import ReactMarkdown, { type Components } from "react-markdown";

import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

import PracticeCodeBlock from "./PracticeCodeBlock";
import PracticeInformationBlock from "./PracticeInformationBlock";

import { formatMarkdownBlocks } from "@/lib/markdown";
import type { PracticeLessonMarkdownProps } from "@/types/practiceLesson";

// Memeriksa apakah sebuah elemen memiliki konten yang tidak kosong.
function hasContent(node: ReactNode): boolean {
  return Children.toArray(node).some((child) => {
    if (typeof child === "string") {
      return child.trim().length > 0;
    }

    if (typeof child === "number") {
      return true;
    }

    if (!isValidElement<{ children?: ReactNode }>(child)) {
      return false;
    }

    return hasContent(child.props.children);
  });
}

// Mencari elemen strong pertama secara rekursif.
function findFirstStrong(node: ReactNode): ReactNode | null {
  const elements = Children.toArray(node);

  for (const element of elements) {
    if (!isValidElement<{ children?: ReactNode }>(element)) {
      continue;
    }

    if (element.type === "strong") {
      return element.props.children ?? null;
    }

    const nestedStrong = findFirstStrong(element.props.children);

    if (nestedStrong !== null) {
      return nestedStrong;
    }
  }

  return null;
}

export default function PracticeLessonMarkdown({ markdown, showCodeLanguage }: PracticeLessonMarkdownProps) {
  const components: Components = {
    // Paragraf deskripsi
    p: ({ children }) => <p className="mb-4 text-base leading-[1.6] text-[#27272A] last:mb-0">{children}</p>,

    // List dengan bullet points
    ul: ({ children }) => <ul className="my-3 list-disc space-y-2 pl-6 text-base leading-[1.6] text-[#27272A]">{children}</ul>,

    // List dengan nomor
    ol: ({ children }) => <ol className="my-3 list-decimal space-y-2 pl-6 text-base leading-[1.6] text-[#27272A]">{children}</ol>,

    li: ({ children }) => <li className="pl-1">{children}</li>,

    // Information Block
    // Format Markdown:
    // > **Tahukah Kamu?**
    // >
    // > Isi informasi di sini.
    blockquote: ({ children }) => {
      // Hilangkan elemen yang hanya berisi whitespace
      // atau paragraf kosong.
      const content = Children.toArray(children).filter((child) => hasContent(child));

      // Cari paragraf yang mengandung teks bold sebagai judul.
      const titleIndex = content.findIndex((child) => findFirstStrong(child) !== null);

      // Ambil teks bold sebagai judul badge.
      const title = titleIndex >= 0 ? findFirstStrong(content[titleIndex]) : "Informasi";

      let body = content;
      if (titleIndex >= 0) {
        const titleParagraph = content[titleIndex];
        let remainingTitleParagraph: Exclude<ReactNode, boolean | null | undefined>[] = [];

        if (isValidElement<{ children?: ReactNode }>(titleParagraph)) {
          const paragraphChildren = Children.toArray(titleParagraph.props.children);
          const strongIndex = paragraphChildren.findIndex(
            (child) => isValidElement<{ children?: ReactNode }>(child) && child.type === "strong",
          );
          if (strongIndex >= 0) {
            const remainingChildren: Exclude<ReactNode, boolean | null | undefined>[] = [];
            paragraphChildren.forEach((child, index) => {
              if (index !== strongIndex && child !== null && child !== undefined && typeof child !== "boolean") {
                remainingChildren.push(child);
              }
            });
            if (hasContent(remainingChildren)) {
              remainingTitleParagraph = [
                <p key="information-body" className="mb-4 text-base leading-[1.6] text-[#27272A] last:mb-0">
                  {remainingChildren}
                </p>,
              ];
            }
          }
        }

        body = content.flatMap((child, index) => (index === titleIndex ? remainingTitleParagraph : [child]));
      }

      return <PracticeInformationBlock title={title}>{body}</PracticeInformationBlock>;
    },

    // Code Block
    pre: ({ children }) => {
      const codeElement = Children.toArray(children).find((child) => isValidElement(child));

      if (!codeElement || !isValidElement(codeElement)) {
        return <pre className="overflow-x-auto">{children}</pre>;
      }

      const codeProps = codeElement.props as {
        className?: string;
        children?: ReactNode;
      };

      const language = codeProps.className?.match(/language-([\w-]+)/)?.[1];

      return (
        <PracticeCodeBlock language={language} showLanguage={showCodeLanguage} className={codeProps.className}>
          {codeProps.children}
        </PracticeCodeBlock>
      );
    },

    // Inline Code
    code: ({ children, className }) => {
      if (className) {
        return <code className={className}>{children}</code>;
      }

      return <code className="rounded bg-[#F0F1F3] px-1.5 py-0.5 font-mono text-sm text-[#2370AF]">{children}</code>;
    },

    // Heading pada Markdown
    h1: ({ children }) => <h1 className="mb-5 mt-7 text-3xl font-semibold text-[#3A3F48] first:mt-0">{children}</h1>,
    h2: ({ children }) => <h2 className="mb-4 mt-7 text-2xl font-semibold text-[#3A3F48] first:mt-0">{children}</h2>,
    h3: ({ children }) => <h3 className="mb-3 mt-6 text-xl font-semibold text-[#3A3F48]">{children}</h3>,
    h4: ({ children }) => <h4 className="mb-3 mt-5 text-lg font-semibold text-[#3A3F48]">{children}</h4>,
    hr: () => <hr className="my-6 border-[#E4E4E7]" />,

    // Table
    table: ({ children }) => (
      <div className="my-5 overflow-x-auto rounded-lg border border-[#BABEC6] bg-white px-4">
        <table className="w-full min-w-[480px] border-collapse text-left text-sm text-[#3A3F48]">{children}</table>
      </div>
    ),

    thead: ({ children }) => <thead className="border-b-4 border-[#F5F5F5]">{children}</thead>,

    th: ({ children }) => <th className="border-b border-[#F5F5F5] px-5 py-3 font-semibold">{children}</th>,

    td: ({ children }) => <td className="border-b border-[#F5F5F5] px-5 py-3">{children}</td>,
  };

  return (
    <div className="flex flex-col gap-5">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={components}>
        {formatMarkdownBlocks(markdown)}
      </ReactMarkdown>
    </div>
  );
}
