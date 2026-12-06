import { WASI, WASIProcExit, File, OpenFile, PreopenDirectory, ConsoleStdout } from "./index.js";

self.onmessage = async ({ data }) => {
    try {
        const response = await fetch(`wasm/${encodeURIComponent(data.program)}.wasm`);
        if (!response.ok) throw Error("Could not load the program.");

        const bytes = await response.arrayBuffer();
        const encoder = new TextEncoder();
        const input = data.input ? data.input + (data.input.endsWith("\n") ? "" : "\n") : "";
        const stdin = new File(encoder.encode(input));
        const stdout = ConsoleStdout.lineBuffered((text) => self.postMessage({ type: "output", text: `${text}\n` }));
        const stderr = ConsoleStdout.lineBuffered((text) => self.postMessage({ type: "output", text: `${text}\n` }));
        const workingDirectory = new PreopenDirectory(".", new Map());
        const wasi = new WASI(["program"], [], [new OpenFile(stdin), stdout, stderr, workingDirectory]);
        const module = await WebAssembly.compile(bytes);
        const instance = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: wasi.wasiImport });

        try {
            wasi.start(instance);
        } catch (error) {
            if (!(error instanceof WASIProcExit)) throw error;
        }
        self.postMessage({ type: "done", message: "Finished. Files created by this run are temporary." });
    } catch (error) {
        self.postMessage({ type: "done", message: `Could not run program: ${error.message}` });
    }
};
