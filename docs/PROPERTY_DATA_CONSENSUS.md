# Property Data Consensus Across Platforms

## Data Coverage Analysis (as of 2025)

### 📊 Field Availability by Platform

| Field | Facebook | Yad2 | Madlan | Notes |
|-------|----------|------|---------|-------|
| **Title** | ✅ 100% | ✅ 100% | ✅ 100% | Always available |
| **Description** | ✅ 100% | ✅ 100% | ✅ 100% | Always available |
| **Price** | ❌ 9.8% | ✅ 100% | ✅ 100% | Facebook often missing |
| **Bedrooms** | ✅ 93.9% | ✅ 100% | ✅ 100% | High coverage |
| **Bathrooms** | ❌ 1.2% | ❌ 2.3% | ❌ 0% | Rarely provided |
| **Square Meters** | ❌ 1.8% | ✅ 100% | ✅ 100% | Facebook lacks this |
| **Property Type** | ✅ 98.8% | ✅ 97.7% | ✅ 100% | High coverage |
| **Phone** | ✅ 75.5% | ❌ 2.3% | ✅ 100% | Yad2 hides phones |
| **Available Date** | ✅ 98.8% | ❌ 0% | ✅ 85.5% | Yad2 never provides |
| **City** | ✅ 99.4% | ✅ 100% | ✅ 100% | High coverage |
| **Neighborhood** | ✅ 99.4% | ❌ 2.3% | ✅ 100% | Yad2 lacks detail |
| **Address** | ✅ 99.4% | ❌ 2.3% | ✅ 100% | Yad2 lacks detail |
| **GPS Coordinates** | ❌ 0% | ❌ 0% | ❌ 0% | Never provided |

### 🏠 Property Core Fields Consensus

#### Always Available (100% across all platforms):
- `title` - Property title/headline
- `description` - Full property description

#### Usually Available (>90% coverage):
- `bedrooms` - Number of bedrooms (integer)
- `property_type` - Type of property (דירה, בית פרטי, etc.)
- `city` - City location

#### Platform-Specific Availability:

**Facebook Strengths:**
- Phone numbers (75.5%)
- Available dates (98.8%)
- Location details (city, neighborhood)

**Facebook Weaknesses:**
- Price (only 9.8% - people often write "לפרטים בפרטי")
- Square meters (1.8%)
- Bathrooms (1.2%)

**Yad2 Strengths:**
- Price (100%)
- Square meters (100%)
- Bedrooms (100%)
- Property details

**Yad2 Weaknesses:**
- Phone numbers (2.3% - hidden by platform)
- Available date (0%)
- Neighborhood/Address details (2.3%)

**Madlan Strengths:**
- Complete data coverage for all core fields
- Phone numbers (100%)
- Location details (100%)
- Square meters (100%)

**Madlan Weaknesses:**
- Bathrooms (0% - not tracked)
- GPS coordinates (0%)

### 🔧 Handling Missing Data

#### Default Values Used:
- **Price**: 0 when missing (especially Facebook with "פרטים בפרטי")
- **Bathrooms**: NULL (rarely provided)
- **Square meters**: NULL for Facebook
- **Phone**: NULL for Yad2 (platform hides them)
- **Available date**: NULL for Yad2

#### Common Hebrew Phrases for Missing Data:
- "לא מצוין" - Not specified
- "פרטים בפרטי" - Details in private (Facebook)
- "יש לברר" - Need to inquire
- "לפי דרישה" - Upon request

### 🏷️ Amenities Coverage

| Platform | Properties with Amenities | Parking | Elevator | Balcony | AC | Safe Room | Storage |
|----------|---------------------------|---------|----------|---------|-----|-----------|---------|
| Facebook | 158/163 (97%) | 14% | 13% | 9% | 11% | 0% | 10% |
| Yad2 | 42/43 (98%) | 71% | 100% | 81% | 100% | 88% | 93% |
| Madlan | 110/110 (100%) | 99% | 85% | 95% | 100% | 86% | 90% |

### 📝 Data Quality Recommendations

1. **For Duplicate Detection:**
   - Don't rely on bathrooms (almost never provided)
   - Use phone only for Facebook/Madlan (Yad2 hides them)
   - Price is unreliable for Facebook listings
   - GPS coordinates are never available (need geocoding)

2. **Required Fields for New Listings:**
   - Title (always)
   - Description (always)
   - Bedrooms (critical for matching)
   - City (critical for location)
   - Source platform (for cross-platform detection)

3. **Optional but Valuable:**
   - Price (when available)
   - Square meters (Yad2/Madlan)
   - Phone (Facebook/Madlan)
   - Neighborhood (improves location matching)

4. **Platform-Specific Scraping Focus:**
   - **Facebook**: Extract phone from post text, parse "פרטים בפרטי"
   - **Yad2**: Focus on property details, amenities
   - **Madlan**: Most complete - use as primary source when available

### 🎯 Consensus for Property Model

```typescript
interface Property {
  // Always available
  title: string;
  description: string;
  source_platform: 'facebook' | 'yad2' | 'madlan';

  // Usually available (>90%)
  bedrooms: number | null;
  property_type: string | null;
  city: string | null;

  // Platform-dependent
  price_per_month: number; // 0 if not specified
  square_meters: number | null; // Facebook usually null
  phone_normalized: string | null; // Yad2 usually null
  available_date: Date | null; // Yad2 always null

  // Rarely available
  bathrooms: number | null; // Almost always null

  // Never available (need external services)
  latitude: number | null;
  longitude: number | null;
}
```

### 🔄 Data Enrichment Strategy

1. **Cross-Platform Matching**: Use duplicate detection to merge data
2. **Geocoding**: Add GPS coordinates using Google Maps API
3. **Phone Extraction**: Parse Facebook post text for phone patterns
4. **Price Parsing**: Extract from description when not in price field
5. **Amenities Parsing**: Extract from free text descriptions