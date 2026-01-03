import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col">
      {/* Hero Section with Image Background */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://unsplash.com/illustrations/success-business-startup-vector-illustration-cartoon-tiny-people-launch-fast-rocket-with-chart-arrow-growth-entrepreneur-characters-start-new-ideas-power-breakthrough-of-innovation-project-tBJSmlWlFvQ"
            alt="GTM Accelerator Hero Background"
            fill
            className="object-cover"
            priority
            quality={90}
            unoptimized
          />
          {/* Lighter gradient overlay for better text readability while keeping image visible */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/60 via-[#0F172A]/40 to-[#0F172A]/60"></div>
          {/* Subtle pattern overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-10"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
          {/* Title */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 drop-shadow-2xl">
            GTM Accelerator
          </h1>
          
          {/* Subtitle */}
          <p className="text-xl sm:text-2xl text-[#E2E8F0] mb-10 max-w-2xl mx-auto leading-relaxed drop-shadow-lg">
            A centralized workspace for running AI-powered GTM Workflows
          </p>
          
          {/* Get Started Button */}
          <Link
            href="/agents"
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-[#F97316] to-[#EF4444] text-white font-semibold text-lg rounded-lg hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:scale-105 transform"
          >
            <span>Get Started</span>
            <svg 
              className="ml-2 w-5 h-5" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M13 7l5 5m0 0l-5 5m5-5H6" 
              />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}