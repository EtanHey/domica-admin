import { NextRequest, NextResponse } from 'next/server';
import { progressTracker } from '@/lib/progress-tracker';

interface MadlanListing {
  id: string;
  title: string;
  price: number;
  address: string;
  city: string;
  neighborhood: string;
  rooms: number;
  area: number;
  floor: number;
  totalFloors: number;
  propertyType: string;
  description: string;
  images: string[];
  amenities: string[];
  entryDate: string;
  publishDate: string;
  contactName: string;
  contactPhone: string;
  isPromoted: boolean;
  sourceUrl?: string;
}

// Helper function to scrape a single Madlan property
async function scrapeSingleMadlanProperty(
  fullUrl: string,
  firecrawlApiKey: string,
  index: number
): Promise<MadlanListing | null> {
  console.log(`Scraping property: ${fullUrl}`);

  try {
    const propResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${firecrawlApiKey}`,
      },
      body: JSON.stringify({
        url: fullUrl,
        formats: ['extract'],
        onlyMainContent: false,
        waitFor: 2000,
        extract: {
          prompt: 'Extract detailed property information from this Madlan property page. Get the actual contact person name (like יורי, מאור) from the contact section, NOT company names. Extract all amenities that are listed as available. Get all images from the gallery.',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string', description: 'Property title or full address' },
              price: { type: 'string', description: 'Monthly rental price in shekels' },
              address: { type: 'string', description: 'Street address' },
              city: { type: 'string', description: 'City name' },
              neighborhood: { type: 'string', description: 'Neighborhood or area name' },
              rooms: { type: 'string', description: 'Number of rooms (e.g. "3.5 חד׳")' },
              area: { type: 'string', description: 'Area in square meters (e.g. "90 מ״ר")' },
              floor: { type: 'string', description: 'Floor information (e.g. "קומה 2", "קומת קרקע", "מרתף")' },
              propertyType: { type: 'string', description: 'Type of property (דירה, בית פרטי, etc.)' },
              description: { type: 'string', description: 'Full property description text' },
              images: {
                type: 'array',
                items: { type: 'string' },
                description: 'ALL image URLs from the property gallery - main image, all gallery images, thumbnails'
              },
              amenities: {
                type: 'array',
                items: { type: 'string' },
                description: 'List of amenities that are available in the property: חניה, מעלית, מרפסת, מיזוג אוויר, ממ״ד, מחסן, etc.'
              },
              parking: { type: 'boolean', description: 'Has parking' },
              elevator: { type: 'boolean', description: 'Has elevator' },
              balcony: { type: 'boolean', description: 'Has balcony' },
              airCondition: { type: 'boolean', description: 'Has air conditioning' },
              safeRoom: { type: 'boolean', description: 'Has safe room (ממ״ד)' },
              storage: { type: 'boolean', description: 'Has storage' },
              renovated: { type: 'boolean', description: 'Is renovated' },
              accessible: { type: 'boolean', description: 'Wheelchair accessible' },
              furnished: { type: 'string', description: 'Furniture status: ללא ריהוט, ריהוט חלקי, ריהוט מלא' },
              contactName: { type: 'string', description: 'ACTUAL contact person name from יצירת קשר section (e.g., יורי, מאור, רונית) - NOT company names' },
              contactPhone: { type: 'string', description: 'Contact phone number' },
              entryDate: { type: 'string', description: 'Entry date or availability' },
              publishDate: { type: 'string', description: 'Publication date' }
            }
          }
        }
      }),
    });

    if (propResponse.ok) {
      const propData = await propResponse.json();

      if (propData.success && propData.data?.extract) {
        const prop = propData.data.extract;

        // Parse floor information
        const floorStr = prop.floor?.toString() || '';
        let floor = 0;
        let totalFloors = 0;

        if (floorStr.includes('קומה')) {
          const floorMatch = floorStr.match(/קומה\s*(\d+)/);
          if (floorMatch) {
            floor = parseInt(floorMatch[1]);
          }
        } else if (floorStr.includes('מרתף')) {
          floor = -1;
        } else if (floorStr.includes('קומת קרקע')) {
          floor = 0;
        } else if (floorStr.match(/^\d+$/)) {
          floor = parseInt(floorStr);
        }

        // Build amenities array from extracted data
        const extractedAmenities: string[] = [];

        // Add amenities from the amenities array
        if (Array.isArray(prop.amenities)) {
          extractedAmenities.push(...prop.amenities);
        }

        // Add amenities based on boolean fields
        if (prop.parking) extractedAmenities.push('חניה');
        if (prop.elevator) extractedAmenities.push('מעלית');
        if (prop.balcony) extractedAmenities.push('מרפסת');
        if (prop.airCondition) extractedAmenities.push('מיזוג אוויר');
        if (prop.renovated) extractedAmenities.push('משופצת');
        if (prop.accessible) extractedAmenities.push('גישה לנכים');
        if (prop.safeRoom) extractedAmenities.push('ממ״ד');
        if (prop.storage) extractedAmenities.push('מחסן');

        // Add furniture status if present
        if (prop.furnished && prop.furnished !== 'ללא ריהוט') {
          extractedAmenities.push(prop.furnished);
        }

        // Remove duplicates
        const uniqueAmenities = [...new Set(extractedAmenities)];

        // Extract the actual property ID from the source URL if available
        let propertyId = `madlan_${Date.now()}_${index}`;
        if (fullUrl) {
          const urlMatch = fullUrl.match(/\/listings\/([^/?]+)/);
          if (urlMatch && urlMatch[1]) {
            propertyId = urlMatch[1];  // Use the actual Madlan property ID
          }
        }

        const listing: MadlanListing = {
          id: propertyId,
          title: prop.title || 'דירה להשכרה',
          price: parseInt(prop.price?.toString().replace(/[^\d]/g, '') || '0'),
          address: prop.address || '',
          city: prop.city || '',
          neighborhood: prop.neighborhood || '',
          rooms: parseFloat(prop.rooms?.toString().replace(/[^\d.]/g, '') || '0'),
          area: parseInt(prop.area?.toString().replace(/[^\d]/g, '') || '0'),
          floor: floor,
          totalFloors: totalFloors,
          propertyType: prop.propertyType || 'דירה',
          description: prop.description || '',
          images: Array.isArray(prop.images) ? prop.images : [],
          amenities: uniqueAmenities,
          entryDate: prop.entryDate || new Date().toISOString().split('T')[0],
          publishDate: prop.publishDate || new Date().toISOString().split('T')[0],
          contactName: prop.contactName || '',
          contactPhone: prop.contactPhone || '',
          isPromoted: false,
          sourceUrl: fullUrl
        };

        console.log(`✓ Scraped: ${listing.title} - Contact: ${listing.contactName}`);
        return listing;
      }
    }
    return null;
  } catch (propError) {
    console.error(`Failed to scrape property:`, propError);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url, sessionId, checkRecent = false } = await request.json();

    if (!url || !url.includes('madlan.co.il')) {
      return NextResponse.json(
        { error: 'כתובת URL לא תקינה' },
        { status: 400 }
      );
    }

    // Clean up URL - remove bbox parameter which causes issues
    const cleanUrl = url.replace(/[&?]bbox=[^&]*/g, '');

    // Primary approach: Use Firecrawl API directly
    const firecrawlApiKey = process.env.FIRECRAWL_API_KEY;

    if (firecrawlApiKey) {
      try {
        // Parse URL to check path structure
        const urlObj = new URL(cleanUrl);
        const pathParts = urlObj.pathname.split('/').filter(p => p);

        // Check if this is a single property URL by looking at the path structure
        // Single property URLs have patterns like:
        // - /listings/6DwksLC1cf1 (individual listing with ID)
        // - /for-rent/city/propertyId (alternative format)
        // - /property/ABC123
        // List pages have patterns like:
        // - /listings (without specific ID)
        // - /for-rent/city (general listing pages)

        let isSingleProperty = false;

        // Check various single property URL patterns
        if (pathParts.length >= 2) {
          // Pattern: /listings/{ID} where ID is alphanumeric (like 6DwksLC1cf1)
          if (pathParts[0] === 'listings' && pathParts[1]) {
            // Check if the second part is a property ID (alphanumeric, typically 10-15 chars)
            const potentialId = pathParts[1];
            if (/^[a-zA-Z0-9]{8,}$/.test(potentialId)) {
              isSingleProperty = true;
            }
          }
          // Pattern: /for-rent/{city}/{propertyId} or /for-sale/{city}/{propertyId}
          // City can be in Hebrew (encoded)
          else if ((pathParts[0] === 'for-rent' || pathParts[0] === 'for-sale') && pathParts.length === 3) {
            // The third part should be a numeric property ID
            if (/^\d+$/.test(pathParts[2])) {
              isSingleProperty = true;
            }
          }
          // Pattern: /property/{ID}
          else if (pathParts[0] === 'property' && pathParts[1]) {
            isSingleProperty = true;
          }
        }

        console.log('URL Analysis:', {
          url: cleanUrl,
          pathname: urlObj.pathname,
          pathParts,
          isSingleProperty
        });

        if (isSingleProperty) {
          // Single property scraping mode
          // Remove query parameters for cleaner scraping
          const singlePropertyUrl = urlObj.origin + urlObj.pathname;
          console.log('Detected single property URL:', singlePropertyUrl);

          // Check if we already scraped this property recently
          const checkResponse = await fetch(`${request.nextUrl.origin}/api/check-madlan-scraped`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ urls: [singlePropertyUrl] })
          });

          const checkData = await checkResponse.json();

          if (checkData.alreadyScraped && checkData.alreadyScraped.length > 0) {
            const existing = checkData.alreadyScraped[0];

            // Check how old the existing scrape is
            const scrapedDate = new Date(existing.lastScrapedAt);
            const now = new Date();
            const daysSinceScraped = (now.getTime() - scrapedDate.getTime()) / (1000 * 60 * 60 * 24);

            console.log(`Property exists: ${existing.title}, scraped ${daysSinceScraped.toFixed(1)} days ago`);

            // Allow re-scraping if it's been more than 7 days
            const RESCRAPE_AFTER_DAYS = 7;

            if (daysSinceScraped < RESCRAPE_AFTER_DAYS) {
              // Property was recently scraped
              console.log(`Property scraped too recently (${daysSinceScraped.toFixed(1)} < ${RESCRAPE_AFTER_DAYS} days)`);

              if (sessionId) {
                progressTracker.updateProgress(sessionId, {
                  stage: 'complete',
                  message: `הנכס כבר נגרד לאחרונה: ${existing.title}`,
                  percentage: 100
                });
              }

              return NextResponse.json({
                listings: [],
                sessionId,
                alreadyExists: true,
                existingProperty: existing,
                summary: {
                  totalFound: 0,
                  newlyScraped: 0,
                  skippedRecent: 1,
                  savedApiCalls: 1
                }
              });
            } else {
              // Property is old enough to re-scrape for updates
              console.log(`Property is old enough to re-scrape (${daysSinceScraped.toFixed(1)} >= ${RESCRAPE_AFTER_DAYS} days)`);
              // Continue with scraping...
            }
          }

          if (sessionId) {
            progressTracker.updateProgress(sessionId, {
              stage: 'scraping',
              message: 'מגרד נכס בודד...',
              percentage: 20
            });
          }

          // Track if this is an update
          let existingPropertyForUpdate = null;
          if (checkData.alreadyScraped && checkData.alreadyScraped.length > 0) {
            const existing = checkData.alreadyScraped[0];
            const scrapedDate = new Date(existing.lastScrapedAt);
            const now = new Date();
            const daysSinceScraped = (now.getTime() - scrapedDate.getTime()) / (1000 * 60 * 60 * 24);

            if (daysSinceScraped >= 7) {
              // This is an update, not a new property
              existingPropertyForUpdate = existing;
            }
          }

          // Scrape the single property directly
          const listing = await scrapeSingleMadlanProperty(singlePropertyUrl, firecrawlApiKey, 0);

          if (listing) {
            // Add source URL to the listing
            listing.sourceUrl = singlePropertyUrl;
            // Update progress
            if (sessionId) {
              progressTracker.updateProgress(sessionId, {
                stage: 'complete',
                message: existingPropertyForUpdate ?
                  `עדכון הושלם! הנכס עודכן` :
                  'גירוד הושלם! נמצא נכס אחד',
                percentage: 100
              });
            }

            return NextResponse.json({
              listings: [listing],
              sessionId,
              isUpdate: !!existingPropertyForUpdate,
              existingProperty: existingPropertyForUpdate,
              summary: {
                totalFound: 1,
                newlyScraped: existingPropertyForUpdate ? 0 : 1,
                updated: existingPropertyForUpdate ? 1 : 0,
                skippedRecent: 0,
                savedApiCalls: 0
              }
            });
          } else {
            if (sessionId) {
              progressTracker.updateProgress(sessionId, {
                stage: 'error',
                message: 'לא הצלחנו לגרד את הנכס',
                error: 'Failed to scrape property'
              });
            }
            throw new Error('לא הצלחנו לגרד נתונים מהנכס');
          }
        }

        // List page scraping mode with pagination support
        // Initialize progress tracking
        if (sessionId) {
          progressTracker.updateProgress(sessionId, {
            stage: 'urls',
            message: 'מחפש קישורי נכסים...',
            percentage: 5
          });
        }

        console.log('Step 1: Getting property URLs from list page:', cleanUrl);

        // Collect all property URLs from all pages
        let allPropertyUrls: Array<{ url: string; title?: string; price?: string }> = [];
        let currentPageUrl = cleanUrl;
        let currentPage = 1;
        const MAX_PAGES = parseInt(process.env.MADLAN_MAX_PAGES || '3'); // Limit pagination to avoid infinite loops

        // Extract properties from each page
        while (currentPage <= MAX_PAGES) {
          console.log(`Fetching page ${currentPage}...`);

          // Update progress for pagination
          if (sessionId && currentPage > 1) {
            progressTracker.updateProgress(sessionId, {
              stage: 'urls',
              message: `סורק עמוד ${currentPage}...`,
              percentage: 5 + (currentPage - 1) * 3
            });
          }

          const listResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${firecrawlApiKey}`,
            },
            body: JSON.stringify({
              url: currentPageUrl,
              formats: ['extract'],
              onlyMainContent: false,
              waitFor: 3000,
              extract: {
                prompt: 'Extract all property listing URLs from this Madlan search results page. Also find the "next page" button URL if it exists. Look for pagination controls.',
                schema: {
                  type: 'object',
                  properties: {
                    propertyUrls: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          url: { type: 'string', description: 'Full URL to the property detail page' },
                          title: { type: 'string', description: 'Property title or address' },
                          price: { type: 'string', description: 'Monthly rental price in shekels' },
                        }
                      }
                    },
                    nextPageUrl: {
                      type: 'string',
                      description: 'URL of the next page button if exists (look for pagination arrows, "הבא", or page numbers)'
                    },
                    hasMorePages: {
                      type: 'boolean',
                      description: 'Whether there are more pages available'
                    }
                  }
                }
              }
            }),
          });

          if (!listResponse.ok) {
            console.error(`Failed to fetch page ${currentPage}`);
            break;
          }

          const listData = await listResponse.json();
          const pageUrls = listData.data?.extract?.propertyUrls || [];
          const nextPageUrl = listData.data?.extract?.nextPageUrl;
          const hasMorePages = listData.data?.extract?.hasMorePages;

          console.log(`Found ${pageUrls.length} properties on page ${currentPage}`);

          if (pageUrls.length > 0) {
            allPropertyUrls = allPropertyUrls.concat(pageUrls);
          }

          // Check if we should continue to next page
          if (!hasMorePages || !nextPageUrl || pageUrls.length === 0) {
            console.log('No more pages to fetch');
            break;
          }

          // Prepare next page URL
          currentPageUrl = nextPageUrl.startsWith('http')
            ? nextPageUrl
            : `https://www.madlan.co.il${nextPageUrl}`;
          currentPage++;

          // Small delay between page requests
          if (currentPage <= MAX_PAGES) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }

        const foundUrls = allPropertyUrls.length;
        console.log(`Total property URLs found across ${currentPage} page(s):`, foundUrls);

        if (foundUrls === 0) {
          if (sessionId) {
            progressTracker.updateProgress(sessionId, {
              stage: 'error',
              message: 'לא נמצאו קישורי נכסים',
              error: 'No property URLs found'
            });
          }
          throw new Error('No property URLs found');
        }

        const propertyUrls = allPropertyUrls;
        
        // Only check for recently scraped if explicitly enabled
        let urlsToScrape = propertyUrls;
        let skipCount = 0;
        
        if (checkRecent) {
          // Step 1.5: Check which properties were recently scraped
          console.log('Step 1.5: Checking for recently scraped properties...');
          
          // Prepare full URLs for checking
          const fullUrls = propertyUrls.map((propUrlData: { url: string }) => {
            const propUrl = propUrlData.url;
            return propUrl.startsWith('http') 
              ? propUrl 
              : `https://www.madlan.co.il${propUrl}`;
          });
          
          // Check against database
          try {
            const checkResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/check-madlan-scraped`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ urls: fullUrls }),
            });
            
            if (checkResponse.ok) {
              const checkData = await checkResponse.json();
              console.log(`Found ${checkData.summary.recentlyScraped} recently scraped properties, will skip them`);
              
              // Filter out recently scraped URLs
              if (checkData.toScrape.length < propertyUrls.length) {
                const toScrapeSet = new Set(checkData.toScrape);
                urlsToScrape = propertyUrls.filter((propUrlData: { url: string }) => {
                  const fullUrl = propUrlData.url.startsWith('http') 
                    ? propUrlData.url 
                    : `https://www.madlan.co.il${propUrlData.url}`;
                  return toScrapeSet.has(fullUrl);
                });
                skipCount = checkData.summary.recentlyScraped;
                
                // Update progress to show we're skipping some
                if (sessionId && skipCount > 0) {
                  progressTracker.updateProgress(sessionId, {
                    stage: 'urls',
                    message: `דילגנו על ${skipCount} נכסים שנסרקו לאחרונה, מתחיל גירוד של ${urlsToScrape.length} נכסים חדשים...`,
                    total: urlsToScrape.length,
                    completed: 0,
                    percentage: 12
                  });
                }
              }
            }
          } catch (checkError) {
            console.error('Failed to check recently scraped properties, proceeding with all:', checkError);
          }
        }
        
        const listings: MadlanListing[] = [];
        let completedCount = 0;
        const scrapedRecords: Array<{ url: string; title?: string; price?: number; data?: any }> = [];
        
        // Step 2: Scrape each individual property page in parallel
        console.log('Step 2: Scraping individual property pages in parallel...');
        
        const BATCH_SIZE = parseInt(process.env.MADLAN_BATCH_SIZE || '5'); // Process N properties at a time
        const MAX_PROPERTIES = process.env.NODE_ENV === 'production' 
          ? parseInt(process.env.MADLAN_MAX_PROPERTIES || '50') // Production: default 50, configurable
          : parseInt(process.env.MADLAN_MAX_PROPERTIES || '10'); // Development: default 10
        
        // Update progress with found URLs
        if (sessionId) {
          const actualTotal = Math.min(urlsToScrape.length, MAX_PROPERTIES);
          progressTracker.updateProgress(sessionId, {
            stage: 'urls',
            message: skipCount > 0 
              ? `נמצאו ${foundUrls} נכסים, דילגנו על ${skipCount} שנסרקו לאחרונה, מתחיל גירוד של ${actualTotal} נכסים חדשים...`
              : `נמצאו ${foundUrls} נכסים, מתחיל גירוד...`,
            total: actualTotal,
            completed: 0,
            percentage: 15
          });
        }
        
        console.log(`Configuration: Batch size=${BATCH_SIZE}, Max properties=${MAX_PROPERTIES}, Environment=${process.env.NODE_ENV || 'development'}`);
        console.log(`Will scrape ${urlsToScrape.length} properties (skipped ${skipCount} recently scraped)`);
        const propertiesToScrape = urlsToScrape.slice(0, Math.min(urlsToScrape.length, MAX_PROPERTIES));
        
        // Process in batches
        for (let batchStart = 0; batchStart < propertiesToScrape.length; batchStart += BATCH_SIZE) {
          const batch = propertiesToScrape.slice(batchStart, Math.min(batchStart + BATCH_SIZE, propertiesToScrape.length));
          const batchNum = Math.floor(batchStart / BATCH_SIZE) + 1;
          const totalBatches = Math.ceil(propertiesToScrape.length / BATCH_SIZE);
          
          console.log(`Processing batch ${batchNum}/${totalBatches} (${batch.length} properties)`);
          
          // Update progress for batch start
          if (sessionId) {
            progressTracker.updateProgress(sessionId, {
              stage: 'scraping',
              message: `מעבד חבילה ${batchNum}/${totalBatches} (${batch.length} נכסים)`,
              current: batchStart + 1,
              total: propertiesToScrape.length,
              completed: completedCount,
              percentage: progressTracker.calculatePercentage('scraping', batchStart, propertiesToScrape.length)
            });
          }
          
          const batchPromises = batch.map(async (propUrlData: { url: string; title?: string; price?: string }, batchIndex: number) => {
            const globalIndex = batchStart + batchIndex;
            const propUrl = propUrlData.url;

            // Ensure URL is absolute
            const fullUrl = propUrl.startsWith('http')
              ? propUrl
              : `https://www.madlan.co.il${propUrl}`;

            console.log(`Scraping property ${globalIndex + 1}/${propertiesToScrape.length}: ${fullUrl}`);

            // Use the extracted helper function
            const listing = await scrapeSingleMadlanProperty(fullUrl, firecrawlApiKey, globalIndex);

            if (listing) {
              // Override with fallback data if needed
              if (!listing.title && propUrlData.title) {
                listing.title = propUrlData.title;
              }
              if (listing.price === 0 && propUrlData.price) {
                listing.price = parseInt(propUrlData.price.replace(/[^\d]/g, '') || '0');
              }

              // Record this property as scraped
              scrapedRecords.push({
                url: fullUrl,
                title: listing.title,
                price: listing.price,
                data: listing
              });
            }

            return listing;
          });
          
          // Wait for batch to complete and add to listings
          const batchResults = await Promise.all(batchPromises);
          const validListings = batchResults.filter((listing): listing is MadlanListing => listing !== null);
          listings.push(...validListings);
          completedCount += validListings.length;
          
          // Update progress after batch completion
          if (sessionId) {
            progressTracker.updateProgress(sessionId, {
              stage: 'scraping',
              message: `הושלמה חבילה ${batchNum}/${totalBatches} - נמצאו ${validListings.length} נכסים`,
              current: batchStart + batch.length,
              total: propertiesToScrape.length,
              completed: completedCount,
              percentage: progressTracker.calculatePercentage('scraping', batchStart + batch.length, propertiesToScrape.length)
            });
          }
          
          // Small delay between batches to avoid rate limits
          if (batchStart + BATCH_SIZE < propertiesToScrape.length) {
            const delayMs = parseInt(process.env.MADLAN_BATCH_DELAY || '1000');
            await new Promise(resolve => setTimeout(resolve, delayMs));
          }
        }

        console.log(`Successfully scraped ${listings.length} properties`);
        
        // Record all scraped properties in the tracking table (non-blocking)
        if (checkRecent && scrapedRecords.length > 0) {
          // Fire and forget - don't wait for the response
          fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/record-madlan-scraped`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
              scrapedProperties: scrapedRecords.map(record => ({
                ...record,
                sourceListUrl: cleanUrl
              }))
            }),
          }).then(response => {
            if (response.ok) {
              response.json().then(data => {
                console.log(`Recorded ${data.recorded} scraped properties for future reference`);
              });
            }
          }).catch(recordError => {
            console.error('Failed to record scraped properties:', recordError);
          });
        }
        
        // Update final progress
        if (sessionId) {
          progressTracker.updateProgress(sessionId, {
            stage: 'complete',
            message: skipCount > 0 
              ? `גירוד הושלם! נמצאו ${listings.length} נכסים חדשים (דילגנו על ${skipCount} שנסרקו לאחרונה)`
              : `גירוד הושלם! נמצאו ${listings.length} נכסים`,
            percentage: 100
          });
        }
        
        if (listings.length > 0) {
          return NextResponse.json({ 
            listings, 
            sessionId,
            summary: {
              totalFound: foundUrls,
              newlyScraped: listings.length,
              skippedRecent: skipCount,
              savedApiCalls: skipCount
            }
          });
        } else {
          if (sessionId) {
            progressTracker.updateProgress(sessionId, {
              stage: 'error',
              message: 'לא נמצאו נכסים',
              error: 'No properties found'
            });
          }
          throw new Error('לא הצלחנו לגרד נתונים מהנכסים');
        }
        
      } catch (firecrawlError) {
        console.error('Firecrawl failed:', firecrawlError);
        
        // Update progress with error
        if (sessionId) {
          progressTracker.updateProgress(sessionId, {
            stage: 'error',
            message: 'שגיאה בגירוד הנתונים',
            error: firecrawlError instanceof Error ? firecrawlError.message : 'Unknown error'
          });
        }
        
        return NextResponse.json({ 
          error: 'לא ניתן לגרד נתונים מהעמוד כרגע. אנא נסו שנית מאוחר יותר.',
          listings: []
        });
      }
    }

    // If no API key, return error
    return NextResponse.json({ 
      error: 'חסר API key לגירוד נתונים',
      listings: []
    });

  } catch (error) {
    console.error('Madlan scraping error:', error);
    return NextResponse.json(
      { error: 'שגיאה פנימית בשרת' },
      { status: 500 }
    );
  }
}