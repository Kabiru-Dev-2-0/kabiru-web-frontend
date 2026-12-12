"use client";

import { useEffect, useRef } from "react";

import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";

import "@xterm/xterm/css/xterm.css";

import type { SandboxTerminalProps } from "@/types/practiceStudyCase";

export default function SandboxTerminal({ language, output, isRunning }: SandboxTerminalProps) {
  const terminalElementRef = useRef<HTMLDivElement>(null);

  const terminalRef = useRef<Terminal | null>(null);

  const fitAddonRef = useRef<FitAddon | null>(null);

  const previousOutputRef = useRef("");

  // Inisialisasi terminal.
  useEffect(() => {
    if (!terminalElementRef.current) return;

    const terminal = new Terminal({
      cursorBlink: false,
      convertEol: true,
      disableStdin: true,
      fontFamily: "'JetBrains Mono', 'Roboto Mono', monospace",
      fontSize: 10,
      lineHeight: 1.5,
      scrollback: 1000,
      theme: {
        background: "#262427",
        foreground: "#FCFCFA",
        cursor: "#F5A623",
        selectionBackground: "#FFFFFF33",
        black: "#262427",
        red: "#FF5F57",
        green: "#28C840",
        yellow: "#FEBC2E",
        blue: "#277BC0",
        magenta: "#BA68C8",
        cyan: "#81D4FA",
        white: "#FCFCFA",
      },
    });

    const fitAddon = new FitAddon();

    terminal.loadAddon(fitAddon);

    terminal.open(terminalElementRef.current);

    terminalRef.current = terminal;
    fitAddonRef.current = fitAddon;

    const resizeObserver = new ResizeObserver(() => {
      fitAddon.fit();
    });

    resizeObserver.observe(terminalElementRef.current);

    requestAnimationFrame(() => {
      fitAddon.fit();
    });

    return () => {
      resizeObserver.disconnect();

      terminal.dispose();

      terminalRef.current = null;
      fitAddonRef.current = null;

      previousOutputRef.current = "";
    };
  }, []);

  // Menampilkan output tanpa menghapus output sebelumnya.
  useEffect(() => {
    const terminal = terminalRef.current;

    if (!terminal) return;

    const writeHeader = () => {
      terminal.writeln(language === "python" ? "Python Terminal" : "JavaScript Terminal");

      terminal.writeln("");
    };

    // Output kosong berarti sesi baru.
    if (output === "") {
      terminal.reset();

      writeHeader();

      terminal.writeln("> Klik 'Uji Coba' untuk menjalankan program.");

      previousOutputRef.current = "";

      fitAddonRef.current?.fit();

      return;
    }

    const previousOutput = previousOutputRef.current;

    // Jika output masih memiliki awalan yang sama,
    // hanya tulis tambahan output terbaru.
    if (previousOutput.length > 0 && output.startsWith(previousOutput)) {
      const newOutput = output.slice(previousOutput.length);

      if (newOutput) {
        terminal.write(newOutput.replace(/\r?\n/g, "\r\n"));
      }
    } else {
      // Jika sesi baru dimulai, reset terminal satu kali.
      terminal.reset();

      writeHeader();

      terminal.write(output.replace(/\r?\n/g, "\r\n"));
    }

    previousOutputRef.current = output;

    terminal.scrollToBottom();

    fitAddonRef.current?.fit();
  }, [output, language]);

  return (
    <div className="flex min-h-0 flex-1 flex-col border border-white/10 bg-[#262427] shadow-[0_1px_7px_#0004]">
      {/* Terminal Header */}
      <div className="flex h-[25px] shrink-0 items-center justify-between bg-[#323232] px-[13px]">
        <h3 className="font-sans text-[10px] font-bold text-white">Terminal</h3>

        {isRunning && <span className="text-[9px] font-medium text-[#FEBC2E]">Running...</span>}
      </div>

      {/* Terminal Content */}
      <div className="min-h-0 flex-1 overflow-hidden px-3 py-2">
        <div ref={terminalElementRef} className="h-full w-full" />
      </div>
    </div>
  );
}
