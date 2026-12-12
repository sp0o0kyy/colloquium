import { isValidElement, useRef, useState, type ComponentProps } from "react";
import { Check, Copy } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

function CopyablePre({ children, ...props }: ComponentProps<"pre">) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const firstChild = Array.isArray(children) ? children[0] : children;
  const codeClass = isValidElement<{ className?: string }>(firstChild)
    ? firstChild.props.className
    : undefined;
  const language = codeClass?.match(/language-([\w+-]+)/)?.[1];
  const blockLabel = language === "cpp" ? "C++17" : language?.toUpperCase() ?? "ПРИМЕР";

  const copyCode = async () => {
    const text = preRef.current?.querySelector("code")?.textContent ?? preRef.current?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
    window.setTimeout(() => setCopyState("idle"), 1800);
  };

  return (
    <div className="lesson-code">
      <div className="code-toolbar">
        <span><i /> {blockLabel}</span>
        <button type="button" onClick={copyCode} aria-label="Скопировать код">
          {copyState === "copied" ? <Check size={14} /> : <Copy size={14} />}
          {copyState === "copied" ? "Скопировано" : copyState === "error" ? "Не удалось" : "Копировать"}
        </button>
      </div>
      <pre ref={preRef} {...props}>{children}</pre>
    </div>
  );
}

const markdownComponents: Components = {
  pre: CopyablePre,
};

export default function TopicContent({ content }: { content: string }) {
  return (
    <div className="lesson-markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
