"use client";

import { useEffect, useRef, useState } from "react";

import Editor, { type OnMount } from "@monaco-editor/react";

import type { SandboxCodeEditorProps } from "@/types/practiceStudyCase";

export default function SandboxCodeEditor({ language, value, onChange, readOnly = false }: SandboxCodeEditorProps) {
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);

  const [fontSize, setFontSize] = useState(13);

  const defaultFontSize = 13;
  const minFontSize = 9;
  const maxFontSize = 24;

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Pengaturan tema editor Kabiru
    monaco.editor.defineTheme("kabiru-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "keyword", foreground: "BA68C8" },
        { token: "string", foreground: "66BB6A" },
        { token: "number", foreground: "81D4FA" },
        { token: "comment", foreground: "33C997" },
        { token: "identifier", foreground: "F1F5F9" },
      ],
      colors: {
        "editor.background": "#0D1117",
        "editor.foreground": "#F1F5F9",
        "editorLineNumber.foreground": "#FFFFFF66",
        "editorLineNumber.activeForeground": "#FFFFFF",
        "editorCursor.foreground": "#F5A623",
        "editor.selectionBackground": "#264F78",
        "editor.lineHighlightBackground": "#FFFFFF08",
        "editorIndentGuide.background1": "#FFFFFF18",
      },
    });

    monaco.editor.setTheme("kabiru-dark");

    // Pengaturan indentasi sesuai bahasa pemrograman
    editor.updateOptions({
      autoIndent: "full",
      tabSize: language === "python" ? 4 : 2,
      insertSpaces: true,
      detectIndentation: false,
      formatOnPaste: true,
      formatOnType: true,
      autoClosingBrackets: "always",
      autoClosingQuotes: "always",
      autoSurround: "languageDefined",
      matchBrackets: "always",
      bracketPairColorization: {
        enabled: true,
      },
      readOnly,
      fontSize,
    });

    // Shortcut zoom seperti VS Code
    editor.onKeyDown((event) => {
      const keyboardEvent = event.browserEvent;

      const isModifierPressed = keyboardEvent.ctrlKey || keyboardEvent.metaKey;

      if (!isModifierPressed || keyboardEvent.altKey) {
        return;
      }

      let nextSize: number | null = null;

      // Ctrl + Plus atau Ctrl + =
      if (keyboardEvent.key === "+" || (keyboardEvent.key === "=" && keyboardEvent.shiftKey) || keyboardEvent.code === "NumpadAdd") {
        nextSize = Math.min(fontSize + 1, maxFontSize);
      }

      // Ctrl + Minus
      if (keyboardEvent.key === "-" || keyboardEvent.code === "NumpadSubtract") {
        nextSize = Math.max(fontSize - 1, minFontSize);
      }

      // Ctrl + 0
      if (keyboardEvent.key === "0") {
        nextSize = defaultFontSize;
      }

      if (nextSize !== null) {
        keyboardEvent.preventDefault();
        keyboardEvent.stopPropagation();

        setFontSize(nextSize);
      }
    });

    editor.focus();
  };

  // Perbarui ukuran font dan readOnly ketika props berubah.
  useEffect(() => {
    editorRef.current?.updateOptions({
      fontSize,
      readOnly,
      tabSize: language === "python" ? 4 : 2,
    });
  }, [fontSize, readOnly, language]);

  return (
    <div className="h-full min-h-0 w-full overflow-hidden bg-[#0D1117]">
      <Editor
        height="100%"
        width="100%"
        language={language}
        value={value}
        theme="kabiru-dark"
        onChange={(newValue) => onChange(newValue ?? "")}
        onMount={handleEditorMount}
        options={{
          automaticLayout: true,
          autoIndent: "full",
          tabSize: language === "python" ? 4 : 2,
          insertSpaces: true,
          detectIndentation: false,
          formatOnPaste: true,
          formatOnType: true,
          lineNumbers: "on",
          lineNumbersMinChars: 2,
          minimap: {
            enabled: false,
          },
          glyphMargin: false,
          folding: true,
          wordWrap: "off",
          scrollBeyondLastLine: false,
          smoothScrolling: true,
          cursorBlinking: "smooth",
          cursorStyle: "line",
          fontSize,
          fontFamily: "'JetBrains Mono', 'Roboto Mono', monospace",
          fontWeight: "500",
          lineHeight: 21,
          padding: {
            top: 20,
            bottom: 16,
          },
          readOnly,
          renderLineHighlight: "line",
          scrollbar: {
            vertical: "auto",
            horizontal: "auto",
            useShadows: false,
          },
        }}
        loading={<div className="flex h-full items-center justify-center bg-[#0D1117] text-sm text-[#B4B4B4]">Memuat Code Editor...</div>}
      />
    </div>
  );
}
