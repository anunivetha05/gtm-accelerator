"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";

type Prompt = {
  id: string;
  name: string;
  category: "foundation" | "gtm";
  description?: string;
  content: string;
};

export default function NewPromptPage() {
  const router = useRouter();
  const [draftName, setDraftName] = useState("");
  const [draftCategory, setDraftCategory] = useState<"foundation" | "gtm">("foundation");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftCreateContent, setDraftCreateContent] = useState("");

  function saveCreate() {
    // For now, this just creates the prompt locally
    // You may want to add API integration here
    const newPrompt: Prompt = {
      id: crypto.randomUUID(),
      name: draftName,
      category: draftCategory,
      description: draftDescription,
      content: draftCreateContent
    };

    // Redirect back to prompt library after creating
    router.push("/prompts");
  }

  return (
    <div className="flex min-h-screen bg-[#0F172A]">
      <Sidebar />
      <div className="flex-1 ml-[280px] p-8 max-w-3xl">
        <h1 className="text-3xl font-bold text-white mb-6">Add New Prompt</h1>

        <div className="p-6 bg-[rgba(30,41,59,0.8)] border border-[rgba(255,255,255,0.1)] rounded-xl">
          <h2 className="text-xl font-semibold text-white mb-4">Create New Prompt</h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Prompt Name"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              className="w-full px-4 py-2 bg-[rgba(15,23,42,0.8)] border border-[rgba(148,163,184,0.3)] rounded-lg text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#14B8A6]"
            />
            <select
              value={draftCategory}
              onChange={(e) => setDraftCategory(e.target.value as "foundation" | "gtm")}
              className="w-full px-4 py-2 bg-[rgba(15,23,42,0.8)] border border-[rgba(148,163,184,0.3)] rounded-lg text-white focus:outline-none focus:border-[#14B8A6]"
            >
              <option value="foundation">Foundation</option>
              <option value="gtm">GTM</option>
            </select>
            <input
              type="text"
              placeholder="Description (optional)"
              value={draftDescription}
              onChange={(e) => setDraftDescription(e.target.value)}
              className="w-full px-4 py-2 bg-[rgba(15,23,42,0.8)] border border-[rgba(148,163,184,0.3)] rounded-lg text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#14B8A6]"
            />
            <textarea
              placeholder="Prompt Content"
              value={draftCreateContent}
              onChange={(e) => setDraftCreateContent(e.target.value)}
              rows={12}
              className="w-full px-4 py-2 bg-[rgba(15,23,42,0.8)] border border-[rgba(148,163,184,0.3)] rounded-lg text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#14B8A6] font-mono text-sm"
            />
            <div className="flex gap-2">
              <button
                onClick={saveCreate}
                className="px-4 py-2 bg-[#14B8A6] text-white font-semibold rounded-lg hover:bg-[#0D9488] transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => router.push("/prompts")}
                className="px-4 py-2 bg-[rgba(148,163,184,0.2)] text-white font-semibold rounded-lg hover:bg-[rgba(148,163,184,0.3)] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}