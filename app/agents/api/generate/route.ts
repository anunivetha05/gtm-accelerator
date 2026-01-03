// app/lib/promptLibrary.ts

type Prompt = {
    id: string;
    content: string;
  };
  
  const PROMPTS: Prompt[] = [
    {
      id: "research",
      content: "You are an expert Product Strategy & Documentation Assistant."
    },
    {
      id: "readme",
      content: "You are a senior product manager writing a FUNCTIONAL README."
    }
  ];
  
  export function getPrompt(id: string) {
    return PROMPTS.find(p => p.id === id) || null;
  }