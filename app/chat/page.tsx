"use client";

import { useState, useRef, useEffect } from "react";
import { useAgents } from "../context/AgentContext";
import Sidebar from "../components/Sidebar";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  excelFileUrl?: string;
  gtmVersions?: {
    type: "linkedin" | "email" | "campaign";
    versions: Array<{ promptId: string; promptName: string; content: string }>;
  };
};

export default function ChatPage() {
  const { agents } = useAgents();
  const [selectedAgentId, setSelectedAgentId] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [selectedVersion, setSelectedVersion] = useState<{ messageId: string; versionIndex: number } | null>(null);

  const selectedAgent = agents.find((a) => a.id === selectedAgentId);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "52px";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  // Function to extract agent names from user input
  function extractAgentNames(inputText: string): string[] {
    const agentNames: string[] = [];
    const lowerInput = inputText.toLowerCase();

    agents.forEach((agent) => {
      const agentNameLower = agent.name.toLowerCase();
      if (lowerInput.includes(agentNameLower)) {
        agentNames.push(agent.name);
      }
    });

    return agentNames;
  }

  // Function to detect content type
  function detectContentType(inputText: string): "linkedin" | "email" | "campaign" | null {
    const lower = inputText.toLowerCase();
    if (lower.includes("linkedin") || lower.includes("linkedin post")) return "linkedin";
    if (lower.includes("email") || lower.includes("email template")) return "email";
    if (lower.includes("campaign") || lower.includes("campaign template")) return "campaign";
    return null;
  }

  // Function to download Excel file for multiple agents
  const downloadExcelFile = async (agentNames: string[]) => {
    try {
      console.log("Starting Excel download for agents:", agentNames);
      
      const response = await fetch("/api/gtm-data/excel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentNames }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(errorData.error || `Failed to generate Excel file (${response.status})`);
      }

      const blob = await response.blob();
      console.log("Excel blob created, size:", blob.size);
      
      if (blob.size === 0) {
        throw new Error("Excel file is empty");
      }

      const contentType = response.headers.get("content-type") || blob.type;
      console.log("Content-Type:", contentType);
      
      if (contentType.includes("application/json")) {
        const text = await blob.text();
        const jsonError = JSON.parse(text);
        throw new Error(jsonError.error || "Invalid file format received");
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.style.display = "none";
      
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = "GTM_Data.xlsx";
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, "");
        }
      }
      
      a.download = filename;
      document.body.appendChild(a);
      
      console.log("Triggering download:", filename);
      a.click();
      
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        if (document.body.contains(a)) {
          document.body.removeChild(a);
        }
        console.log("Download cleanup complete");
      }, 1000);

      return true;
    } catch (err) {
      console.error("Excel download error:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to download Excel file";
      setError(`Excel download failed: ${errorMessage}. Please check the browser console for details.`);
      return false;
    }
  };

  // Function to copy text to clipboard
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      // You could show a toast notification here
      console.log("Copied to clipboard");
    });
  };

  const handleSend = async () => {
    if (!input.trim() || !selectedAgent) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const isWebpageContentRequest = /webpage\s+content|website\s+content|web\s+content|excel|download\s+excel/i.test(input);
      const contentType = detectContentType(input);

      // Extract agent names from user input
      const mentionedAgentNames = extractAgentNames(input);
      const agentsToUse = mentionedAgentNames.length > 0 ? mentionedAgentNames : [selectedAgent.name];

      let gtmDataArray: any[] = [];
      if (isWebpageContentRequest) {
        try {
          const gtmPromises = agentsToUse.map(async (agentName) => {
            try {
              const gtmRes = await fetch(`/api/gtm-data/${encodeURIComponent(agentName)}`);
              if (gtmRes.ok) {
                const gtmResult = await gtmRes.json();
                if (gtmResult.success) {
                  return gtmResult.data;
                }
              } else {
                console.warn(`Failed to fetch GTM data for ${agentName}:`, gtmRes.status);
              }
            } catch (err) {
              console.error(`Error fetching GTM data for ${agentName}:`, err);
            }
            return null;
          });

          const gtmResults = await Promise.all(gtmPromises);
          gtmDataArray = gtmResults.filter((data) => data !== null);
          
          console.log(`Fetched GTM data for ${gtmDataArray.length} agent(s)`);
        } catch (gtmErr) {
          console.warn("Failed to fetch GTM data:", gtmErr);
        }
      }

      const agentContext = `Agent Name: ${selectedAgent.name}\n\nFunctional README:\n${selectedAgent.readme}\n\n${selectedAgent.research ? `Research:\n${selectedAgent.research}\n\n` : ""}${selectedAgent.product_spec ? `Product Spec:\n${selectedAgent.product_spec}\n\n` : ""}`;

      // If it's a GTM content request (LinkedIn, Email, Campaign), generate multiple versions
      if (contentType) {
        try {
          // Fetch all prompts
          const promptsRes = await fetch("/api/generate");
          const allPrompts = await promptsRes.json();
          
          // Filter prompts by content type
          const relevantPrompts = allPrompts.filter((p: any) => {
            if (contentType === "linkedin") return p.id.startsWith("linkedin");
            if (contentType === "email") return p.id.startsWith("email");
            if (contentType === "campaign") return p.id === "campaign";
            return false;
          });

          if (relevantPrompts.length === 0) {
            throw new Error(`No prompts found for ${contentType}`);
          }

          // Generate content using each prompt
          const versionPromises = relevantPrompts.map(async (prompt: any) => {
            let promptContent = prompt.content
              .replace(/<AGENT_NAME>/g, selectedAgent.name)
              .replace(/<FUNCTIONAL_README>/g, selectedAgent.readme)
              .replace(/<FUNCTIONAL README>/g, selectedAgent.readme);

            const res = await fetch("/api/generate", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ prompt: promptContent }),
            });

            const data = await res.json();
            if (data.error) {
              throw new Error(data.error);
            }

            return {
              promptId: prompt.id,
              promptName: prompt.name,
              content: data.output,
            };
          });

          const versions = await Promise.all(versionPromises);

          const assistantMessage: Message = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: `I've generated ${versions.length} version(s) of ${contentType} content. Select the version you prefer:`,
            timestamp: new Date(),
            gtmVersions: {
              type: contentType,
              versions,
            },
          };

          setMessages((prev) => [...prev, assistantMessage]);
        } catch (err: unknown) {
          const errorMessage = err instanceof Error ? err.message : "Failed to generate GTM content";
          setError(errorMessage);
          setMessages((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content: `Error: ${errorMessage}`,
              timestamp: new Date(),
            },
          ]);
        } finally {
          setLoading(false);
        }
        return;
      }

      // Regular chat flow (non-GTM content requests)
      let systemInstructions = `You are a helpful assistant for the AI agent "${selectedAgent.name}". Your primary role is to help users understand this agent and generate GTM (Go-To-Market) content.

**HOW TO RESPOND:**

1. **Questions About the Agent:**
   - Answer questions about what the agent does, who uses it, its capabilities, use cases, or value proposition
   - Base your answers ONLY on the agent documentation provided below
   - Be clear, concise, and conversational
   - Use plain text formatting - NO markdown hashtags (#, ##, ###)
   - Use clear headers in ALL CAPS or bold text
   - Use bullet points (• or -) for lists

2. **GTM Content Requests (LinkedIn Posts, Emails, Campaigns):**
   - When users ask for LinkedIn posts, emails, campaigns, or other GTM materials, generate READY-TO-USE content
   - DO NOT include headers like "LINKEDIN POST CONTENT FOR..." or "EMAIL TEMPLATE FOR..." or "CAMPAIGN TEMPLATE FOR..."
   - DO NOT use markdown formatting (**, *, #, ##, ###)
   - Start directly with the content - no title, no headers, no formatting markers
   - For LinkedIn posts: Write the post content directly, ready to copy and paste. Use line breaks naturally, bullet points (• or -) if needed, but NO markdown syntax
   - For emails: Write the email content directly (subject line, body) - no template headers. Start with subject line, then body content
   - For campaigns: Write the campaign content directly - no template headers. Start with the campaign content immediately
   - Use natural formatting: line breaks, bullet points (• or -), but NO markdown syntax (**, *, #)
   - Make it professional, compelling, and immediately usable without any edits
   - Example: If asked for a LinkedIn post, start with "Unlock the power of..." NOT "**LINKEDIN POST CONTENT FOR EARNINGS ANALYST**"

3. **Webpage Content / Excel File Requests (CRITICAL - READ CAREFULLY):**
   - When users ask for "webpage content", "website content", or "excel file", you MUST use ALL the GTM data provided below
   - You MUST include ALL sections for each agent: Agent Overview, Features, Customer Solutions, ROI, More Info, and FAQs
   - Format the response as clean, readable content with:
     *   Main title: Use the agent name in ALL CAPS or bold (NO hashtags like #)
     *   Section headers: Use clear headers like "AGENT OVERVIEW", "FEATURES", "CUSTOMER SOLUTIONS", "ROI", "MORE INFO", "FAQs" (NO hashtags, just plain text in ALL CAPS or bold)
     *   Sub-sections: Use clear sub-headers like "Conversational Earnings Querying:" (NO hashtags)
     *   Content: Use bullet points (• or -) for lists
     *   NO markdown syntax (#, ##, ###, **) - use plain text formatting only
   - Inform the user that an Excel file has been automatically generated and downloaded
   - If multiple agents are mentioned, create separate sections for each agent with all their data
   - DO NOT skip any sections - include ALL the data provided (Agent Overview, Features, Customer Solutions, ROI, More Info, FAQs)
   - The Excel file contains all this data in a structured format with headers

4. **General Questions:**
   - For greetings (hi, hello, hey): Greet back warmly and offer to help
   - For questions unrelated to the agent: Politely explain that you're specialized to help with "${selectedAgent.name}"
   - For unclear requests: Ask clarifying questions

5. **Important Rules:**
   - ALWAYS base your responses on the agent documentation provided
   - For webpage content/Excel requests, ALWAYS use ALL the GTM data provided below - include EVERY field
   - For LinkedIn posts, emails, and campaigns: Generate clean, ready-to-use content with NO headers, NO markdown formatting (**, *, #)
   - Do NOT make up information that isn't in the documentation
   - Be helpful, professional, and conversational
   - NEVER use markdown hashtags (#, ##, ###) - use plain text headers instead
   - Format all content with clear headers and bullet points for readability
   - For GTM content (LinkedIn, email, campaigns): Start directly with the content, no template headers

**AGENT DOCUMENTATION:**
${agentContext}`;

      if (gtmDataArray.length > 0 && isWebpageContentRequest) {
        systemInstructions += `\n\n**GTM DATA FROM EXCEL (YOU MUST USE ALL OF THIS DATA FOR WEBPAGE CONTENT - DO NOT SKIP ANY SECTIONS):**\n`;
        gtmDataArray.forEach((gtmData, index) => {
          systemInstructions += `\n=== AGENT ${index + 1}: ${gtmData.agent_name || "N/A"} ===\n`;
          systemInstructions += `Agent ID: ${gtmData.agent_id || "N/A"}\n`;
          systemInstructions += `\n**Agent Overview:**\n${gtmData.agent_overview || "N/A"}\n`;
          systemInstructions += `\n**Features:**\n${gtmData.features || "N/A"}\n`;
          systemInstructions += `\n**Customer Solutions:**\n${gtmData.customer_solutions || "N/A"}\n`;
          systemInstructions += `\n**ROI:**\n${gtmData.roi || "N/A"}\n`;
          systemInstructions += `\n**More Info:**\n${gtmData.more_info || "N/A"}\n`;
          systemInstructions += `\n**FAQs:**\n${gtmData.faqs || "N/A"}\n`;
          systemInstructions += `\n---\n`;
        });
        systemInstructions += `\n**CRITICAL INSTRUCTIONS FOR WEBPAGE CONTENT FORMATTING:**\n`;
        systemInstructions += `- You MUST create a complete webpage with ALL sections listed above\n`;
        systemInstructions += `- Include: Agent Overview, Features, Customer Solutions, ROI, More Info, and FAQs\n`;
        systemInstructions += `- Format with CLEAN, PLAIN TEXT headers - NO markdown hashtags (#, ##, ###)\n`;
        systemInstructions += `- Use headers like "AGENT OVERVIEW", "FEATURES", "CUSTOMER SOLUTIONS" in ALL CAPS or bold text\n`;
        systemInstructions += `- Use bullet points (• or -) for all lists\n`;
        systemInstructions += `- Keep formatting clean and readable - avoid markdown syntax entirely\n`;
        systemInstructions += `- If multiple agents are requested, create separate sections for each agent\n`;
        systemInstructions += `- The Excel file has been automatically downloaded with all this data\n`;
        systemInstructions += `- Example format:\n`;
        systemInstructions += `  EARNINGS ANALYST\n\n`;
        systemInstructions += `  AGENT OVERVIEW\n`;
        systemInstructions += `  [Content here]\n\n`;
        systemInstructions += `  FEATURES\n`;
        systemInstructions += `  • Feature 1\n`;
        systemInstructions += `  • Feature 2\n\n`;
      }

      systemInstructions += `\n\n**USER'S MESSAGE:**
${input}

**YOUR RESPONSE:**
Respond appropriately based on the user's message. For webpage content requests, create a complete webpage with ALL sections from the GTM data. Use clean formatting with plain text headers (NO markdown hashtags) and bullet points. For LinkedIn posts, emails, and campaigns, provide ready-to-use content with NO headers and NO markdown formatting.`;

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: systemInstructions }),
      });

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // Generate and download Excel file if webpage content is requested
      let excelDownloaded = false;
      if (isWebpageContentRequest) {
        try {
          console.log("Attempting to download Excel for agents:", agentsToUse);
          console.log("GTM data array length:", gtmDataArray.length);
          
          if (agentsToUse.length > 0) {
            excelDownloaded = await downloadExcelFile(agentsToUse);
            if (excelDownloaded) {
              console.log("Excel download initiated successfully");
            } else {
              console.warn("Excel download returned false");
            }
          } else {
            console.warn("No agents to download Excel for");
          }
        } catch (excelErr) {
          console.error("Excel download failed:", excelErr);
        }
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.output,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to generate content";
      setError(errorMessage);
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `Error: ${errorMessage}`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-screen bg-[#0F172A] text-white overflow-hidden">
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col bg-[#0F172A]">
        {/* Header */}
        <div className="h-14 bg-[#0F172A] border-b border-[rgba(148,163,184,0.1)] px-6 flex items-center">
          <h1 className="text-xl font-semibold text-white">Chat</h1>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.length === 0 && (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-gradient-to-br from-[#14B8A6] to-[#06B6D4] rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h2 className="text-3xl font-semibold text-white mb-3">
                  {selectedAgent ? `Chat with ${selectedAgent.name}` : "Where should we begin?"}
                </h2>
                <p className="text-[#94A3B8] text-base mb-4">
                  {selectedAgent
                    ? "Ask questions or request GTM content generation"
                    : "Select an agent from the dropdown below to begin"}
                </p>
                {!selectedAgent && (
                  <div className="flex justify-center">
                    <select
                      value={selectedAgentId}
                      onChange={(e) => {
                        setSelectedAgentId(e.target.value);
                        setMessages([]);
                        setError(null);
                      }}
                      className="px-4 py-2 bg-[rgba(30,41,59,0.6)] border border-[rgba(148,163,184,0.3)] rounded-lg text-white text-sm focus:outline-none focus:border-[#14B8A6] transition-colors"
                    >
                      <option value="">-- Select an agent --</option>
                      {agents.map((agent) => (
                        <option key={agent.id} value={agent.id} className="bg-[#1E293B]">
                          {agent.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            {messages.map((message) => (
              <div key={message.id}>
                <div
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-5 py-4 ${
                      message.role === "user"
                        ? "bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white shadow-lg shadow-blue-500/20"
                        : "bg-[rgba(30,41,59,0.8)] border border-[rgba(255,255,255,0.1)] text-white shadow-lg"
                    }`}
                  >
                    <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
                      {message.content}
                    </div>
                    
                    {/* GTM Versions Display */}
                    {message.gtmVersions && message.gtmVersions.versions.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.1)]">
                        <div className="space-y-3">
                          {message.gtmVersions.versions.map((version, index) => {
                            const isSelected = selectedVersion?.messageId === message.id && selectedVersion?.versionIndex === index;
                            return (
                              <div
                                key={version.promptId}
                                className={`p-4 rounded-lg border transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-[#14B8A6] bg-[rgba(20,184,166,0.1)]"
                                    : "border-[rgba(255,255,255,0.1)] bg-[rgba(15,23,42,0.5)] hover:border-[rgba(148,163,184,0.3)]"
                                }`}
                                onClick={() => setSelectedVersion({ messageId: message.id, versionIndex: index })}
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm font-medium text-[#14B8A6]">
                                    {version.promptName}
                                  </span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      copyToClipboard(version.content);
                                    }}
                                    className="px-3 py-1 text-xs bg-[rgba(20,184,166,0.2)] text-[#14B8A6] rounded hover:bg-[rgba(20,184,166,0.3)] transition-colors"
                                  >
                                    Copy
                                  </button>
                                </div>
                                <div className="text-sm text-[#E2E8F0] whitespace-pre-wrap">
                                  {version.content}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    
                    {message.excelFileUrl && (
                      <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.1)]">
                        <a
                          href={message.excelFileUrl}
                          download
                          className="inline-flex items-center px-4 py-2 bg-[#10B981] text-white text-sm font-medium rounded-lg hover:bg-[#059669] transition-colors"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Download Excel File
                        </a>
                      </div>
                    )}
                    
                    <div className={`text-xs mt-3 ${message.role === "user" ? "text-blue-100" : "text-[#94A3B8]"}`}>
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-[rgba(30,41,59,0.8)] border border-[rgba(255,255,255,0.1)] rounded-2xl px-5 py-4">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-[#14B8A6] rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-[#14B8A6] rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                      <div className="w-2 h-2 bg-[#14B8A6] rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                    </div>
                    <span className="text-sm text-[#94A3B8]">Generating...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-[rgba(148,163,184,0.1)] bg-[#0F172A] px-6 py-4">
          <div className="max-w-3xl mx-auto">
            {error && (
              <div className="mb-3 p-3 bg-[rgba(239,68,68,0.2)] border border-[rgba(239,68,68,0.3)] rounded-lg text-sm text-[#EF4444]">
                {error}
              </div>
            )}
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={selectedAgent ? "Ask a question or request GTM content..." : "Select an agent first..."}
                disabled={!selectedAgent || loading}
                rows={1}
                className="w-full px-5 py-3 pr-14 bg-[rgba(30,41,59,0.6)] border border-[rgba(148,163,184,0.3)] rounded-[28px] text-white text-base resize-none focus:outline-none focus:border-[#14B8A6] disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-[#94A3B8] shadow-lg transition-all"
                style={{ maxHeight: "200px", minHeight: "52px" }}
              />
              <button
                onClick={handleSend}
                disabled={!selectedAgent || !input.trim() || loading}
                className="absolute right-2 bottom-2 w-10 h-10 rounded-full bg-[#14B8A6] text-white flex items-center justify-center hover:bg-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#14B8A6] focus:ring-offset-2 focus:ring-offset-[#0F172A] disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
              >
                {loading ? (
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                )}
              </button>
            </div>
            <p className="text-xs text-[#94A3B8] mt-2 text-center">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}