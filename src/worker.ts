import { pipeline, env } from '@huggingface/transformers';

// Skip local model check since we are running in browser
env.allowLocalModels = false;
// Since we want this offline, we'll download models to browser cache
// But it works offline once cached. To ensure it doesn't fail if we are totally offline,
// we could set some options, but standard pipeline caching handles it.

class PipelineSingleton {
  static task = 'text2text-generation';
  static model = 'Xenova/LaMini-Flan-T5-77M';
  static instance: any | null = null; // eslint-disable-line @typescript-eslint/no-explicit-any

  static async getInstance(progress_callback: (progress: any) => void) { // eslint-disable-line @typescript-eslint/no-explicit-any
    if (this.instance === null) {
      // @ts-expect-error - pipeline types can be complex in early v4
      this.instance = await pipeline(this.task, this.model, { 
        progress_callback 
      });
    }
    return this.instance;
  }
}

// Listen for messages from the main thread
self.addEventListener('message', async (event) => {
  const { id, text, type } = event.data;
  
  if (type === 'generate') {
    try {
      // Initialize pipeline, sending progress updates to main thread
      const generator = await PipelineSingleton.getInstance((x: { status: string; progress?: number }) => {
        self.postMessage({ type: 'progress', data: x });
      });

      // Simple prompt formatting for instructions
      const prompt = `Instruction: You are an intelligent assistant for users in low-connectivity regions. Answer the following user request concisely and helpfully.\n\nUser request: ${text}\n\nResponse:`;

      // Generate text
      const messages = await generator(prompt, {
        max_new_tokens: 150,
        temperature: 0.7,
        do_sample: true,
      });

      const responseText = messages[0].generated_text.replace(prompt, '').trim();

      // Send output back
      self.postMessage({
        id,
        type: 'complete',
        data: responseText,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      self.postMessage({
        id,
        type: 'error',
        error: errorMessage
      });
    }
  }
});
