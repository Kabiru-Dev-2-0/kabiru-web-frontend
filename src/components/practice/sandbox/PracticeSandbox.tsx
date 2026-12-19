"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import SandboxHeader from "./SandboxHeader";
import SandboxQuestionPanel from "./SandboxQuestionPanel";
import SandboxEditorToolbar from "./SandboxEditorToolbar";
import SandboxTerminal from "./SandboxTerminal";
import SandboxActions from "./SandboxActions";
import { AIAgent } from "@/components/ai/AiAgent";
import { getMockStatus, mockRequestHint } from "@/data/aiAgentMock";
import type { ChatMessage, HintRequest, HintResult } from "@/types/aiAgent";
import pyodidePackage from "pyodide/package.json";
import { useRouter } from "next/navigation";
import { practiceService, type PracticeAiSubmitResult } from "@/services/practice.service";
import type { PracticeStudyCaseResult, PracticeStudyCaseResultCriterion, StoredPracticeStudyCaseResult } from "@/types/practiceStudyCaseResult";
import type { PracticeStudyCase, PracticeStudyCaseQuestion } from "@/types/practiceStudyCase";

const SandboxCodeEditor = dynamic(() => import("./SandboxCodeEditor"), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center bg-[#0D1117] text-sm text-[#B4B4B4]">Memuat Code Editor...</div>,
});

interface PracticeSandboxProps {
  studyCase: PracticeStudyCase;
}

interface WorkerResponse {
  type: "status" | "output" | "stderr" | "error" | "done";
  runId: number;
  text?: string;
}

const normalizeOutput = (value: string) =>
  value
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();

const scoreDefinitions: Array<{
  id: string;
  label: string;
  chartLabel: string;
  scoreKey: keyof PracticeAiSubmitResult["aiScore"];
}> = [
  { id: "functionality", label: "Fungsionalitas", chartLabel: "Fungsi", scoreKey: "fungsionalitas" },
  { id: "logic", label: "Logika", chartLabel: "Logika", scoreKey: "logika" },
  { id: "syntax", label: "Syntax", chartLabel: "Syntax", scoreKey: "syntax" },
  { id: "code-style", label: "Code Style", chartLabel: "Style", scoreKey: "code_style" },
  { id: "documentation", label: "Dokumentasi", chartLabel: "Dokumentasi", scoreKey: "dokumentasi" },
  { id: "concept", label: "Konsep", chartLabel: "Konsep", scoreKey: "konsep" },
];

function average(values: number[]): number {
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function buildStudyCaseResult(studyCase: PracticeStudyCase, evaluations: PracticeAiSubmitResult[]): PracticeStudyCaseResult {
  const score = average(evaluations.map((evaluation) => evaluation.overallScore));
  const criteria: PracticeStudyCaseResultCriterion[] = scoreDefinitions.map((definition) => ({
    id: definition.id,
    label: definition.label,
    chartLabel: definition.chartLabel,
    score: average(evaluations.map((evaluation) => evaluation.aiScore[definition.scoreKey])),
  }));
  const rating = score >= 90 ? "Sangat Baik" : score >= 80 ? "Baik" : score >= 65 ? "Cukup" : "Perlu Ditingkatkan";

  return {
    category: studyCase.category,
    itemId: studyCase.itemId,
    level: evaluations[0].level,
    score,
    rating,
    feedback: evaluations.map((evaluation, index) => `${studyCase.questions[index].title}: ${evaluation.aiSuggestion}`).join("\n\n"),
    criteria,
  };
}

export default function PracticeSandbox({ studyCase }: PracticeSandboxProps) {
  const router = useRouter();

  const [activeIndex, setActiveIndex] = useState(0);

  const [codes, setCodes] = useState<Record<string, string>>(() => Object.fromEntries(studyCase.questions.map((question) => [question.id, question.starterCode])));

  const [terminalOutput, setTerminalOutput] = useState("");

  const [isRunning, setIsRunning] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isSubmitted, setIsSubmitted] = useState(false);

  const [completedQuestionIds, setCompletedQuestionIds] = useState<Set<string>>(new Set());

  const [isAgentOpen, setIsAgentOpen] = useState(false);

  const [isAgentExpanded, setIsAgentExpanded] = useState(false);

  const [wrongAttemptsByQuestion, setWrongAttemptsByQuestion] = useState<Record<string, number>>({});

  const [hintUsageByQuestion, setHintUsageByQuestion] = useState<Record<string, number>>({});

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "sandbox-ai-welcome",
      role: "bot",
      text: "Halo! Aku Kabi, siap membantumu mengerjakan studi kasus ini.",
    },
  ]);

  const workerRef = useRef<Worker | null>(null);

  const outputAccumulatorRef = useRef("");

  const runIdRef = useRef(0);

  // Bersihkan Worker dan timeout saat meninggalkan halaman.
  useEffect(() => {
    return () => {
      workerRef.current?.terminate();

      workerRef.current = null;
    };
  }, []);

  const activeQuestion: PracticeStudyCaseQuestion = studyCase.questions[activeIndex];

  if (!activeQuestion) {
    return null;
  }

  const currentCode = codes[activeQuestion.id] ?? activeQuestion.starterCode;

  // Tambahkan teks ke terminal.
  const appendTerminalOutput = (text: string) => {
    if (!text) return;

    setTerminalOutput((previous) => (previous ? `${previous}\n${text}` : text));
  };

  // Tambahkan output program yang akan diperiksa.
  const appendProgramOutput = (text: string) => {
    if (text === "") return;

    outputAccumulatorRef.current += outputAccumulatorRef.current.length > 0 ? `\n${text}` : text;

    appendTerminalOutput(text);
  };

  // Hentikan worker.
  const terminateWorker = () => {
    workerRef.current?.terminate();

    workerRef.current = null;
  };

  // Periksa output setelah program selesai.
  const finishExecution = (question: PracticeStudyCaseQuestion) => {
    setIsRunning(false);

    const actualOutput = normalizeOutput(outputAccumulatorRef.current);

    const expectedOutput = normalizeOutput(question.expectedOutput);

    if (actualOutput === expectedOutput) {
      setCompletedQuestionIds((previous) => {
        const next = new Set(previous);

        next.add(question.id);

        return next;
      });

      appendTerminalOutput("✓ Output sesuai dengan yang diharapkan.");
    } else {
      setCompletedQuestionIds((previous) => {
        const next = new Set(previous);

        next.delete(question.id);

        return next;
      });

      setWrongAttemptsByQuestion((previous) => ({
        ...previous,
        [question.id]: (previous[question.id] ?? 0) + 1,
      }));

      appendTerminalOutput("Output belum sesuai dengan yang diharapkan. Silakan periksa kembali kode program.");
    }
  };

  // Menangani pesan dari Python Worker dan JavaScript Worker.
  const handleWorkerMessage = (event: MessageEvent<WorkerResponse>, question: PracticeStudyCaseQuestion, runId: number) => {
    const message = event.data;

    // Abaikan pesan dari sesi eksekusi sebelumnya.
    if (message.runId !== runId) return;

    switch (message.type) {
      case "status": {
        appendTerminalOutput(message.text ?? "");

        break;
      }

      case "output": {
        appendProgramOutput(message.text ?? "");
        break;
      }

      case "stderr": {
        appendTerminalOutput(`Warning: ${message.text ?? ""}`);
        break;
      }

      case "error": {
        setIsRunning(false);

        setCompletedQuestionIds((previous) => {
          const next = new Set(previous);

          next.delete(question.id);

          return next;
        });

        setWrongAttemptsByQuestion((previous) => ({
          ...previous,
          [question.id]: (previous[question.id] ?? 0) + 1,
        }));

        appendTerminalOutput(`Error:\n${message.text ?? "Terjadi kesalahan."}`);
        terminateWorker();

        break;
      }

      case "done": {
        appendTerminalOutput(message.text ?? "Program selesai dijalankan.");

        finishExecution(question);
        terminateWorker();

        break;
      }
    }
  };

  // Buat worker sesuai bahasa pemrograman.
  const createWorker = (): Worker => {
    terminateWorker();

    const worker =
      studyCase.language === "python"
        ? new Worker(`/workers/python.worker.js?version=${pyodidePackage.version}`, { type: "module" })
        : new Worker(new URL("../../../workers/javascript.worker.ts", import.meta.url), { type: "module" });

    workerRef.current = worker;

    return worker;
  };

  // Tombol Uji Coba.
  const handleRun = () => {
    if (isRunning || isSubmitting || isSubmitted) return;

    const question = activeQuestion;

    setIsRunning(true);

    setTerminalOutput(`Menjalankan ${studyCase.filename}...`);

    outputAccumulatorRef.current = "";

    const runId = ++runIdRef.current;

    try {
      const worker = createWorker();

      worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        handleWorkerMessage(event, question, runId);
      };

      worker.onerror = (event) => {
        setIsRunning(false);

        setCompletedQuestionIds((previous) => {
          const next = new Set(previous);

          next.delete(question.id);

          return next;
        });

        setWrongAttemptsByQuestion((previous) => ({
          ...previous,
          [question.id]: (previous[question.id] ?? 0) + 1,
        }));

        appendTerminalOutput(`Worker Error: ${event.message}`);

        terminateWorker();
      };

      worker.postMessage({
        type: "run",
        runId,
        code: currentCode,
      });

    } catch (error) {
      setIsRunning(false);

      appendTerminalOutput(error instanceof Error ? error.message : String(error));

      setWrongAttemptsByQuestion((previous) => ({
        ...previous,
        [question.id]: (previous[question.id] ?? 0) + 1,
      }));

      terminateWorker();
    }
  };

  // Simpan perubahan kode.
  const handleCodeChange = (value: string) => {
    if (isSubmitted || isRunning || isSubmitting) return;

    setCodes((previous) => ({
      ...previous,
      [activeQuestion.id]: value,
    }));

    // Kode berubah, soal harus diuji ulang.
    setCompletedQuestionIds((previous) => {
      const next = new Set(previous);

      next.delete(activeQuestion.id);

      return next;
    });
  };

  // Navigasi soal.
  const handleStepChange = (index: number) => {
    if (isRunning || isSubmitting || isSubmitted) return;

    if (index < 0 || index >= studyCase.questions.length) {
      return;
    }

    setActiveIndex(index);

    setTerminalOutput("");

    outputAccumulatorRef.current = "";
  };

  // Submit jawaban.
  const handleSubmit = async () => {
    if (isRunning || isSubmitting || isSubmitted) return;

    setIsSubmitting(true);
    appendTerminalOutput("Mengirim jawaban untuk dinilai...");
    try {
      const evaluations: PracticeAiSubmitResult[] = [];
      for (const question of studyCase.questions) {
        evaluations.push(
          await practiceService.submitCode({
            soal: `${question.title}\n${question.description}`,
            expectedOutput: question.expectedOutput,
            studentCode: codes[question.id] ?? question.starterCode,
            hintUsage: hintUsageByQuestion[question.id] ?? 0,
          }),
        );
      }
      const result = buildStudyCaseResult(studyCase, evaluations);
      const submission: StoredPracticeStudyCaseResult = {
        ...result,
        submittedAt: new Date().toISOString(),
        completedQuestionIds: Array.from(completedQuestionIds),
      };
      const storageKey = `kabiru:practice-study-case-result:${studyCase.category}:${studyCase.itemId}`;

      try {
        window.sessionStorage.setItem(storageKey, JSON.stringify(submission));
      } catch {
        throw new Error("Hasil berhasil dinilai, tetapi tidak dapat disimpan pada sesi browser ini.");
      }

      setIsSubmitted(true);
      router.push(`/practice/${studyCase.category}/${encodeURIComponent(studyCase.itemId)}/study-case/result`);
    } catch (error) {
      appendTerminalOutput(`Gagal mengirim jawaban: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestHint = async (request: HintRequest): Promise<HintResult> => {
    const result = await mockRequestHint(request);
    setHintUsageByQuestion((previous) => ({
      ...previous,
      [request.questionId]: (previous[request.questionId] ?? 0) + 1,
    }));
    return result;
  };

  // Hasil Studi Kasus
  const handleSendMessage = (message: string) => {
    setChatMessages((previous) => [
      ...previous,
      { id: `sandbox-user-${Date.now()}`, role: "user", text: message },
      {
        id: `sandbox-ai-${Date.now()}`,
        role: "bot",
        text: "Coba periksa kembali instruksi soal dan terminal. Kamu bisa meminta hint bila petunjuk untuk soal ini sudah terbuka.",
      },
    ]);
  };

  const agentPanel = (
    <AIAgent
      questionId={activeQuestion.id}
      questionType="fill_blank"
      questionContext={`${activeQuestion.title}: ${activeQuestion.description}`}
      status={getMockStatus(wrongAttemptsByQuestion[activeQuestion.id] ?? 0, isSubmitted || completedQuestionIds.has(activeQuestion.id))}
      isSubmitting={isRunning || isSubmitting}
      onRequestHint={handleRequestHint}
      isOpen={isAgentOpen}
      onClose={() => {
        setIsAgentOpen(false);
        setIsAgentExpanded(false);
      }}
      isExpanded={isAgentExpanded}
      onToggleExpand={() => setIsAgentExpanded((previous) => !previous)}
      chatMessages={chatMessages}
      onSendMessage={handleSendMessage}
    />
  );

  return (
    <div className="mx-auto flex min-h-[calc(100vh-81px)] max-w-[1440px] flex-col">
      <div className="flex flex-1 flex-col xl:flex-row">
        {isAgentOpen && !isAgentExpanded && (
          <aside className="w-full shrink-0 px-5 pt-10 xl:w-[352px] xl:pb-6 xl:pl-8 xl:pr-5 xl:pt-[47px]">
            <div className="h-[500px] max-h-[calc(100vh-140px)] w-full">{agentPanel}</div>
          </aside>
        )}

        <main className={`min-w-0 flex-1 px-5 pb-6 pt-10 xl:pb-6 xl:pr-[52px] xl:pt-[47px] ${isAgentOpen ? "xl:pl-0" : "xl:pl-[63px]"}`}>
          {/* Header */}
          <SandboxHeader
            category={studyCase.category}
            itemId={studyCase.itemId}
            moduleLabel={studyCase.moduleLabel}
            title={studyCase.title}
            description={studyCase.description}
            isSubmitted={isSubmitted}
          />

          {/* Panel Soal dan Editor */}
          <div className="mt-10 grid min-w-0 grid-cols-1 items-stretch gap-8 lg:grid-cols-[331px_minmax(0,1fr)] lg:gap-[38px]">
            {/* Panel Soal */}
            <SandboxQuestionPanel questions={studyCase.questions} activeIndex={activeIndex} onStepChange={handleStepChange} disabled={isRunning || isSubmitting || isSubmitted} />

            {/* Editor dan Terminal */}
            <section className="flex h-[476px] min-w-0 flex-col">
              {/* Code Editor */}
              <div className="flex h-[279px] shrink-0 flex-col overflow-hidden rounded-t-[5px] bg-[#0D1117]">
                <SandboxEditorToolbar language={studyCase.language} filename={studyCase.filename} />

                <div className="min-h-0 flex-1">
                  <SandboxCodeEditor language={studyCase.language} value={currentCode} onChange={handleCodeChange} readOnly={isSubmitted || isRunning || isSubmitting} />
                </div>
              </div>

              {/* Terminal */}
              <SandboxTerminal language={studyCase.language} output={terminalOutput} isRunning={isRunning} />
            </section>
          </div>

          {/* Tombol Aksi */}
          <SandboxActions isRunning={isRunning} isSubmitting={isSubmitting} isSubmitted={isSubmitted} onRun={handleRun} onSubmit={handleSubmit} />
        </main>
      </div>

      {/* Footer */}
      {isAgentExpanded && isAgentOpen && <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm" onClick={() => setIsAgentExpanded(false)} aria-hidden="true" />}

      {isAgentExpanded && isAgentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="h-[90vh] w-full max-w-5xl rounded-2xl shadow-2xl">{agentPanel}</div>
        </div>
      )}

      <footer className="flex h-[100px] shrink-0 items-end border-t border-[#D4D4D8] bg-white px-8 pb-2 md:h-[132px] md:px-12">
        <button
          type="button"
          onClick={() => setIsAgentOpen((previous) => !previous)}
          aria-label={isAgentOpen ? "Tutup asisten AI" : "Buka asisten AI"}
          className="flex h-[84px] w-[99px] items-center justify-center rounded-full transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-active md:h-[116px]"
        >
          <Image src="/icons/Kabi.svg" alt="" width={80} height={80} className="shrink-0" />
        </button>
      </footer>
    </div>
  );
}
