interface JavaScriptWorkerRequest {
  type: "run";
  runId: number;
  code: string;
}

interface JavaScriptWorkerResponse {
  type: "status" | "output" | "stderr" | "error" | "done";
  runId: number;
  text?: string;
}

interface WorkerScope {
  onmessage: ((event: MessageEvent<JavaScriptWorkerRequest>) => void) | null;
  postMessage: (message: JavaScriptWorkerResponse) => void;
}

const workerScope = self as unknown as WorkerScope;

function formatValue(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (value === undefined) {
    return "undefined";
  }

  if (value === null) {
    return "null";
  }

  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

workerScope.onmessage = async (event) => {
  const { runId, code } = event.data;

  const send = (type: JavaScriptWorkerResponse["type"], text?: string) => {
    workerScope.postMessage({
      type,
      runId,
      text,
    });
  };

  try {
    send("status", "Menyiapkan JavaScript Worker...");

    const write = (type: "output" | "stderr", values: unknown[]) => {
      send(type, values.map(formatValue).join(" "));
    };

    // console khusus yang diarahkan ke terminal Sandbox.
    const sandboxConsole = {
      log: (...values: unknown[]) => write("output", values),
      info: (...values: unknown[]) => write("output", values),
      debug: (...values: unknown[]) => write("output", values),
      warn: (...values: unknown[]) => write("stderr", values),
      error: (...values: unknown[]) => write("stderr", values),
    };

    send("status", "Menjalankan program JavaScript...");

    // AsyncFunction mendukung top-level await.
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor as new (...args: string[]) => (...args: unknown[]) => Promise<unknown>;

    const execute = new AsyncFunction("console", code);

    const result = await execute(sandboxConsole);

    if (result !== undefined) {
      write("output", [result]);
    }

    send("done", "Program selesai dijalankan.");
  } catch (error) {
    send("error", error instanceof Error ? (error.stack ?? error.message) : String(error));
  }
};
