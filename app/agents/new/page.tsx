"use client";

import { useState } from "react";
import { useAgents } from "../../context/AgentContext";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";

/* --------------------------------
   Upload Box (README / Website Copy)
--------------------------------- */
function UploadBox({
  value,
  onChange,
}: {
  value: string;
  onChange: (text: string) => void;
}) {
  return (
    <div className="border border-[rgba(148,163,184,0.2)] rounded-lg p-4 bg-[rgba(30,41,59,0.6)]">
      <p className="font-semibold mb-2 text-white">
        Functional README <span className="text-[#EF4444]">(Required)</span>
      </p>

      <div className="border border-dashed border-[rgba(148,163,184,0.3)] rounded-md p-4 mb-3 text-sm text-[#94A3B8] bg-[rgba(15,23,42,0.8)]">
        Drag and drop an existing README, or paste website content below
      </div>

      <textarea
        className="border border-[rgba(148,163,184,0.3)] p-3 w-full min-h-[200px] bg-[rgba(15,23,42,0.8)] text-white placeholder:text-[#94A3B8] rounded-lg focus:outline-none focus:border-[#14B8A6]"
        placeholder="Paste README or website content here"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/* --------------------------------
   New Agent Onboarding Page
--------------------------------- */
export default function NewAgentPage() {
  const { addAgent } = useAgents();
  const router = useRouter();

  const [agentName, setAgentName] = useState("");
  const [readmeInput, setReadmeInput] = useState("");
  const [additionalDocs, setAdditionalDocs] = useState<
    "none" | "research" | "product" | "both"
  >("none");

  const [isCreating, setIsCreating] = useState(false);
  const [created, setCreated] = useState(false);

  const handleCreate = async () => {
    if (!agentName || !readmeInput) return;

    setIsCreating(true);

    addAgent({
      id: agentName.toLowerCase().replace(/\s+/g, "-"),
      agent_name: agentName,
      agent_overview: "",
      readme: readmeInput,
      generation_intent: additionalDocs,
    });

    setIsCreating(false);
    setCreated(true);
  };

  return (
    <div className="flex min-h-screen bg-[#0F172A]">
      {/* Navigation Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 p-8 max-w-3xl ml-[280px] mr-64 bg-[#0F172A]">
        <h1 className="text-3xl font-bold mb-6 text-white">Onboard New Agent</h1>

        {/* Agent Name */}
        <div className="mb-6">
          <label className="block font-semibold mb-1 text-white">Agent Name</label>
          <input
            className="border border-[rgba(148,163,184,0.3)] p-3 w-full bg-[rgba(15,23,42,0.8)] text-white placeholder:text-[#94A3B8] rounded-lg focus:outline-none focus:border-[#14B8A6]"
            placeholder="e.g. Earnings Analyst"
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
          />
        </div>

        {/* Functional README */}
        <div className="mb-6">
          <UploadBox value={readmeInput} onChange={setReadmeInput} />
        </div>

        {/* Additional Documents */}
        <div className="mb-8">
          <label className="block font-semibold mb-1 text-white">
            Additional Documents to Upload
          </label>
          <select
            className="border border-[rgba(148,163,184,0.3)] p-3 w-full bg-[rgba(15,23,42,0.8)] text-white rounded-lg focus:outline-none focus:border-[#14B8A6]"
            value={additionalDocs}
            onChange={(e) =>
              setAdditionalDocs(
                e.target.value as "none" | "research" | "product" | "both"
              )
            }
          >
            <option value="none" className="bg-[#1E293B]">None</option>
            <option value="research" className="bg-[#1E293B]">Research</option>
            <option value="product" className="bg-[#1E293B]">Product Specs</option>
            <option value="both" className="bg-[#1E293B]">Research + Product Specs</option>
          </select>

          <p className="text-xs text-[#94A3B8] mt-2">
            Selected documents will be generated automatically using the
            Functional README and Prompt Library.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleCreate}
            disabled={!agentName || !readmeInput || isCreating}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              !agentName || !readmeInput || isCreating
                ? "bg-gray-600 cursor-not-allowed text-gray-400"
                : "bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white hover:opacity-90 shadow-lg"
            }`}
          >
            {isCreating ? "Creating..." : "Create Agent"}
          </button>

          <button
            onClick={() => router.push("/agents")}
            className="px-6 py-3 rounded-lg font-semibold bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white hover:opacity-90 transition-all shadow-lg border border-transparent"
          >
            View Catalog
          </button>
        </div>

        {/* Confirmation */}
        {created && (
          <div className="mt-6 p-4 border border-[#10B981] rounded-md bg-[rgba(16,185,129,0.2)] text-[#10B981]">
            ✅ Agent created successfully.  
            You can now generate or regenerate documents from the Agent Catalog.
          </div>
        )}
      </main>

      {/* Agent Summary Sidebar - Right Side */}
      <aside className="w-64 border-l border-[rgba(148,163,184,0.1)] bg-[rgba(30,41,59,0.8)] p-4 fixed right-0 top-0 h-screen">
        <h2 className="font-bold mb-4 text-white">Agent Summary</h2>

        <p className="text-sm mb-3 text-white">
          <strong>Name:</strong> {agentName || "Not set"}
        </p>

        <ul className="text-sm space-y-1 text-white">
          <li>README: {readmeInput ? "✅" : "❌"}</li>
          <li>
            Research:{" "}
            {additionalDocs === "research" || additionalDocs === "both"
              ? "🟡"
              : "—"}
          </li>
          <li>
            Product Spec:{" "}
            {additionalDocs === "product" || additionalDocs === "both"
              ? "🟡"
              : "—"}
          </li>
        </ul>
      </aside>
    </div>
  );
}