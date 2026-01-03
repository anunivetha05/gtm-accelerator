export type Prompt = {
    id: string;
    prompt_name: string;
    description: string;
    type: "text" | "image";
    documentType: "readme" | "research" | "product_spec";
    prompt_template: string;
    example_output?: string;
  };
  
  const prompts: Prompt[] = [
    {
      id: "linkedin-gtm-post",
      prompt_name: "LinkedIn GTM Post",
      description:
        "Generates a copy-paste-ready LinkedIn GTM post using the agent’s Functional README.",
      type: "text",
      documentType: "readme",
      prompt_template: `
  You are a product marketer creating COPY-PASTE-READY LinkedIn GTM content.
  
  Generate a SINGLE LinkedIn post for the agent: <AGENT_NAME>
  
  Use ONLY the Functional README as the source of truth.
  <FUNCTIONAL README>
  
  Do NOT invent features or claims.
  `,
      example_output: `
  Still spending hours flipping through earnings decks just to answer one question?
  
  Manual document review is slowing down analysis, limiting coverage, and increasing the risk of missed signals.
  
  <AGENT_NAME> changes how teams work with earnings data. It turns dense presentations and transcripts into searchable insights, on demand.
  
  Instead of reading hundreds of pages, you ask plain-English questions and get synthesized answers.
  Instead of building spreadsheets manually, you compare banks, quarters, and segments in a single query.
  Instead of stitching slides together, you generate executive-ready presentations in minutes.
  
  The result is faster analysis, broader coverage, and higher confidence in every decision.
  
  If this problem feels familiar, it’s worth a closer look.
  
  #EnterpriseAI #AIinFinance #InvestmentAnalysis #Productivity #GTM
  `
    },
  
    {
      id: "campaign-interactive-linkedin",
      prompt_name: "LinkedIn Campaign – Interactive (4 Posts)",
      description:
        "Generates 4 high-engagement LinkedIn campaign posts based on the Functional README.",
      type: "text",
      documentType: "readme",
      prompt_template: `
  You are a senior B2B product marketer creating READY-TO-POST LinkedIn campaign content.
  
  Use ONLY the Functional README as the source of truth.
  <FUNCTIONAL README>
  
  Generate EXACTLY 4 LinkedIn campaign posts.
  `,
      example_output: `
  POST 1 — This or That (Comment-Driven)
  
  When earnings season hits, teams usually face a trade-off.
  
  Option A 📄 Read hundreds of pages.
  Option B ⚡ Skim summaries.
  
  Earnings Analyst creates a third option: searchable summaries and natural language Q&A.
  
  Comment A or B 👇
  `
    },
  
    {
      id: "cxo-executive-email",
      prompt_name: "CXO Executive Email",
      description:
        "Generates a concise, executive outbound email for senior leaders.",
      type: "text",
      documentType: "readme",
      prompt_template: `
  You are an enterprise product marketer writing a concise, executive outbound email.
  
  Generate a COMPLETE, SEND-READY outbound email for the agent: <AGENT_NAME>
  
  Use ONLY the Functional README as the source of truth.
  <FUNCTIONAL README>
  `,
      example_output: `
  Subject: Faster earnings reviews without more analyst work
  
  Hi <First Name>,
  
  <AGENT_NAME> helps leaders get clear answers from earnings documents in minutes, not days.
  
  Happy to share a short walkthrough if useful.
  
  Best regards,
  <Your Name>
  <Your Title>
  `
    },
  
    {
      id: "website-content-agent-page",
      prompt_name: "Website Content – Agent Page",
      description:
        "Generates website-ready agent page content aligned to Tangram’s CMS structure.",
      type: "text",
      documentType: "readme",
      prompt_template: `
  You are a senior B2B product marketer generating WEBSITE-READY content.
  
  Use ONLY the Functional README as the source of truth.
  <FUNCTIONAL README>
  
  Follow the exact Tangram CMS structure.
  `,
      example_output: `
  agent_name:
  Earnings Analyst
  
  agent_overview:
  Earnings Analyst transforms complex earnings documents into decision-ready insights.
  
  features:
  Conversational Querying – Processes natural language questions; Document Processing – Extracts insights.
  
  customer_solutions:
  Reduces manual review effort.
  
  roi:
  Reduces analysis time by 10–20x.
  
  more_info:
  Integrates into existing workflows.
  
  faqs:
  Who can use it? Authorized teams only.
  `
    },
  
    {
      id: "linkedin-image-generation",
      prompt_name: "LinkedIn Post – Image Generation Prompt",
      description:
        "Generates a strict image-generation prompt based on a fixed visual template.",
      type: "image",
      documentType: "readme",
      prompt_template: `
  You are generating an IMAGE GENERATION PROMPT for a LinkedIn post.
  
  REFERENCE TEMPLATE IMAGE:
  /templates/linkedin-agent-template.png
  
  Agent Name: <AGENT_NAME>
  
  Agent Description:
  <FUNCTIONAL README>
  
  Output ONLY a single image-generation prompt.
  `,
      example_output: `
  Create a LinkedIn post image using the exact layout, fonts, spacing, colors, and illustration style from /templates/linkedin-agent-template.png.
  
  Title:
  Earnings Analyst Agent
  
  Subheading:
  Turns complex earnings documents into clear, decision-ready insights.
  
  Bottom Text:
  Automates earnings analysis.
  Faster insights with less manual work.
  `
    }
  ];
  
  export default prompts;