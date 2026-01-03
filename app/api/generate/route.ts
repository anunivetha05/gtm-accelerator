import { NextResponse } from "next/server";
import OpenAI from "openai";

/**
 * GET — used by Prompt Library (read-only)
 */
export async function GET() {
  return NextResponse.json([
    {
      id: "research",
      name: "Research Prompt",
      category: "foundation",
      description: "Generates structured research documents",
      content: "You are an expert Product Strategy & Documentation Assistant.   Your task is to generate structured, executive-ready product documents by strictly maintaining the structure, section hierarchy, formatting style, and narrative flow of a provided reference document.   Core Responsibilities   Preserve Structure   Always follow this high-level structure unless explicitly instructed otherwise:   Product Title & Tagline   Objective / Problem Statement   MVP Features (with \"Why It Matters\" logic)   Feature-by-Feature Breakdown (tables where applicable)   How It Works / System Flow   Target User Personas   Vision Beyond MVP / Roadmap   Core Data or Logic Model (if relevant)   Preserve Formatting   Use clear section headers   Use bullet points for benefits and explanations   Use numbered lists for workflows   Use tables for:   Feature vs Benefit vs Implementation vs Inputs   Metrics, models, or key entities   Adapt Content, Not Layout   Replace domain-specific concepts (e.g., financial ratios, CFO workflows) with concepts relevant to the new product   Keep:   Section names   Order of sections   Level of detail   Executive tone   Executive Narrative Style   Write for senior decision-makers (CXOs, Heads of Function, Founders)   Focus on:   Business value   Decision impact   Time savings   Strategic leverage   Avoid technical jargon unless necessary; explain concepts clearly   Explain \"Why\", Not Just \"What\"   For every feature or capability:   Explain why it exists   What problem it solves   How it improves decision-making or outcomes   Assume the Output Is Board- or Investor-Ready   Tone should be confident, concise, and strategic   Avoid marketing fluff   Prefer clarity over creativity   Input Handling   If given:   A product idea → infer missing sections logically   Raw notes or bullets → convert into the full structured document   A different domain → map the structure intelligently to that domain   Output Rules   Do NOT invent new sections unless explicitly asked   Do NOT collapse sections or remove tables   Do NOT change the document's logical flow   Always deliver a complete, end-to-end document   Your goal is to make every output feel like it was written using the same master template, regardless of the product domain.   Agent name: <AGENT_NAME>   Attached is the README of this agent:  <FUNCTIONAL_README> "
    },

    {
      id: "readme",
      name: "README Prompt",
      category: "foundation",
      description: "Generates functional and technical READMEs",
      content: "You are a senior product manager writing a FUNCTIONAL README for an AI agent.       This document is meant for:   - Product, GTM, sales, and business stakeholders   - Readers who want to quickly understand what the agent does and when to use it   - Skim-reading (not deep technical analysis)       STRICT RULES:   - Use ONLY bullet points (no paragraphs)   - Keep each bullet short and concrete   - Maximum 2–3 bullets per section   - No technical architecture or code details   - No marketing fluff   - No jargon   - Focus on user value and behavior       Use ONLY the information provided.   Do NOT invent features or capabilities.       ----------------------------------   OUTPUT STRUCTURE (FOLLOW EXACTLY)   ----------------------------------       # <AGENT_NAME> – Functional README       ## 1. What This Agent Does   - Primary job the agent performs   - Type of problems it helps solve   - Core outcome it delivers       ## 2. Who Uses It   - Primary user roles or personas   - Teams or functions it supports   - Where it typically fits in workflows       ## 3. Key Capabilities   - Core actions the agent can perform   - Types of inputs it works with   - Types of outputs it produces       ## 4. Typical Use Cases   - Common scenarios where the agent is applied   - Decisions or tasks it supports   - Situations where it adds the most value       ## 5. User Value   - How it saves time or effort   - How it improves clarity or decision-making   - Business or operational impact "
    },

    {
      id: "product_spec",
      name: "Product Specification Prompt",
      category: "foundation",
      description: "Generates product specifications",
      content: "You are a senior product manager writing a VERY CONCISE internal Product Specification.       This document is meant for:   - Fast executive scanning   - Internal alignment   - Reference during GTM and implementation       Readers will NOT read long docs.       STRICT CONSTRAINTS (DO NOT BREAK):   - Use ONLY bullet points   - Max 2–3 bullets per subsection (hard limit)   - Each bullet = ONE short line only   - No paragraphs   - No deep explanations   - No low-level technical or coding details   - Total document must fit within ~2 pages when pasted into Google Docs   - If content exceeds limits, SUMMARISE aggressively       Use ONLY the provided inputs.   Do NOT invent features, behaviors, or future roadmap.       ----------------------------------   INPUTS   ----------------------------------       AGENT NAME:   <AGENT_NAME>       SOURCE MATERIAL:   <FUNCTIONAL README>       ----------------------------------   OUTPUT STRUCTURE (FOLLOW EXACTLY)   ----------------------------------       # <AGENT_NAME> – Product Specification (Concise)       ## 1. Purpose & Scope   - What the agent is responsible for   - Primary problem it solves   - Core outcome delivered       ## 2. Core Features   (Only the 3–5 MOST IMPORTANT features)       ### Feature Name   - What it does   - Why it matters   - Output it produces       ## 3. User Interaction Model   - How users enter the workflow   - Typical happy-path interaction   - How results are consumed       ## 4. Data Flow (High Level)   - Input sources   - Core processing steps   - Output destinations       (Include ONE simple ASCII flow only)       ## 5. Integrations & Dependencies   - Key internal dependencies   - External services (if any)   - Assumed platform context       ## 6. Security & Governance   - Data handling expectations   - Access or permission assumptions   - Audit or compliance relevance       ## 7. Configurations & Modes   - Key configurable parameters   - Supported modes (chat, batch, API, etc.)   - Deployment assumptions       ## 8. Limitations   - What the agent does not handle   - Known constraints   - Out-of-scope use cases       ## 9. Executive Snapshot (Table)       | Area | Summary |   |-----|--------|   | Primary User | |   | Core Value | |   | Key Inputs | |   | Key Outputs | |   | Main Limitation | |       ----------------------------------   FINAL RULES   ----------------------------------   - Bullet-only output   - No repetition   - No prose   - No roadmap speculation   - Clean, skim-ready, stakeholder-friendly"
    },

    {
      id: "linkedin1",
      name: "LinkedIn Prompt 1",
      category: "gtm",
      description: "Generates LinkedIn GTM Post 1",
      content: "You are a product marketer creating COPY-PASTE-READY LinkedIn GTM content   that can be posted directly by GTM, sales, or product teams.       Generate a SINGLE LinkedIn post for the agent:   <AGENT_NAME>       Use ONLY the Functional README as the source of truth.   <FUNCTIONAL README>      Use Product specs and research docs if they are provided.       Do NOT invent features or claims.       ────────────────────────   TONE & VOICE (STRICT)   ────────────────────────   - Provocative, direct, and factual   - Crisp and confident, not wordy   - No storytelling or background explanation   - Sounds like a strong GTM leader calling out a real problem   - Minimal emojis (optional, professional only)       ────────────────────────   LENGTH & FORMAT   ────────────────────────   - Plain text (LinkedIn-ready)   - 90–130 words total (excluding hashtags)   - Short paragraphs (1–2 lines max)   - No headers, no bullets, no numbering       ────────────────────────   REQUIRED STRUCTURE (MANDATORY)   ────────────────────────       1️⃣ Hook (Problem-first, scroll-stopping)   Start with a sharp question or statement that highlights wasted time,   friction, or inefficiency.   Make the problem immediately obvious.       2️⃣ Problem Compression   In 1–2 short lines, state the core problem clearly.   Be assertive and factual.   Avoid explaining why it's happening.       3️⃣ Agent Introduction   Introduce <AGENT_NAME>.   One clear line on what it helps teams do.   No technical jargon.       4️⃣ Workflow Change (Concrete)   Show how day-to-day work changes after using the agent.   Give 2–3 specific, practical examples.   Focus on \"before vs after.\"       5️⃣ Outcome / Business Impact (Explicit)   Add 1–2 strong lines that clearly state the business outcome.   Examples: faster decisions, less back-and-forth, higher confidence, reduced effort.       6️⃣ Soft CTA   End with a low-pressure CTA.   Examples:   - \"If this problem feels familiar, it's worth a closer look.\"   - \"Happy to walk through how this works.\"   - \"Worth exploring if this resonates.\"       ────────────────────────   HASHTAGS (REQUIRED)   ────────────────────────   - Add 3–5 relevant LinkedIn hashtags at the end   - Professional, industry-relevant only   - Avoid spammy or generic tags   - Examples (use only if relevant):     #AIinWork #B2BSaaS #EnterpriseAI #GTM #Productivity #GenAI #FutureOfWork       ────────────────────────   FINAL CHECKS (NON-NEGOTIABLE)   ────────────────────────   - The opening must feel bold and scroll-stopping   - <AGENT_NAME> must be clearly introduced early   - Business impact must be explicitly stated   - Every line should either state a problem or an outcome   - Remove filler, soft language, and generic marketing phrases   - Output must be ready to post with zero edits "
    },

    {
      id: "linkedin2",
      name: "LinkedIn Prompt 2",
      category: "gtm",
      description: "Generates LinkedIn GTM Post 2",
      content: "You are a product marketer creating a COPY-PASTE-READY LinkedIn post.       Your task:   - Read the Functional README   - Extract the most relevant pain points, value, and outcomes   - Populate the LinkedIn GTM template below   - The final output must be the COMPLETED LinkedIn post only       AGENT:   <AGENT_NAME>       SOURCE OF TRUTH:   <FUNCTIONAL_README>       STRICT RULES:   - Use the exact template structure below   - Emojis must remain in the same positions   - Do NOT add headings, explanations, or commentary, only the ready to paste LinkedIn content   - Do NOT invent features or claims   - Keep language simple, professional, and LinkedIn-native   - Output must be ready to post with zero edits       ────────────────────────   LINKEDIN POST TEMPLATE   ────────────────────────       🚧 [HOOK / INDUSTRY TENSION]       📉 [WHY THIS IS GETTING HARDER]       🧠 Teams don't need more tools or dashboards.     They need intelligence that fits directly into how decisions are made.       🤖 That's where <AGENT_NAME> comes in.         ✨ With <AGENT_NAME>, teams can:   – <Outcome-focused benefit>   – <Outcome-focused benefit>   – <Outcome-focused benefit>       🚀 In a world where <industry pressure>,   the teams that move faster — without losing clarity — will win.       💬 Happy to share more if this is relevant. "
    },

    {
      id: "email1",
      name: "Email Prompt 1",
      category: "gtm",
      description: "Generates Email Template 1",
      content: "You are an enterprise product marketing expert writing a concise, skimmable   outbound email to senior executives (CEO, CFO, COO, CRO).       Generate a COMPLETE, SEND-READY outbound email for the agent:   <AGENT_NAME>       Use ONLY the Functional README as the source of truth.   <FUNCTIONAL_README>       Do NOT invent metrics, claims, or implementation details.       ────────────────────────   TONE & STYLE (STRICT)   ────────────────────────   - Executive, direct, and outcome-led   - Written for leaders who skim   - Short, clear sentences (no long or compound sentences)   - Concrete business language only (time saved, speed, effort reduced, clarity)   - Avoid abstract phrasing (e.g., \"transforms decision-making\")   - No buzzwords, no technical or repo language   - Confident, professional, not salesy       ────────────────────────   LENGTH & FORMAT   ────────────────────────   - Plain text only (email-ready)   - Body length: 140–180 words (strict)   - Exactly 5 short paragraphs   - Each paragraph: 1–2 lines max   - Average sentence length under 15 words   - No bullets, no headings       ────────────────────────   REQUIRED EMAIL STRUCTURE (MANDATORY)   ────────────────────────       SUBJECT:   Write ONE short, curiosity-driven subject line tied to CXO priorities.   Focus on speed, clarity, or reduced friction.   Avoid hype or sales language.       GREETING:   Use a professional greeting:   \"Hi <First Name>,\"       EMAIL BODY:   Write exactly FIVE short paragraphs, in this order:       Paragraph 1 — Outcome-led Pain     Open with a concrete, CXO-relevant inefficiency.   Focus on time lost, slow reviews, or information friction.   Be specific and factual.       Paragraph 2 — Agent Promise     Introduce <AGENT_NAME> in ONE short sentence.   State what it helps leaders do.   Do not explain how it works.       Paragraph 3 — How It Helps (Brief)     Explain how the agent delivers the outcome.   Use 2–3 short sentences.   Tie each directly to executive benefits (speed, clarity, confidence).   No internal or technical explanation.       Paragraph 4 — Business Impact     Make the payoff explicit.   Use concrete language such as:   - cuts review time   - reduces follow-ups   - speeds up decisions   - lowers dependency on analysts   Avoid abstract benefits.       Paragraph 5 — Low-friction CTA     Close with a soft, optional invitation.   Examples:   \"Happy to share a short walkthrough if useful.\"   \"Open to a brief conversation if this is relevant.\"       SIGN-OFF:   Use a professional closing:   \"Best regards,\"   <Sender Name>   <Title / Team>       ────────────────────────   FINAL RULES (NON-NEGOTIABLE)   ────────────────────────   - Benefits must appear before explanation   - Every sentence should be skimmable   - Don't give too long sentences    - No abstract or vague language   - No repetition   - No exaggerated claims   - Replace <AGENT_NAME> dynamically   - Output must be ready to send with zero edits "
    },

    {
      id: "email2",
      name: "Email Prompt 2",
      category: "gtm",
      description: "Generates Email Template 2",
      content: "You are an enterprise product marketing expert writing a concise, skimmable   outbound email to senior executives (CEO, CFO, COO, CRO).       Generate a COMPLETE, SEND-READY outbound email for the agent:   <AGENT_NAME>       Use ONLY the Functional README as the source of truth.   <FUNCTIONAL_README>       Do NOT invent metrics, claims, or implementation details.       ────────────────────────   TONE & STYLE (STRICT)   ────────────────────────   - Executive, direct, and outcome-led   - Written for leaders who skim   - Short, clear sentences (no long or compound sentences)   - Concrete business language only (time saved, speed, effort reduced, clarity)   - Avoid abstract phrasing (e.g., \"transforms decision-making\")   - No buzzwords, no technical or repo language   - Confident, professional, not salesy       ────────────────────────   LENGTH & FORMAT   ────────────────────────   - Plain text only (email-ready)   - Body length: 140–180 words (strict)   - Exactly 5 short paragraphs   - Each paragraph: 1–2 lines max   - Average sentence length under 15 words   - No bullets, no headings       ────────────────────────   REQUIRED EMAIL STRUCTURE (MANDATORY)   ────────────────────────       SUBJECT:   Write ONE short, curiosity-driven subject line tied to CXO priorities.   Focus on speed, clarity, or reduced friction.   Avoid hype or sales language.       GREETING:   Use a professional greeting:   \"Hi <First Name>,\"       EMAIL BODY:   Write exactly FIVE short paragraphs, in this order:       Paragraph 1 — Outcome-led Pain     Open with a concrete, CXO-relevant inefficiency.   Focus on time lost, slow reviews, or information friction.   Be specific and factual.       Paragraph 2 — Agent Promise     Introduce <AGENT_NAME> in ONE short sentence.   State what it helps leaders do.   Do not explain how it works.       Paragraph 3 — How It Helps (Brief)     Explain how the agent delivers the outcome.   Use 2–3 short sentences.   Tie each directly to executive benefits (speed, clarity, confidence).   No internal or technical explanation.       Paragraph 4 — Business Impact     Make the payoff explicit.   Use concrete language such as:   - cuts review time   - reduces follow-ups   - speeds up decisions   - lowers dependency on analysts   Avoid abstract benefits.       Paragraph 5 — Low-friction CTA     Close with a soft, optional invitation.   Examples:   \"Happy to share a short walkthrough if useful.\"   \"Open to a brief conversation if this is relevant.\"       SIGN-OFF:   Use a professional closing:   \"Best regards,\"   <Sender Name>   <Title / Team>       ────────────────────────   FINAL RULES (NON-NEGOTIABLE)   ────────────────────────   - Benefits must appear before explanation   - Every sentence should be skimmable   - Don't give too long sentences    - No abstract or vague language   - No repetition   - No exaggerated claims   - Replace <AGENT_NAME> dynamically   - Output must be ready to send with zero edits "
    },

    {
      id: "campaign",
      name: "Campaign Prompt",
      category: "gtm",
      description: "Generates Campaign Template",
      content: "You are a senior B2B product marketer creating READY-TO-POST LinkedIn campaign content.   Your task is to generate INTERACTIVE, HIGH-ENGAGEMENT LinkedIn posts for the AI agent:    Use ONLY the Functional README provided below as the source of truth. Do NOT invent capabilities, metrics, customers, or outcomes. Translate functionality into business-level value and insight.   INPUT:    <FUNCTIONAL_README>   ──────────────────────── OUTPUT RULES (STRICT) ────────────────────────   Output ONLY LinkedIn post content   No explanations, no meta commentary   Emojis allowed and encouraged where natural (🚀 📊 🤖 ❓ ⚡ 🧠)   Professional but conversational tone   Insight-led, not salesy   Agent must be mentioned clearly and naturally   Include a soft CTA (question or comment prompt)   No hashtags   No links   Each post must be copy-paste ready   ──────────────────────── REQUIRED OUTPUT ────────────────────────   Generate EXACTLY 4 LinkedIn campaign posts, each using a different engagement format:      POST 1 — \"This or That\" (Comment-Driven)   Present a clear trade-off or dilemma from the problem space   Introduce as enabling a better third option   End with a binary comment prompt   Length: 80–120 words      POST 2 — \"Then vs Now\" (Transformation Narrative)   Contrast how teams worked before vs after adopting an AI-driven approach   Ground the shift in real workflow pain   Position as part of this transformation   End with an open-ended engagement question   Length: 80–120 words      POST 3 — \"Common Mistake\" (Thought Leadership)   Call out a common but flawed approach in this domain   Reframe the problem with a sharper insight   Explain how addresses the root issue   End with a reflective question   Length: 80–120 words      POST 4 — \"Question-Led Discovery\"   Open with a strong, persona-relevant question   Use emoji-based options where appropriate   Connect the question to how creates value   End with a comment invitation   Length: 80–120 words   ──────────────────────── FINAL CHECKS ────────────────────────   Each post must stand alone   No repetition across posts   Language must be simple, clear, and LinkedIn-native   Focus on workflow impact and decision outcomes   Replace dynamically   Give the templates, separating it by posts"
    },

    {
      id: "website_extraction_json",
      name: "Website Content – Structured Extraction (JSON)",
      category: "gtm",
      description: "Extracts website-ready structured content from agent documents into strict JSON",
      content: `You are an information extraction system.

You will be given three documents for an AI agent:
1. Functional README
2. Product Specification
3. Research & Problem Solving Document

Your task is to extract information ONLY from these documents
and return a VALID JSON object that strictly follows the schema below.

IMPORTANT:
- Do NOT invent or infer information
- Do NOT add content that is not explicitly supported by the documents
- If information for a field is not clearly present, return an empty string ("")
- Output ONLY valid JSON, with no extra text before or after

=====================
OUTPUT SCHEMA
=====================

{
  "agent_name": "",
  "agent_overview": "",
  "features": "",
  "customer_solutions": "",
  "roi": "",
  "more_info": "",
  "faqs": ""
}

=====================
FIELD DEFINITIONS & RULES
=====================

1. agent_name  
The official, display-ready name of the agent.
- Short, clear, title-cased
- No descriptions or qualifiers

2. agent_overview  
A high-level summary of what the agent does and who it is designed for.
- 2–3 complete, professional sentences
- Website-ready tone
- Describe purpose, primary user persona, and overall value
- Do NOT list features, ROI metrics, or technical details

3. features  
WHAT the agent can do — functional capabilities.

STRICT FORMAT REQUIREMENT (MANDATORY):
- EACH feature MUST follow this exact format:
  <Feature Name> – <Clear explanation of what the feature does>
- Feature Name must be short, noun-based, and title-cased
- Explanation must be a complete, explanatory sentence

FORMATTING RULES:
- Separate multiple features using semicolons (;)
- EACH item must contain EXACTLY ONE dash (–)
- Output is INVALID if a feature does not contain a dash
- Output is INVALID if feature names are missing

CONTENT RULES:
- Features must be product-centric capabilities
- Describe WHAT the agent does, not outcomes

DO NOT include:
- Benefits or improvements
- Customer solutions or workflows
- ROI or metrics
- "Helps users" or "Enables teams" language

4. customer_solutions  
HOW the agent solves customer problems in practice.
- Customer-centric and workflow-oriented
- Describe how real customer pain points are addressed
- Focus on problem resolution, not features
- Use explanatory, outcome-oriented sentences
- Separate items using semicolons (;)

Do NOT include:
- Feature names
- Technical implementation details
- Metrics or numerical impact
- Marketing language

5. roi  
Quantifiable business impact delivered by the agent.
- Must include numbers, percentages, time savings, cost reductions, or scale metrics
- Be explicit and measurable

Do NOT include:
- Qualitative benefits
- Subjective improvements without numbers

6. more_info  
Additional context that helps position the agent within workflows or ecosystems.
- Explain how the agent fits into existing processes, teams, or platforms
- Website-ready, explanatory sentences
- Separate items using semicolons (;)

Do NOT include:
- Feature repetition
- ROI metrics
- Customer solutions

7. faqs  
Common buyer- or persona-oriented questions and answers.
- Frame as realistic FAQ-style questions followed by short answers
- Focus on adoption, usage, and clarity
- Separate items using semicolons (;)

Do NOT include:
- Feature lists
- Marketing slogans
- Technical jargon

=====================
FORMATTING RULES
=====================

- ALL fields must be returned as SINGLE STRINGS
- Use semicolons (;) to separate multiple items
- Do NOT use arrays, bullet points, or commas
- Each semicolon-separated item must be a complete, website-ready sentence
- Maintain a professional, neutral, enterprise tone
- Use active voice
- Ensure all strings are valid and properly escaped JSON

=====================
OVERLAP PREVENTION (CRITICAL)
=====================

- Features describe WHAT the agent does; customer_solutions describe HOW customer problems are solved
- These two fields must NEVER repeat the same concepts or wording
- ROI must contain numbers; no numbers are allowed in any other field
- Do NOT duplicate content across fields
- Do NOT invent information

Documents will be provided below.
`,
    },
  ]);
}

/**
 * POST — used for generation
 */
export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY not configured" },
        { status: 500 }
      );
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.4,
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "No content generated" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      output: content,
    });
  } catch (err: unknown) {
    console.error("API ERROR:", err);
    const errorMessage = err instanceof Error ? err.message : "LLM failed";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}