"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();
  const [agentsExpanded, setAgentsExpanded] = useState(true);
  const [promptsExpanded, setPromptsExpanded] = useState(true);

  const isAgentsActive = pathname === "/agents" || pathname?.startsWith("/agents/");
  const isPromptsActive = pathname === "/prompts" || pathname === "/prompts/new";
  
  // Keep "Agents Catalog" highlighted when on agent detail pages
  const isAgentsCatalogActive = pathname === "/agents" || (pathname?.startsWith("/agents/") && pathname !== "/agents/new");

  return (
    <div className="w-[280px] bg-[#0F172A] border-r border-[rgba(148,163,184,0.1)] flex flex-col h-screen fixed left-0 top-0">
      {/* Logo */}
      <div className="p-4 border-b border-[rgba(148,163,184,0.1)]">
        <Link href="/agents" className="flex items-center">
          <span className="font-semibold text-white text-lg">GTM Accelerator</span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Agents Section */}
        <div>
          <button
            onClick={() => setAgentsExpanded(!agentsExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${
              isAgentsActive
                ? "bg-[rgba(20,184,166,0.15)] text-[#14B8A6]"
                : "text-[#E2E8F0] hover:bg-[rgba(148,163,184,0.1)]"
            }`}
          >
            <div className="flex items-center space-x-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-lg font-medium">Agents</span>
            </div>
            <svg
              className={`w-4 h-4 transition-transform ${agentsExpanded ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {agentsExpanded && (
            <div className="ml-8 mt-3 space-y-2">
              <Link
                href="/agents"
                className={`flex items-center px-3 py-2 rounded-lg transition-colors text-sm ${
                  isAgentsCatalogActive
                    ? "bg-[rgba(20,184,166,0.15)] text-[#14B8A6]"
                    : "text-[#E2E8F0] hover:bg-[rgba(148,163,184,0.1)]"
                }`}
              >
                Agents Catalog
              </Link>
              <Link
                href="/agents/new"
                className={`flex items-center px-3 py-2 rounded-lg transition-colors text-sm ${
                  pathname === "/agents/new"
                    ? "bg-[rgba(20,184,166,0.15)] text-[#14B8A6]"
                    : "text-[#E2E8F0] hover:bg-[rgba(148,163,184,0.1)]"
                }`}
              >
                Onboard New Agent
              </Link>
            </div>
          )}
        </div>

        {/* Prompts Section */}
        <div>
          <button
            onClick={() => setPromptsExpanded(!promptsExpanded)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${
              isPromptsActive
                ? "bg-[rgba(20,184,166,0.15)] text-[#14B8A6]"
                : "text-[#E2E8F0] hover:bg-[rgba(148,163,184,0.1)]"
            }`}
          >
            <div className="flex items-center space-x-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-lg font-medium">Prompts</span>
            </div>
            <svg
              className={`w-4 h-4 transition-transform ${promptsExpanded ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {promptsExpanded && (
            <div className="ml-8 mt-3 space-y-2">
              <Link
                href="/prompts"
                className={`flex items-center px-3 py-2 rounded-lg transition-colors text-sm ${
                  pathname === "/prompts"
                    ? "bg-[rgba(20,184,166,0.15)] text-[#14B8A6]"
                    : "text-[#E2E8F0] hover:bg-[rgba(148,163,184,0.1)]"
                }`}
              >
                Prompt Library
              </Link>
              <Link
                href="/prompts/new"
                className={`flex items-center px-3 py-2 rounded-lg transition-colors text-sm ${
                  pathname === "/prompts/new"
                    ? "bg-[rgba(20,184,166,0.15)] text-[#14B8A6]"
                    : "text-[#E2E8F0] hover:bg-[rgba(148,163,184,0.1)]"
                }`}
              >
                Add New Prompts
              </Link>
            </div>
          )}
        </div>

        {/* Chat */}
        <Link
          href="/chat"
          className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
            pathname === "/chat"
              ? "bg-[rgba(20,184,166,0.15)] text-[#14B8A6]"
              : "text-[#E2E8F0] hover:bg-[rgba(148,163,184,0.1)]"
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span className="text-lg font-medium">Chat</span>
        </Link>
      </div>

      {/* User Profile */}
      <div className="p-4 border-t border-[rgba(148,163,184,0.1)]">
        <div className="flex items-center space-x-3 px-2 py-2 rounded-lg hover:bg-[rgba(148,163,184,0.1)] transition-colors cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-[rgba(148,163,184,0.2)] flex items-center justify-center">
            <span className="text-[#94A3B8] text-sm font-medium">U</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-white truncate">User</div>
            <div className="text-xs text-[#94A3B8]">Online</div>
          </div>
        </div>
      </div>
    </div>
  );
}