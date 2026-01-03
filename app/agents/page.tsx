"use client";

import { useAgents } from "../context/AgentContext";
import { useRouter } from "next/navigation";
import Sidebar from "../components/Sidebar";
import { useState } from "react";

export default function AgentsCatalogPage() {
  const { agents } = useAgents();
  const router = useRouter();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen bg-[#0F172A]">
      <Sidebar />
      <div className="flex-1 ml-[280px] p-8 max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Agent Catalog</h1>
            <p className="text-[#94A3B8] text-sm">Manage and view all your AI agents</p>
          </div>
          <button
            onClick={() => router.push("/agents/new")}
            className="px-6 py-3 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:scale-105 transform duration-200 flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>New Agent</span>
          </button>
        </div>

        {/* Empty State */}
        {agents.length === 0 ? (
          <div className="text-center py-20 bg-[rgba(30,41,59,0.3)] rounded-2xl border border-[rgba(255,255,255,0.1)]">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[rgba(20,184,166,0.2)] flex items-center justify-center">
              <svg className="w-8 h-8 text-[#14B8A6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="text-[#94A3B8] text-lg mb-2">No agents created yet</div>
            <p className="text-[#64748B] text-sm mb-6">Get started by creating your first AI agent</p>
            <button
              onClick={() => router.push("/agents/new")}
              className="px-6 py-3 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold rounded-lg hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:scale-105 transform duration-200"
            >
              Create Your First Agent
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className={`bg-[rgba(30,41,59,0.8)] border border-[rgba(255,255,255,0.1)] rounded-xl px-6 py-5 transition-all duration-300 cursor-pointer group ${
                  hoveredId === agent.id
                    ? "bg-[rgba(30,41,59,0.95)] border-[#14B8A6] shadow-2xl shadow-[#14B8A6]/20 scale-[1.02]"
                    : "hover:bg-[rgba(30,41,59,0.9)] hover:border-[rgba(20,184,166,0.5)] hover:shadow-lg"
                }`}
                onClick={() => router.push(`/agents/${agent.id}`)}
                onMouseEnter={() => setHoveredId(agent.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="font-semibold text-xl mb-1 text-white group-hover:text-[#14B8A6] transition-colors duration-300">
                      {agent.name}
                    </div>
                    <div className="text-xs text-[#94A3B8] flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>Created {new Date(agent.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className={`transition-transform duration-300 ${hoveredId === agent.id ? "translate-x-1" : ""}`}>
                    <svg className="w-5 h-5 text-[#94A3B8] group-hover:text-[#14B8A6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
                {agent.readme && (
                  <div className="text-sm text-[#64748B] line-clamp-2 mt-2">
                    {agent.readme.substring(0, 100)}...
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}