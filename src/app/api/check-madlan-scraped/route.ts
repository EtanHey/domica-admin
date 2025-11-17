import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Only create client when handler is called, not at module level
function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase environment variables');
  }

  return createClient(supabaseUrl, supabaseKey);
}

export async function POST(request: NextRequest) {
  try {
    const { urls } = await request.json();

    if (!urls || !Array.isArray(urls)) {
      return NextResponse.json(
        { error: 'Invalid request: urls array required' },
        { status: 400 }
      );
    }

    // Check which URLs already exist in our properties table
    const supabase = getSupabase();

    // Extract just the pathname from each URL for comparison
    const urlPatterns = urls.map(url => {
      try {
        const urlObj = new URL(url);
        // Create a pattern that matches the URL with or without query parameters
        return `${urlObj.origin}${urlObj.pathname}%`;
      } catch {
        return url;
      }
    });

    // We need to check each URL pattern individually since Supabase doesn't support OR with LIKE
    const existingProperties: any[] = [];

    for (const pattern of urlPatterns) {
      const { data, error } = await supabase
        .from('properties')
        .select('source_url, created_at, last_seen_at, updated_at, title, price_per_month')
        .eq('source_platform', 'madlan')
        .like('source_url', pattern);

      if (!error && data && data.length > 0) {
        existingProperties.push(...data);
      }
    }

    // Categorize URLs
    const toScrape: string[] = [];
    const alreadyScraped: Array<{
      url: string;
      lastScrapedAt: string;
      title?: string;
      price?: number;
    }> = [];

    // Check each URL against the existing properties
    for (const url of urls) {
      // Check if any existing property matches this URL pattern
      let found = false;
      for (const existing of existingProperties) {
        try {
          const existingUrlObj = new URL(existing.source_url);
          const checkUrlObj = new URL(url);

          // Match if the origin and pathname are the same (ignoring query params)
          if (existingUrlObj.origin === checkUrlObj.origin &&
              existingUrlObj.pathname === checkUrlObj.pathname) {
            alreadyScraped.push({
              url,
              lastScrapedAt: existing.last_seen_at || existing.updated_at || existing.created_at,
              title: existing.title,
              price: existing.price_per_month
            });
            found = true;
            break;
          }
        } catch (e) {
          // If URL parsing fails, do exact match
          if (existing.source_url === url) {
            alreadyScraped.push({
              url,
              lastScrapedAt: existing.last_seen_at || existing.updated_at || existing.created_at,
              title: existing.title,
              price: existing.price_per_month
            });
            found = true;
            break;
          }
        }
      }

      if (!found) {
        toScrape.push(url);
      }
    }

    console.log(`Check results: ${toScrape.length} to scrape, ${alreadyScraped.length} already scraped`);

    return NextResponse.json({
      toScrape,
      alreadyScraped,
      summary: {
        total: urls.length,
        needsScraping: toScrape.length,
        recentlyScraped: alreadyScraped.length,
        savedApiCalls: alreadyScraped.length
      }
    });

  } catch (error) {
    console.error('Error in check-madlan-scraped:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}