import { loadPyodide, version } from "pyodide";

interface PythonWorkerRequest {
  type: "run";
  runId: number;
  code: string;
}

interface PythonWorkerResponse {
  type: "status" | "output" | "stderr" | "error" | "done";
  runId: number;
  text?: string;
}

interface WorkerScope {
  onmessage: ((event: MessageEvent<PythonWorkerRequest>) => void) | null;
  postMessage: (message: PythonWorkerResponse) => void;
}

const workerScope = self as unknown as WorkerScope;

let pyodidePromise: ReturnType<typeof loadPyodide> | null = null;

async function getPyodide() {
  if (!pyodidePromise) {
    pyodidePromise = loadPyodide({
      indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full/`,
    });
  }

  return pyodidePromise;
}

workerScope.onmessage = async (event) => {
  const { runId, code } = event.data;

  const send = (type: PythonWorkerResponse["type"], text?: string) => {
    workerScope.postMessage({
      type,
      runId,
      text,
    });
  };

  try {
    send("status", "Menyiapkan runtime Python...");

    const pyodide = await getPyodide();

    // Mengirim hasil print() ke terminal.
    pyodide.setStdout({
      batched: (text: string) => {
        send("output", text);
      },
    });

    // Mengirim pesan stderr tanpa menganggapnya sebagai
    // kegagalan eksekusi secara otomatis.
    pyodide.setStderr({
      batched: (text: string) => {
        send("stderr", text);
      },
    });

    // Input interaktif belum diaktifkan.
    pyodide.setStdin({
      error: true,
    });

    send("status", "Menjalankan program Python...");

    const result = await pyodide.runPythonAsync(code);

    if (result !== undefined && result !== null) {
      send("output", String(result));

      // Membebaskan PyProxy jika hasilnya merupakan proxy.
      if (typeof result === "object" && result !== null && "destroy" in result && typeof result.destroy === "function") {
        result.destroy();
      }
    }

    send("done", "Program selesai dijalankan.");
  } catch (error) {
    send("error", error instanceof Error ? (error.stack ?? error.message) : String(error));
  }
};
