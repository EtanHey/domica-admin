import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Only create client when handler is called, not at module level
function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase environment variables');
  }
  
  return createClient(supabaseUrl, supabaseKey);
}

export async function POST(request: NextRequest) {
  try {
    const { scrapedProperties } = await request.json();

    if (!scrapedProperties || !Array.isArray(scrapedProperties)) {
      return NextResponse.json(
        { error: 'Invalid request: scrapedProperties array required' },
        { status: 400 }
      );
    }

    // Prepare records for upsert
    const records = scrapedProperties.map(prop => ({
      property_url: prop.url,
      property_id: prop.propertyId || null,
      last_scraped_at: new Date().toISOString(),
      title: prop.title || null,
      price: prop.price || null,
      source_list_url: prop.sourceListUrl || null,
      scraped_data: prop.data || null,
      updated_at: new Date().toISOString()
    }));

    // Upsert records (update if exists, insert if not)
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('madlan_scrape_tracking')
      .upsert(records, {
        onConflict: 'property_url',
        ignoreDuplicates: false
      })
      .select();

    if (error) {
      console.error('Error recording scraped properties:', error);
      return NextResponse.json(
        { error: 'Failed to record scraped properties' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      recorded: data?.length || 0,
      message: `Successfully recorded ${data?.length || 0} scraped properties`
    });

  } catch (error) {
    console.error('Error in record-madlan-scraped:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}