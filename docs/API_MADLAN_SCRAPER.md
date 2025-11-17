# Madlan Scraper API Documentation

## Overview
The Madlan scraper API allows you to extract rental property data from Madlan.co.il. It now supports both **list page scraping** (multiple properties) and **single property scraping**.

## Endpoint
`POST /api/scrape-madlan`

## Features

### 1. Single Property Scraping (NEW!)
Scrape individual property pages directly.

**Request:**
```json
{
  "url": "https://www.madlan.co.il/listing/12345678",
  "sessionId": "optional-session-id"
}
```

**Supported URL Patterns:**
- `/listing/[id]` - Individual listing pages
- `/property/[id]` - Property detail pages
- Direct property URLs ending with alphanumeric IDs

### 2. List Page Scraping
Scrape multiple properties from search result pages.

**Request:**
```json
{
  "url": "https://www.madlan.co.il/for-rent/תל-אביב-יפו",
  "sessionId": "optional-session-id",
  "checkRecent": false
}
```

**Parameters:**
- `url` (required): Madlan URL (single property or search results)
- `sessionId` (optional): Track scraping progress
- `checkRecent` (optional): Skip recently scraped properties (list mode only)

## Response Format

```json
{
  "listings": [
    {
      "id": "madlan_1234567890_0",
      "title": "דירת 3 חדרים בתל אביב",
      "price": 5500,
      "address": "דיזנגוף 100",
      "city": "תל אביב",
      "neighborhood": "מרכז העיר",
      "rooms": 3,
      "area": 75,
      "floor": 2,
      "totalFloors": 4,
      "propertyType": "דירה",
      "description": "דירה מרווחת ומוארת...",
      "images": ["url1", "url2"],
      "amenities": ["חניה", "מעלית", "מרפסת"],
      "entryDate": "2025-01-01",
      "publishDate": "2024-12-01",
      "contactName": "יוסי",
      "contactPhone": "050-1234567",
      "isPromoted": false,
      "sourceUrl": "https://www.madlan.co.il/listing/12345678"
    }
  ],
  "sessionId": "session-123",
  "summary": {
    "totalFound": 1,
    "newlyScraped": 1,
    "skippedRecent": 0,
    "savedApiCalls": 0
  }
}
```

## Data Extracted

### Property Details
- **Basic Info**: Title, price, address, city, neighborhood
- **Property Specs**: Rooms, area (m²), floor, property type
- **Description**: Full property description
- **Images**: All gallery images
- **Contact**: Name and phone number

### Amenities
The scraper extracts and normalizes amenities:
- חניה (Parking)
- מעלית (Elevator)
- מרפסת (Balcony)
- מיזוג אוויר (Air conditioning)
- ממ״ד (Safe room)
- מחסן (Storage)
- משופצת (Renovated)
- גישה לנכים (Accessible)
- Furniture status

## Configuration

### Environment Variables
```bash
# Required
FIRECRAWL_API_KEY=your-api-key

# Optional (for list mode)
MADLAN_BATCH_SIZE=5          # Properties per batch
MADLAN_MAX_PROPERTIES=50     # Max properties to scrape
MADLAN_BATCH_DELAY=1000      # Delay between batches (ms)
MADLAN_MAX_PAGES=3           # Max pages to paginate (list mode only)
```

## Usage Examples

### Single Property
```javascript
// Scrape one property
const response = await fetch('/api/scrape-madlan', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    url: 'https://www.madlan.co.il/listing/abc123'
  })
});

const data = await response.json();
const property = data.listings[0];
```

### Multiple Properties
```javascript
// Scrape search results
const response = await fetch('/api/scrape-madlan', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    url: 'https://www.madlan.co.il/for-rent/רחובות',
    checkRecent: true  // Skip recently scraped
  })
});

const data = await response.json();
console.log(`Found ${data.listings.length} new properties`);
```

## Error Handling

The API returns appropriate error messages:
- `400` - Invalid URL (not a Madlan URL)
- `500` - Server error during scraping

```json
{
  "error": "כתובת URL לא תקינה",
  "listings": []
}
```

## Performance Notes

### Single Property Mode
- Faster response (~2-3 seconds)
- No batching needed
- No pagination (single property only)
- Ideal for real-time property viewing

### List Mode with Pagination
- **NEW**: Automatically paginates through multiple result pages
- Fetches up to 3 pages by default (configurable via `MADLAN_MAX_PAGES`)
- Collects all property URLs before scraping
- Progress updates show current page being processed
- Processes in batches to avoid rate limits
- Default: 5 properties per batch
- Can skip recently scraped properties
- Production: Up to 50 properties total
- Development: Up to 10 properties total

### Pagination Details
- Only applies to list/search result pages
- Single properties never paginate
- Detects "next page" buttons automatically
- Stops when no more pages are found
- 1 second delay between page requests

## Integration with Database

The scraper integrates with the duplicate detection system:
1. Properties are automatically checked for duplicates
2. Cross-platform detection (Madlan, Facebook, Yad2)
3. Confidence scoring prevents false positives

## Best Practices

1. **Use Single Mode When:**
   - User clicks on a specific property
   - Need real-time data for one listing
   - Testing or debugging

2. **Use List Mode When:**
   - Initial data population
   - Scheduled bulk updates
   - Market analysis

3. **Enable `checkRecent` to:**
   - Save API calls
   - Avoid duplicate scraping
   - Speed up bulk operations