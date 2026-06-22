"use client";

import { useState } from "react";

interface SEOAnalysisResult {
  url: string;
  seoScore: number;
  issues: string[];
  meta: {
    title: string;
    description: string;
  };
  openGraph: {
    title: string;
    description: string;
    image: string;
    url: string;
  };
  socials: {
    facebook: string | null;
    twitter: string | null;
    linkedin: string | null;
    instagram: string | null;
  };
  topKeywords: Array<{ word: string; count: number }>;
  blog: {
    detected: boolean;
    url: string | null;
    estimatedArticles: number;
  };
}

export default function Home() {
  const [url, setUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<SEOAnalysisResult | null>(null);
  const [error, setError] = useState<string>("");

  const handleAnalyze = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError("");
    setResults(null);

    try {
      // Ensure URL has http/https
      const finalUrl = url.startsWith("http") ? url : `https://${url}`;
      const res = await fetch(`/api/analyze?url=${encodeURIComponent(finalUrl)}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResults(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper to check if an audit passed
  const isAuditPassed = (auditName: string): boolean => {
    if (!results) return false;
    switch (auditName) {
      case "meta_title":
        return !!results.meta.title;
      case "meta_description":
        return !!results.meta.description;
      case "open_graph":
        return !!(results.openGraph.title && results.openGraph.description && results.openGraph.image);
      case "social_channels":
        return Object.values(results.socials).some(Boolean);
      case "keywords":
        return results.topKeywords.length > 0;
      case "blog_detected":
        return results.blog.detected;
      default:
        return false;
    }
  };

  return (
    <main className="min-h-screen bg-slate-50/50 text-slate-800 selection:bg-brand-500 selection:text-white relative overflow-hidden">
      {/* Decorative Glowing Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/75 border-b border-slate-100 transition-all duration-300">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-md shadow-brand-500/20">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-brand-600 to-indigo-600 bg-clip-text text-transparent tracking-tight">
              SEO Pulse
            </h1>
          </div>
          <nav className="text-xs font-semibold text-slate-500 tracking-wider uppercase bg-slate-100 px-3 py-1.5 rounded-full">
            Free SEO Analyzer
          </nav>
        </div>
      </header>

      {/* Hero / Input Section */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
            {"Analyze Your Website's "}
            <span className="bg-gradient-to-r from-brand-600 to-indigo-600 bg-clip-text text-transparent">
              SEO Performance
            </span>
          </h2>
          <p className="text-slate-600 mb-10 text-lg max-w-xl mx-auto font-medium">
            Get instant, actionable insights on meta tags, Open Graph previews, social signals, keywords, and blog metrics.
          </p>

          <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto bg-white p-2 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100/80 transition-all duration-300 focus-within:shadow-brand-500/5 focus-within:border-brand-500/30">
            <div className="flex-1 flex items-center px-4 gap-2">
              <svg className="w-5 h-5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Enter domain (e.g. vercel.com)"
                className="w-full py-3 bg-transparent outline-none text-slate-800 placeholder-slate-400 font-medium"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3.5 bg-gradient-to-r from-brand-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-brand-700 hover:to-indigo-700 transition-all duration-300 shadow-md shadow-brand-600/20 disabled:from-slate-300 disabled:to-slate-400 disabled:shadow-none flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <span>Analyze</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="inline-flex items-center gap-2 mt-6 px-4 py-2 bg-rose-50 border border-rose-100 rounded-full text-rose-600 text-sm font-semibold">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{error}</span>
            </div>
          )}
        </div>
      </section>

      {/* Results Section */}
      {results && (
        <section className="max-w-6xl mx-auto px-6 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* SEO Score & Meta Information */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Score Card */}
            <div className="bg-white p-8 rounded-2xl shadow-md border border-slate-100/80 flex flex-col items-center justify-center relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-brand-500/10 transition-all duration-500" />
              <h3 className="text-slate-400 text-xs font-bold tracking-widest mb-6 uppercase">SEO SCORE</h3>
              
              {/* Circular Score Indicator */}
              <div className="relative flex items-center justify-center">
                <svg className="w-36 h-36 transform -rotate-90">
                  <circle cx="72" cy="72" r="64" className="stroke-slate-100" strokeWidth="12" fill="transparent" />
                  <circle
                    cx="72"
                    cy="72"
                    r="64"
                    className={`transition-all duration-1000 ease-out ${
                      results.seoScore >= 80
                        ? "stroke-emerald-500"
                        : results.seoScore >= 50
                        ? "stroke-amber-500"
                        : "stroke-rose-500"
                    }`}
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 64}
                    strokeDashoffset={2 * Math.PI * 64 * (1 - results.seoScore / 100)}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className={`text-4xl font-extrabold tracking-tight ${
                    results.seoScore >= 80 ? "text-emerald-600" : results.seoScore >= 50 ? "text-amber-600" : "text-rose-600"
                  }`}>
                    {results.seoScore}
                  </span>
                  <span className="text-slate-400 text-xs block font-semibold mt-0.5">/ 100</span>
                </div>
              </div>

              <div className="mt-6 text-center">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${
                  results.seoScore >= 80 ? "bg-emerald-50 text-emerald-700" : results.seoScore >= 50 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"
                }`}>
                  {results.seoScore >= 80 ? "Optimized" : results.seoScore >= 50 ? "Needs Improvement" : "Critical Fixes Needed"}
                </span>
              </div>
            </div>

            {/* Meta Title & Description */}
            <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-md border border-slate-100/80 flex flex-col justify-between">
              <div>
                <h3 className="text-slate-900 font-bold text-lg mb-6 flex items-center gap-2">
                  <svg className="w-5 h-5 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Meta Information</span>
                </h3>
                
                <div className="mb-6 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Meta Title</span>
                    <span className={`text-xs font-semibold ${results.meta.title.length > 60 || results.meta.title.length === 0 ? "text-amber-600" : "text-emerald-600"}`}>
                      {results.meta.title.length} / 60 characters
                    </span>
                  </div>
                  <p className="text-brand-600 font-bold text-base truncate leading-snug">
                    {results.meta.title || "Missing Meta Title"}
                  </p>
                </div>

                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Meta Description</span>
                    <span className={`text-xs font-semibold ${results.meta.description.length > 160 || results.meta.description.length === 0 ? "text-amber-600" : "text-emerald-600"}`}>
                      {results.meta.description.length} / 160 characters
                    </span>
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed font-medium line-clamp-3">
                    {results.meta.description || "Missing Meta Description"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Audit Details & Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* SEO Audit Checklist (Replacing issues list with positive and negative indicators) */}
            <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-md border border-slate-100/80">
              <h3 className="text-slate-900 font-bold text-lg mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <span>SEO Checklist Audits</span>
              </h3>
              
              <div className="divide-y divide-slate-100">
                {[
                  { key: "meta_title", title: "Meta Title", successDesc: "Meta title is configured properly.", errorDesc: "Add a title element to identify your website." },
                  { key: "meta_description", title: "Meta Description", successDesc: "Meta description is configured properly.", errorDesc: "Add a meta description to summarize page content." },
                  { key: "open_graph", title: "Open Graph Protocol", successDesc: "Open Graph tags are ready for social sharing.", errorDesc: "Define og:title, og:description, and og:image tags." },
                  { key: "social_channels", title: "Social Signals", successDesc: "Found links to social media profile channels.", errorDesc: "Add links to Facebook, Twitter/X, Instagram, or LinkedIn." },
                  { key: "keywords", title: "Keyword Optimization", successDesc: "Significant content keywords detected.", errorDesc: "No significant content keywords detected." },
                  { key: "blog_detected", title: "Content Hub / Blog", successDesc: "Blog or article hub directory detected.", errorDesc: "Could not find a blog or news archive links." }
                ].map((audit) => {
                  const passed = isAuditPassed(audit.key);
                  return (
                    <div key={audit.key} className="py-4 flex items-start gap-4">
                      {passed ? (
                        <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 border border-emerald-100 mt-0.5">
                          <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-rose-50 flex items-center justify-center shrink-0 border border-rose-100 mt-0.5">
                          <svg className="w-3.5 h-3.5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm tracking-tight">{audit.title}</h4>
                        <p className="text-slate-500 text-xs font-medium mt-0.5">
                          {passed ? audit.successDesc : audit.errorDesc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Social Channels */}
            <div className="bg-white p-8 rounded-2xl shadow-md border border-slate-100/80">
              <h3 className="text-slate-900 font-bold text-lg mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                <span>Social Signals</span>
              </h3>
              
              <div className="space-y-4">
                {([
                  { key: "facebook", name: "Facebook", color: "text-[#1877F2]", bg: "bg-[#1877F2]/5" },
                  { key: "twitter", name: "Twitter / X", color: "text-[#000000]", bg: "bg-[#000000]/5" },
                  { key: "linkedin", name: "LinkedIn", color: "text-[#0A66C2]", bg: "bg-[#0A66C2]/5" },
                  { key: "instagram", name: "Instagram", color: "text-[#E1306C]", bg: "bg-[#E1306C]/5" }
                ] as const).map((social) => {
                  const link = results.socials[social.key];
                  return (
                    <div key={social.key} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/30">
                      <div className="flex items-center gap-3">
                        <span className={`font-bold text-sm ${social.color}`}>
                          {social.name}
                        </span>
                      </div>
                      
                      {link ? (
                        <a
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold tracking-tight transition-colors border border-emerald-100 flex items-center gap-1"
                        >
                          <span>Linked</span>
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      ) : (
                        <span className="px-3 py-1 bg-slate-100 text-slate-400 rounded-full text-xs font-bold tracking-tight border border-slate-200/50">
                          Not Found
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* OG Preview & Blog & Keywords */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Open Graph Card Preview */}
            <div className="bg-white p-8 rounded-2xl shadow-md border border-slate-100/80 lg:col-span-1">
              <h3 className="text-slate-900 font-bold text-lg mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>Social Share Preview</span>
              </h3>
              
              {results.openGraph.title || results.openGraph.image ? (
                <div className="border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
                  <div className="h-44 bg-slate-100 relative overflow-hidden flex items-center justify-center border-b border-slate-100">
                    {results.openGraph.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={results.openGraph.image}
                        alt="Open Graph Cover"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=60";
                        }}
                      />
                    ) : (
                      <div className="text-slate-400 font-semibold text-xs tracking-wider uppercase text-center px-4">
                        Image Preview Unavailable
                      </div>
                    )}
                  </div>
                  <div className="p-4 bg-slate-50/50">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {new URL(results.url).hostname}
                    </p>
                    <h4 className="font-bold text-slate-900 text-sm truncate mt-1">
                      {results.openGraph.title || results.meta.title || "No Title Provided"}
                    </h4>
                    <p className="text-slate-500 text-xs line-clamp-2 mt-1 font-medium leading-relaxed">
                      {results.openGraph.description || results.meta.description || "No description provided."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-center flex flex-col items-center justify-center py-12">
                  <svg className="w-10 h-10 text-slate-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  <p className="text-slate-400 text-sm font-semibold">No Open Graph tag preview detected.</p>
                </div>
              )}
            </div>

            {/* Blog & Content Hub Stats */}
            <div className="bg-white p-8 rounded-2xl shadow-md border border-slate-100/80 flex flex-col justify-between">
              <div>
                <h3 className="text-slate-900 font-bold text-lg mb-6 flex items-center gap-2">
                  <svg className="w-5 h-5 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                  </svg>
                  <span>Blog & Content Hub</span>
                </h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50/50 border border-slate-100">
                    <span className="text-slate-500 text-sm font-semibold">Blog Status</span>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      results.blog.detected ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"
                    }`}>
                      {results.blog.detected ? "Detected" : "Not Found"}
                    </span>
                  </div>
                  
                  {results.blog.url && (
                    <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50/50 border border-slate-100">
                      <span className="text-slate-500 text-sm font-semibold">Hub Link</span>
                      <a
                        href={results.blog.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-600 hover:underline text-sm font-bold truncate max-w-[180px] flex items-center gap-1"
                      >
                        <span>Visit Blog</span>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    </div>
                  )}

                  <div className="flex justify-between items-center p-3 rounded-xl bg-slate-50/50 border border-slate-100">
                    <span className="text-slate-500 text-sm font-semibold">Est. Post Elements</span>
                    <span className="font-extrabold text-slate-800 text-sm bg-white border border-slate-100 shadow-sm px-2.5 py-1 rounded-lg">
                      {results.blog.estimatedArticles}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Keyword Density List */}
            <div className="bg-white p-8 rounded-2xl shadow-md border border-slate-100/80 flex flex-col justify-between">
              <div>
                <h3 className="text-slate-900 font-bold text-lg mb-6 flex items-center gap-2">
                  <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                  </svg>
                  <span>Top Keyword Density</span>
                </h3>
                
                <div className="flex flex-wrap gap-2.5">
                  {results.topKeywords.length > 0 ? (
                    results.topKeywords.map((kw, i) => (
                      <div
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-brand-50 border border-brand-100/60 text-brand-700 rounded-xl text-xs font-bold transition-all duration-300 hover:scale-105"
                      >
                        <span>{kw.word}</span>
                        <span className="px-1.5 py-0.5 rounded-md bg-white border border-brand-200 text-brand-500 font-bold text-xxs leading-none">
                          {kw.count}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-center flex flex-col items-center justify-center py-8 w-full">
                      <p className="text-slate-400 text-sm font-semibold">No significant keyword data found.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
