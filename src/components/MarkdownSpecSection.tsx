import { useState } from 'react';
import { Check, Copy, Download, FileText } from 'lucide-react';
import { FULL_SPEC_MARKDOWN } from '../data/specificationContent';

export function MarkdownSpecSection() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(FULL_SPEC_MARKDOWN);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([FULL_SPEC_MARKDOWN], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'SPECIFICATION.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500">
            Файл SPECIFICATION.md в корне проекта · Готово к передаче другим агентам
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Полный текст спецификации (Markdown)
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Скопировано' : 'Копировать текст'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Скачать SPECIFICATION.md
          </button>
        </div>
      </header>

      <div className="border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <FileText className="h-4 w-4 text-slate-500" />
            <span className="font-mono">SPECIFICATION.md</span>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            {FULL_SPEC_MARKDOWN.split('\n').length} строк
          </span>
        </div>
        <pre className="max-h-[680px] overflow-auto p-6 font-mono text-xs leading-relaxed text-slate-800">
          {FULL_SPEC_MARKDOWN}
        </pre>
      </div>
    </div>
  );
}
