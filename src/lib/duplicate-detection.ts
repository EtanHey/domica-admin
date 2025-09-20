import { SupabaseClient } from '@supabase/supabase-js';

interface DuplicateCheckOptions {
  enableAIComparison?: boolean;
}

interface PropertyToCheck {
  sourceUrl?: string;
  sourceId?: string;
  sourcePlatform?: string;
  title?: string;
  description?: string;
  price?: number;
  bedrooms?: number;
  locationText?: string;
}

export class DuplicateDetectionService {
  private supabase: SupabaseClient;
  private options: DuplicateCheckOptions;

  constructor(supabase: SupabaseClient, options: DuplicateCheckOptions = {}) {
    this.supabase = supabase;
    this.options = options;
  }

  async checkForDuplicate(
    property: PropertyToCheck
  ): Promise<{ isDuplicate: boolean; matchedProperty?: any }> {
    try {
      // 1. First check for exact sourceId match (most reliable for Facebook posts)
      if (property.sourceId && property.sourcePlatform) {
        const { data: exactMatch, error } = await this.supabase
          .from('properties')
          .select(`
            *,
            property_location (
              address,
              city,
              neighborhood,
              formatted_address
            )
          `)
          .eq('source_id', property.sourceId)
          .eq('source_platform', property.sourcePlatform)
          .single();

        if (exactMatch && !error) {
          console.log(`Found exact duplicate by sourceId: ${property.sourceId}`);
          // Flatten location data for easier access
          if (exactMatch.property_location && exactMatch.property_location.length > 0) {
            exactMatch.formatted_address = exactMatch.property_location[0].formatted_address;
            exactMatch.city = exactMatch.property_location[0].city;
            exactMatch.neighborhood = exactMatch.property_location[0].neighborhood;
          }
          return { isDuplicate: true, matchedProperty: exactMatch };
        }
      }

      // 2. Check for similar properties based on combination of fields
      // This helps catch duplicates across different platforms
      if (property.title) {
        // First, try fuzzy title matching
        // Extract the core address from the title (usually the first part)
        const coreTitle = property.title.split(',')[0].trim();

        const { data: similarProperties, error } = await this.supabase
          .from('properties')
          .select(`
            *,
            property_location (
              address,
              city,
              neighborhood,
              formatted_address
            )
          `)
          .or(`title.ilike.%${coreTitle}%`);
          // Using fuzzy matching on title to catch variations

        if (similarProperties && similarProperties.length > 0) {
          // For each similar property, check if it's truly a duplicate
          for (const similarProperty of similarProperties) {
            // Calculate similarity score
            let similarityScore = 0;

            // Title similarity (core part must match)
            const similarCoreTitle = similarProperty.title.split(',')[0].trim();
            if (coreTitle.toLowerCase() === similarCoreTitle.toLowerCase()) {
              similarityScore += 3; // Strong match on core address
            }

            // Price similarity (allow some variation)
            if (property.price && similarProperty.price_per_month) {
              const priceDiff = Math.abs(property.price - similarProperty.price_per_month);
              const priceRatio = priceDiff / Math.max(property.price, similarProperty.price_per_month);
              if (priceRatio < 0.3) { // Within 30% price difference
                similarityScore += 2;
              }
            }

            // Description similarity
            if (this.compareDescriptions(property.description, similarProperty.description)) {
              similarityScore += 2;
            }

            // Location/city match
            const propertyCity = property.locationText?.split(',').pop()?.trim();
            const similarCity = similarProperty.city || similarProperty.property_location?.[0]?.city;
            if (propertyCity && similarCity && propertyCity.toLowerCase().includes(similarCity.toLowerCase())) {
              similarityScore += 1;
            }

            // Room count similarity
            if (property.bedrooms && similarProperty.bedrooms) {
              if (Math.abs(property.bedrooms - similarProperty.bedrooms) <= 1) {
                similarityScore += 1;
              }
            }

            // Consider it a duplicate if similarity score is high enough
            if (similarityScore >= 4) {
              console.log(
                `Found cross-platform duplicate with score ${similarityScore}: "${property.title}" matches "${similarProperty.title}"`
              );
              // Flatten location data for easier access
              if (similarProperty.property_location && similarProperty.property_location.length > 0) {
                similarProperty.formatted_address = similarProperty.property_location[0].formatted_address;
                similarProperty.city = similarProperty.property_location[0].city;
                similarProperty.neighborhood = similarProperty.property_location[0].neighborhood;
              }
              return { isDuplicate: true, matchedProperty: similarProperty };
            } else if (similarityScore >= 2) {
              console.log(
                `Possible match found with score ${similarityScore}, but not confident enough to mark as duplicate`
              );
            }
          }
        }
      }

      // 3. No duplicates found
      return { isDuplicate: false };
    } catch (error) {
      console.error('Error checking for duplicates:', error);
      // On error, return false to allow insertion
      return { isDuplicate: false };
    }
  }

  // Helper method to compare descriptions (check if they're similar enough)
  private compareDescriptions(desc1?: string, desc2?: string): boolean {
    if (!desc1 || !desc2) return false;

    // Remove punctuation and normalize whitespace for comparison
    // Use Unicode property classes to preserve Hebrew letters
    const normalize = (text: string) =>
      text
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();

    const normalized1 = normalize(desc1);
    const normalized2 = normalize(desc2);

    // Check if they're very similar (at least 80% of the shorter one is contained in the longer one)
    const shorter = normalized1.length < normalized2.length ? normalized1 : normalized2;
    const longer = normalized1.length >= normalized2.length ? normalized1 : normalized2;

    // Simple substring check - could be enhanced with fuzzy matching
    const words1 = shorter.split(' ');
    const words2 = longer.split(' ');

    const matchingWords = words1.filter((word) => words2.includes(word)).length;
    const similarity = matchingWords / words1.length;

    return similarity > 0.7; // 70% word similarity threshold
  }
}
