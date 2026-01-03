// app/lib/promptLibrary.ts

export function getPrompt(id: string) {
    const prompts = {
      research: "You are an expert Product Strategy & Documentation Assistant...",
      readme: "You are a senior product manager writing a FUNCTIONAL README...",
    };
  
    return prompts[id as keyof typeof prompts] || null;
  }