import fs from "node:fs";
import path from "node:path";
import { createElement, type ComponentPropsWithoutRef } from "react";
import matter from "gray-matter";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/contrib/mhchem";
import { ConceptNote, FormulaBox } from "@/components/mdx/ScienceCallouts";

export interface LessonFrontmatter {
  title?: string;
  subject?: string;
  track?: string;
  grade?: string;
  duration?: string;
}

function mergeClassName(base: string, extra?: string) {
  return extra ? `${base} ${extra}` : base;
}

const mdxComponents = {
  FormulaBox,
  ConceptNote,
  h2: ({ className, ...props }: ComponentPropsWithoutRef<"h2">) =>
    createElement("h2", {
      ...props,
      className: mergeClassName(
        "mt-9 mb-4 border-b border-slate-200 pb-2 text-xl font-bold text-slate-900 sm:text-2xl",
        className
      ),
    }),
  h3: ({ className, ...props }: ComponentPropsWithoutRef<"h3">) =>
    createElement("h3", {
      ...props,
      className: mergeClassName(
        "mt-6 mb-3 text-lg font-semibold text-slate-800",
        className
      ),
    }),
  p: ({ className, ...props }: ComponentPropsWithoutRef<"p">) =>
    createElement("p", {
      ...props,
      className: mergeClassName("my-3.5 leading-7 text-slate-700", className),
    }),
  ul: ({ className, ...props }: ComponentPropsWithoutRef<"ul">) =>
    createElement("ul", {
      ...props,
      className: mergeClassName(
        "my-3.5 list-disc space-y-2 pl-6 text-slate-700",
        className
      ),
    }),
  ol: ({ className, ...props }: ComponentPropsWithoutRef<"ol">) =>
    createElement("ol", {
      ...props,
      className: mergeClassName(
        "my-3.5 list-decimal space-y-2 pl-6 text-slate-700",
        className
      ),
    }),
  li: ({ className, ...props }: ComponentPropsWithoutRef<"li">) =>
    createElement("li", {
      ...props,
      className: mergeClassName("leading-7", className),
    }),
  blockquote: ({
    className,
    ...props
  }: ComponentPropsWithoutRef<"blockquote">) =>
    createElement("blockquote", {
      ...props,
      className: mergeClassName(
        "my-5 rounded-r-lg border-l-4 border-sky-500 bg-sky-50/70 px-4 py-3 text-slate-800",
        className
      ),
    }),
  hr: () => createElement("hr", { className: "my-8 border-slate-200" }),
  strong: ({ className, ...props }: ComponentPropsWithoutRef<"strong">) =>
    createElement("strong", {
      ...props,
      className: mergeClassName("font-semibold text-slate-900", className),
    }),
};

const SAFE_SLUG_RE = /^[a-z0-9-]+$/;

function isValidLessonPath(subject: string, track: string, lesson: string): boolean {
  return (
    SAFE_SLUG_RE.test(subject) &&
    SAFE_SLUG_RE.test(track) &&
    SAFE_SLUG_RE.test(lesson)
  );
}

export function hasLessonMdx(
  subject: string,
  track: string,
  lesson: string
): boolean {
  if (!isValidLessonPath(subject, track, lesson)) {
    return false;
  }
  const filePath = path.join(
    process.cwd(),
    "content",
    subject,
    track,
    `${lesson}.mdx`
  );
  return fs.existsSync(filePath);
}

export async function getLessonMdx(
  subject: string,
  track: string,
  lesson: string
) {
  if (!isValidLessonPath(subject, track, lesson)) {
    return null;
  }
  const filePath = path.join(
    process.cwd(),
    "content",
    subject,
    track,
    `${lesson}.mdx`
  );
  if (!fs.existsSync(filePath)) {
    return null;
  }

  const rawSource = fs.readFileSync(filePath, "utf8");
  const { content: mdxBody, data } = matter(rawSource);

  const { content } = await compileMDX({
    source: mdxBody,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkMath],
        rehypePlugins: [rehypeKatex],
      },
    },
    components: mdxComponents,
  });

  return {
    content,
    frontmatter: data as LessonFrontmatter,
  };
}
