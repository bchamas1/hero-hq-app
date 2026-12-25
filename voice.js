// Turns recorded speech into text on this device. The audio is never uploaded.
import { pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
let ready;
const load = () => ready ??= pipeline('automatic-speech-recognition', 'onnx-community/whisper-tiny.en', {
  revision: '794207fec2761281fe63a23a94b7e9f53a4efbc1', dtype: 'q8', device: 'wasm',
  progress_callback: p => { if (p.status === 'progress' && p.total > 1e6) postMessage({ type: 'progress', file: p.file, loaded: p.loaded, total: p.total }); },
}).catch(e => { ready = undefined; throw e; });
onmessage = async ({ data }) => {
  try {
    const asr = await load();
    if (!data.audio) return postMessage({ type: 'ready' });
    const out = await asr(data.audio);
    postMessage({ type: 'text', id: data.id, text: out.text });
  } catch (e) { postMessage({ type: 'error', id: data.id, message: String(e?.message || e).slice(0, 200) }); }
};
