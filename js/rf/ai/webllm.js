import { CDN } from '../core/site.js';

const MODEL = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC';

export function hasWebGPU() {
  return typeof navigator !== 'undefined' && Boolean(navigator.gpu);
}

let enginePromise = null;

export async function loadWebLlm({ onProgress } = {}) {
  if (!hasWebGPU()) throw new Error('webgpu_unavailable');
  if (!enginePromise) {
    enginePromise = import(CDN.webllm).then(async (mod) => {
      const { CreateMLCEngine } = mod;
      return CreateMLCEngine(MODEL, {
        initProgressCallback: (report) => onProgress?.(report)
      });
    });
  }
  return enginePromise;
}

export async function generateGroundedAnswer(engine, prompt, { maxTokens = 512 } = {}) {
  const completion = await engine.chat.completions.create({
    messages: [
      { role: 'system', content: 'Follow the instructions in the user message. Stay grounded in the provided context.' },
      { role: 'user', content: prompt }
    ],
    max_tokens: maxTokens,
    temperature: 0.2
  });
  return completion?.choices?.[0]?.message?.content?.trim() || '';
}

export { MODEL as WEBLLM_MODEL };
