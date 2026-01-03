"use client";

import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";

type Prompt = {
  id: string;
  name: string;
  category: "foundation" | "gtm";
  description?: string;
  content: string;
};

export default function PromptLibraryPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedPromptId, setExpandedPromptId] = useState<string | null>(null);
  const [isEditingId, setIsEditingId] = useState<string | null>(null);
  const [draftContent, setDraftContent] = useState("");

  useEffect(() => {
    fetchPrompts();
  }, []);

  async function fetchPrompts() {
    try {
      const res = await fetch("/api/generate");
      if (!res.ok) throw new Error("Failed to fetch prompts");
      const data = await res.json();
      setPrompts(data);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch prompts";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  const foundationPrompts = prompts.filter(p => p.category === "foundation");
  const gtmPrompts = prompts.filter(p => p.category === "gtm");

  function startEdit(prompt: Prompt) {
    setIsEditingId(prompt.id);
    setDraftContent(prompt.content);
  }

  function saveEdit(promptId: string) {
    setPrompts(prev =>
      prev.map(p =>
        p.id === promptId ? { ...p, content: draftContent } : p
      )
    );
    setIsEditingId(null);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#0F172A]">
        <Sidebar />
        <div className="flex-1 ml-[280px] p-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-[#14B8A6] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <div className="text-[#94A3B8] text-lg">Loading prompts…</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-[#0F172A]">
        <Sidebar />
        <div className="flex-1 ml-[280px] p-8 flex items-center justify-center">
          <div className="bg-[rgba(239,68,68,0.1)] border border-[#EF4444] rounded-xl p-6 text-center max-w-md">
            <div className="text-[#EF4444] text-lg font-semibold mb-2">Error</div>
            <div className="text-[#94A3B8]">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0F172A]">
      <Sidebar />
      <div className="flex-1 ml-[280px] p-8 max-w-5xl mx-auto animate-fade-in">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Prompt Library</h1>
          <p className="text-[#94A3B8] text-sm">Browse and manage your prompt templates</p>
        </div>

        {/* Foundation Prompts */}
        {foundationPrompts.length > 0 && (
          <div className="mb-10">
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center space-x-2">
              <span className="w-1 h-6 bg-gradient-to-b from-[#14B8A6] to-[#0D9488] rounded-full"></span>
              <span>Foundation Prompts</span>
            </h2>
            <div className="space-y-3">
              {foundationPrompts.map((prompt) => (
                <div
                  key={prompt.id}
                  className="bg-[rgba(30,41,59,0.8)] border border-[rgba(255,255,255,0.1)] rounded-xl p-5 hover:border-[rgba(20,184,166,0.5)] transition-all duration-300 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">{prompt.name}</h3>
                      {prompt.description && (
                        <p className="text-sm text-[#94A3B8]">{prompt.description}</p>
                      )}
                    </div>
                    <button
                      onClick={() => setExpandedPromptId(expandedPromptId === prompt.id ? null : prompt.id)}
                      className="ml-4 p-2 hover:bg-[rgba(148,163,184,0.1)] rounded-lg transition-colors"
                    >
                      <svg
                        className={`w-5 h-5 text-[#94A3B8] transition-transform ${expandedPromptId === prompt.id ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                  {expandedPromptId === prompt.id && (
                    <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.1)]">
                      {isEditingId === prompt.id ? (
                        <div>
                          <textarea
                            className="w-full min-h-[200px] p-3 bg-[rgba(15,23,42,0.8)] border border-[rgba(148,163,184,0.3)] rounded-lg text-white text-sm focus:outline-none focus:border-[#14B8A6]"
                            value={draftContent}
                            onChange={(e) => setDraftContent(e.target.value)}
                          />
                          <div className="flex space-x-2 mt-3">
                            <button
                              onClick={() => saveEdit(prompt.id)}
                              className="px-4 py-2 bg-[#14B8A6] text-white rounded-lg hover:bg-[#0D9488] transition-colors text-sm"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setIsEditingId(null)}
                              className="px-4 py-2 bg-[rgba(148,163,184,0.2)] text-[#94A3B8] rounded-lg hover:bg-[rgba(148,163,184,0.3)] transition-colors text-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <pre className="whitespace-pre-wrap text-sm text-[#E2E8F0] bg-[rgba(15,23,42,0.5)] p-4 rounded-lg border border-[rgba(255,255,255,0.05)]">
                            {prompt.content}
                          </pre>
                          <button
                            onClick={() => startEdit(prompt)}
                            className="mt-3 px-4 py-2 bg-[rgba(148,163,184,0.2)] text-[#94A3B8] rounded-lg hover:bg-[rgba(148,163,184,0.3)] transition-colors text-sm"
                          >
                            Edit
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GTM Prompts */}
        {gtmPrompts.length > 0 && (
          <div>
            <h2 className="text-2xl font-semibold text-white mb-4 flex items-center space-x-2">
              <span className="w-1 h-6 bg-gradient-to-b from-[#F97316] to-[#EF4444] rounded-full"></span>
              <span>GTM Prompts</span>
            </h2>
            <div className="space-y-3">
              {gtmPrompts.map((prompt) => (
                <div
                  key={prompt.id}
                  className="bg-[rgba(30,41,59,0.8)] border border-[rgba(255,255,255,0.1)] rounded-xl p-5 hover:border-[rgba(20,184,166,0.5)] transition-all duration-300 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">{prompt.name}</h3>
                      {prompt.description && (
                        <p className="text-sm text-[#94A3B8]">{prompt.description}</p>
                      )}
                    </div>
                    <button
                      onClick={() => setExpandedPromptId(expandedPromptId === prompt.id ? null : prompt.id)}
                      className="ml-4 p-2 hover:bg-[rgba(148,163,184,0.1)] rounded-lg transition-colors"
                    >
                      <svg
                        className={`w-5 h-5 text-[#94A3B8] transition-transform ${expandedPromptId === prompt.id ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                  {expandedPromptId === prompt.id && (
                    <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.1)]">
                      {isEditingId === prompt.id ? (
                        <div>
                          <textarea
                            className="w-full min-h-[200px] p-3 bg-[rgba(15,23,42,0.8)] border border-[rgba(148,163,184,0.3)] rounded-lg text-white text-sm focus:outline-none focus:border-[#14B8A6]"
                            value={draftContent}
                            onChange={(e) => setDraftContent(e.target.value)}
                          />
                          <div className="flex space-x-2 mt-3">
                            <button
                              onClick={() => saveEdit(prompt.id)}
                              className="px-4 py-2 bg-[#14B8A6] text-white rounded-lg hover:bg-[#0D9488] transition-colors text-sm"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setIsEditingId(null)}
                              className="px-4 py-2 bg-[rgba(148,163,184,0.2)] text-[#94A3B8] rounded-lg hover:bg-[rgba(148,163,184,0.3)] transition-colors text-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <pre className="whitespace-pre-wrap text-sm text-[#E2E8F0] bg-[rgba(15,23,42,0.5)] p-4 rounded-lg border border-[rgba(255,255,255,0.05)]">
                            {prompt.content}
                          </pre>
                          <button
                            onClick={() => startEdit(prompt)}
                            className="mt-3 px-4 py-2 bg-[rgba(148,163,184,0.2)] text-[#94A3B8] rounded-lg hover:bg-[rgba(148,163,184,0.3)] transition-colors text-sm"
                          >
                            Edit
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}