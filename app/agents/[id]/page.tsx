"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  getAgentById,
  updateAgent,
  Agent,
} from "../../lib/agentStore";
import Sidebar from "../../components/Sidebar";

type DocType = "research" | "product_spec" | "readme";

export default function AgentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const agentId = params.id as string;

  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState<DocType | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Edit states
  const [editing, setEditing] = useState<DocType | null>(null);
  const [editContent, setEditContent] = useState<string>("");

  // ---------------------------
  // Load agent on mount
  // ---------------------------
  useEffect(() => {
    const found = getAgentById(agentId);
    setAgent(found ?? null);
  }, [agentId]);

  // ---------------------------
  // Download functions
  // ---------------------------
  function downloadDocument(content: string, filename: string) {
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadAll() {
    if (!agent) return;

    const allContent = `# ${agent.name} - Complete Documentation

## Functional README
${agent.readme}

${agent.research ? `## Research & Problem Solving
${agent.research}

` : ""}${agent.product_spec ? `## Product Specification
${agent.product_spec}
` : ""}`;

    downloadDocument(
      allContent,
      `${agent.name.replace(/\s+/g, "-")}-complete-docs.txt`
    );
  }

  // ---------------------------
  // Delete functions
  // ---------------------------
  function deleteOutput(docType: "research" | "product_spec") {
    if (!agent) return;

    const confirmDelete = confirm(
      `Are you sure you want to delete the ${docType === "research" ? "Research" : "Product Specification"}? This cannot be undone.`
    );

    if (!confirmDelete) return;

    updateAgent(agent.id, {
      [docType]: "",
    });

    setAgent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [docType]: "",
      };
    });
  }

  // ---------------------------
  // Start editing
  // ---------------------------
  function startEdit(docType: DocType) {
    if (!agent) return;
    
    let content = "";
    if (docType === "readme") {
      content = agent.readme;
    } else if (docType === "research") {
      content = agent.research || "";
    } else if (docType === "product_spec") {
      content = agent.product_spec || "";
    }
    
    setEditContent(content);
    setEditing(docType);
  }

  // ---------------------------
  // Cancel editing
  // ---------------------------
  function cancelEdit() {
    setEditing(null);
    setEditContent("");
  }

  // ---------------------------
  // Save edited content
  // ---------------------------
  function saveEdit() {
    if (!agent || !editing) return;

    const updates: Partial<Agent> = {};
    if (editing === "readme") {
      updates.readme = editContent;
    } else if (editing === "research") {
      updates.research = editContent;
    } else if (editing === "product_spec") {
      updates.product_spec = editContent;
    }

    updateAgent(agent.id, updates);
    setAgent((prev) => {
      if (!prev) return prev;
      return { ...prev, ...updates };
    });
    
    setEditing(null);
    setEditContent("");
  }

  // ---------------------------
  // Generate document
  // ---------------------------
  async function generate(docType: DocType) {
    if (!agent) return;

    setLoading(docType);
    setError(null);

    try {
      const res = await fetch("/api/agents/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentData: {
            name: agent.name,
            readme: agent.readme || "",
            description: agent.description || "",
          },
          docType,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Generation failed");
      }

      // Persist to localStorage
      updateAgent(agent.id, {
        [docType]: data.output,
      });

      // Update local state
      setAgent((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          [docType]: data.output,
        };
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Something went wrong";
      setError(errorMessage);
    } finally {
      setLoading(null);
    }
  }

  // ---------------------------
  // Loading / Not Found states
  // ---------------------------
  if (!agent) {
    return (
      <div className="flex min-h-screen bg-[#0F172A]">
        <Sidebar />
        <div className="flex-1 ml-[280px] p-8 text-[#94A3B8]">
          Agent not found.
        </div>
      </div>
    );
  }

  // ---------------------------
  // UI
  // ---------------------------
  return (
    <div className="flex min-h-screen bg-[#0F172A]">
      <Sidebar />
      <div className="flex-1 ml-[280px] p-8 max-w-5xl space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          {/* Left: New Agent Button */}
          <button
            onClick={() => router.push("/agents/new")}
            className="px-6 py-3 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:scale-105 transform duration-200 flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>New Agent</span>
          </button>

          {/* Center: Agent Name */}
          <div className="flex-1 text-center">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#F97316] to-[#EF4444] bg-clip-text text-transparent">
              {agent.name}
            </h1>
            <p className="text-sm text-[#94A3B8] mt-1">
              Created {new Date(agent.createdAt).toLocaleDateString()}
            </p>
          </div>

          {/* Right: Download All Button */}
          <button
            onClick={downloadAll}
            className="px-6 py-3 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:scale-105 transform duration-200 flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Download All</span>
          </button>
        </div>

        {/* Functional README */}
        <section className="bg-[rgba(30,41,59,0.8)] border border-[rgba(255,255,255,0.1)] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold bg-gradient-to-r from-[#F97316] to-[#EF4444] bg-clip-text text-transparent">
              Functional README
            </h2>
            <div className="flex gap-2">
              {editing === "readme" ? (
                <>
                  <button
                    onClick={saveEdit}
                    className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="px-4 py-2 bg-[rgba(148,163,184,0.2)] text-white font-semibold rounded-lg hover:bg-[rgba(148,163,184,0.3)] transition-colors text-sm"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => downloadDocument(agent.readme, `${agent.name}-README.txt`)}
                    className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                  >
                    Download
                  </button>
                  <button
                    onClick={() => startEdit("readme")}
                    className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => generate("readme")}
                    disabled={loading !== null}
                    className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading === "readme" ? "Generating..." : "Regenerate"}
                  </button>
                </>
              )}
            </div>
          </div>

          {editing === "readme" ? (
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full border border-[rgba(148,163,184,0.3)] p-4 text-sm font-mono min-h-[300px] rounded-lg bg-[rgba(15,23,42,0.8)] text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#14B8A6]"
            />
          ) : (
            <pre className="bg-[rgba(15,23,42,0.8)] border border-[rgba(148,163,184,0.2)] p-4 text-sm whitespace-pre-wrap rounded-lg text-[#E2E8F0]">
              {agent.readme}
            </pre>
          )}
        </section>

        {/* Research */}
        <section className="bg-[rgba(30,41,59,0.8)] border border-[rgba(255,255,255,0.1)] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold bg-gradient-to-r from-[#F97316] to-[#EF4444] bg-clip-text text-transparent">
              Research & Problem Solving
            </h2>
            <div className="flex gap-2">
              {editing === "research" ? (
                <>
                  <button
                    onClick={saveEdit}
                    className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="px-4 py-2 bg-[rgba(148,163,184,0.2)] text-white font-semibold rounded-lg hover:bg-[rgba(148,163,184,0.3)] transition-colors text-sm"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  {agent.research && (
                    <>
                      <button
                        onClick={() => downloadDocument(agent.research!, `${agent.name}-Research.txt`)}
                        className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                      >
                        Download
                      </button>
                      <button
                        onClick={() => startEdit("research")}
                        className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteOutput("research")}
                        className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                      >
                        Delete
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => generate("research")}
                    disabled={loading !== null}
                    className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading === "research" ? "Generating..." : agent.research ? "Regenerate" : "Generate"}
                  </button>
                </>
              )}
            </div>
          </div>

          {editing === "research" ? (
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full border border-[rgba(148,163,184,0.3)] p-4 text-sm font-mono min-h-[300px] rounded-lg bg-[rgba(15,23,42,0.8)] text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#14B8A6]"
            />
          ) : agent.research ? (
            <pre className="bg-[rgba(15,23,42,0.8)] border border-[rgba(148,163,184,0.2)] p-4 text-sm whitespace-pre-wrap rounded-lg text-[#E2E8F0]">
              {agent.research}
            </pre>
          ) : (
            <p className="text-sm text-[#94A3B8]">
              No research generated yet.
            </p>
          )}
        </section>

        {/* Product Spec */}
        <section className="bg-[rgba(30,41,59,0.8)] border border-[rgba(255,255,255,0.1)] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold bg-gradient-to-r from-[#F97316] to-[#EF4444] bg-clip-text text-transparent">
              Product Specification
            </h2>
            <div className="flex gap-2">
              {editing === "product_spec" ? (
                <>
                  <button
                    onClick={saveEdit}
                    className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="px-4 py-2 bg-[rgba(148,163,184,0.2)] text-white font-semibold rounded-lg hover:bg-[rgba(148,163,184,0.3)] transition-colors text-sm"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  {agent.product_spec && (
                    <>
                      <button
                        onClick={() => downloadDocument(agent.product_spec!, `${agent.name}-ProductSpec.txt`)}
                        className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                      >
                        Download
                      </button>
                      <button
                        onClick={() => startEdit("product_spec")}
                        className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteOutput("product_spec")}
                        className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm"
                      >
                        Delete
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => generate("product_spec")}
                    disabled={loading !== null}
                    className="px-4 py-2 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading === "product_spec" ? "Generating..." : agent.product_spec ? "Regenerate" : "Generate"}
                  </button>
                </>
              )}
            </div>
          </div>

          {editing === "product_spec" ? (
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full border border-[rgba(148,163,184,0.3)] p-4 text-sm font-mono min-h-[300px] rounded-lg bg-[rgba(15,23,42,0.8)] text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#14B8A6]"
            />
          ) : agent.product_spec ? (
            <pre className="bg-[rgba(15,23,42,0.8)] border border-[rgba(148,163,184,0.2)] p-4 text-sm whitespace-pre-wrap rounded-lg text-[#E2E8F0]">
              {agent.product_spec}
            </pre>
          ) : (
            <p className="text-sm text-[#94A3B8]">
              No product specification generated yet.
            </p>
          )}
        </section>

        {/* Error */}
        {error && (
          <div className="p-4 border border-[rgba(239,68,68,0.3)] bg-[rgba(239,68,68,0.2)] text-[#EF4444] text-sm rounded-lg">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}