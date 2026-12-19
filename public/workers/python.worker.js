const pyodideVersion = new URL(import.meta.url).searchParams.get("version");

let pyodidePromise;

async function getPyodide() {
  if (!pyodideVersion) {
    throw new Error("Versi runtime Python tidak tersedia.");
  }

  if (!pyodidePromise) {
    const indexURL = `https://cdn.jsdelivr.net/pyodide/v${pyodideVersion}/full/`;
    const { loadPyodide } = await import(`${indexURL}pyodide.mjs`);
    pyodidePromise = loadPyodide({ indexURL });
  }

  return pyodidePromise;
}

self.onmessage = async (event) => {
  const { runId, code } = event.data;
  const send = (type, text) => self.postMessage({ type, runId, text });

  try {
    send("status", "Menyiapkan runtime Python...");

    const pyodide = await getPyodide();

    pyodide.setStdout({
      batched: (text) => send("output", text),
    });
    pyodide.setStderr({
      batched: (text) => send("stderr", text),
    });
    pyodide.setStdin({ error: true });

    send("status", "Menjalankan program Python...");

    const result = await pyodide.runPythonAsync(code);

    if (result !== undefined && result !== null) {
      send("output", String(result));

      if (typeof result === "object" && result !== null && "destroy" in result && typeof result.destroy === "function") {
        result.destroy();
      }
    }

    send("done", "Program selesai dijalankan.");
  } catch (error) {
    send("error", error instanceof Error ? (error.stack ?? error.message) : String(error));
  }
};
