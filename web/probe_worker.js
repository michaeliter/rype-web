// Measures how much wasm memory this browser lets one instance grow to, by growing a
// throwaway Memory in 256 MB steps until the browser refuses. The answer sizes the batches
// (rype needs ~5.6 bytes of heap per input byte) and decides whether a minimap2 index part
// (~3 GiB loaded) can fit at all. Runs in its own worker so the pages are released when the
// page terminates it. Also reports two capabilities only a worker can see: OPFS synchronous
// access handles (every RYpe worker reads and writes through them) and wasm SIMD (the
// minimap2 build uses it). Posts { bytes, syncAccess, simd }.
const PAGE = 65536, STEP = 4096; // 256 MB
let mem = null;
for (const max of [65536, 32768, 16384]) { try { mem = new WebAssembly.Memory({ initial: 0, maximum: max }); break; } catch {} }
let pages = mem ? mem.buffer.byteLength / PAGE : 0;
if (mem) for (;;) { try { mem.grow(STEP); pages += STEP; } catch { break; } }
const syncAccess = typeof FileSystemFileHandle !== 'undefined' && 'createSyncAccessHandle' in FileSystemFileHandle.prototype;
// A module with one v128 instruction (from wasm-feature-detect): validates only where SIMD is supported.
const simd = WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));
self.postMessage({ bytes: pages * PAGE, syncAccess, simd });
