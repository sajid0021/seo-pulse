import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get('url');

  if (!targetUrl) {
    return NextResponse.json({ error: 'URL is required' }, { status: 400 });
  }

  try {
    // 1. Fetch the HTML
    const { data: html } = await axios.get(targetUrl, {
      timeout: 10000,
      headers: { 'User-Agent': 'Mozilla/5.0 (SEO Pulse Bot)' }
    });

    const $ = cheerio.load(html);
    let score = 0;
    const issues: string[] = [];

    // 2. Meta Tags
    const title = $('title').text() || $('meta[property="og:title"]').attr('content') || '';
    const description = $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || '';

    if (title) score += 15; else issues.push('Missing Meta Title');
    if (description) score += 15; else issues.push('Missing Meta Description');

    // 3. Open Graph (OG)
    const og = {
      title: $('meta[property="og:title"]').attr('content') || '',
      description: $('meta[property="og:description"]').attr('content') || '',
      image: $('meta[property="og:image"]').attr('content') || '',
      url: $('meta[property="og:url"]').attr('content') || '',
    };
    if (og.title && og.description && og.image) score += 10;

    // 4. Social Media Channels
    const socials: { facebook: string | null; twitter: string | null; linkedin: string | null; instagram: string | null } = {
      facebook: null,
      twitter: null,
      linkedin: null,
      instagram: null,
    };
    $('a').each((_, el) => {
      const href = $(el).attr('href') || '';
      if (href.includes('facebook.com') && !socials.facebook) socials.facebook = href;
      if ((href.includes('twitter.com') || href.includes('x.com')) && !socials.twitter) socials.twitter = href;
      if (href.includes('linkedin.com') && !socials.linkedin) socials.linkedin = href;
      if (href.includes('instagram.com') && !socials.instagram) socials.instagram = href;
    });
    const socialCount = Object.values(socials).filter(Boolean).length;
    score += Math.min(socialCount * 5, 20); // Max 20 points for socials

    // 5. Keywords (Simple density check)
    const bodyText = $('body').text().toLowerCase();
    const words = bodyText.match(/\b[a-z]{4,}\b/g) || [];
    const stopWords = new Set(['this', 'that', 'with', 'from', 'have', 'been', 'will', 'they', 'their', 'what', 'which', 'when', 'make', 'like', 'just', 'over', 'such', 'take', 'than', 'could', 'into', 'time', 'very', 'your', 'about', 'some', 'only', 'other', 'more', 'then', 'also', 'back', 'after', 'used', 'work', 'first', 'well', 'even', 'want', 'because', 'these', 'does', 'most', 'find', 'here', 'thing', 'many']);
    
    const wordFreq: Record<string, number> = {};
    words.forEach(word => {
      if (!stopWords.has(word)) wordFreq[word] = (wordFreq[word] || 0) + 1;
    });
    const topKeywords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word, count]) => ({ word, count }));

    if (topKeywords.length > 0) score += 10;

    // 6. Blog & Article Detection
    let blogUrl: string | null = null;
    let articleCount = 0;
    
    // Check for /blog, /news, /articles in internal links
    $('a').each((_, el) => {
      const href = $(el).attr('href') || '';
      if ((href.endsWith('/blog') || href.endsWith('/blog/') || href.includes('/blog/') || href.includes('/news/')) && !blogUrl) {
        blogUrl = href.startsWith('http') ? href : new URL(href, targetUrl).href;
      }
    });

    // Count <article> tags or common blog post classes
    articleCount = $('article').length;
    if (articleCount === 0) {
       // Fallback: count divs with class containing 'post' or 'article'
       articleCount = $('[class*="post"], [class*="article"]').length;
    }
    
    if (blogUrl) score += 10;
    if (articleCount > 0) score += 10;

    // Cap score at 100
    score = Math.min(score, 100);

    return NextResponse.json({
      url: targetUrl,
      seoScore: score,
      issues,
      meta: { title, description },
      openGraph: og,
      socials,
      topKeywords,
      blog: {
        detected: !!blogUrl,
        url: blogUrl,
        estimatedArticles: articleCount
      }
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to analyze URL. It might be blocking bots or is unreachable.' }, { status: 500 });
  }
}
