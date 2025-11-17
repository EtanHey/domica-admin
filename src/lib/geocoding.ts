/**
 * Geocoding utilities for fetching bilingual addresses from Google Places API
 */

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_PLACES_API_KEY;

interface BilingualAddress {
  placeId: string;
  addressHe: string;
  addressEn: string;
  latitude: number;
  longitude: number;
}

/**
 * Forward geocode an Israeli address to get coordinates and bilingual formatted addresses
 * @param address - Full address string in Hebrew (e.g., "הרצל 25, תל אביב")
 * @returns Bilingual addresses and coordinates, or null if geocoding failed
 */
export async function geocodeAddress(address: string): Promise<BilingualAddress | null> {
  if (!GOOGLE_MAPS_API_KEY) {
    console.error('GOOGLE_PLACES_API_KEY not configured');
    return null;
  }

  try {
    // Step 1: Forward geocode to get coordinates and Place ID
    const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&language=he&region=IL&key=${GOOGLE_MAPS_API_KEY}`;
    const geocodeResponse = await fetch(geocodeUrl);
    const geocodeData = await geocodeResponse.json();

    if (geocodeData.status !== 'OK' || !geocodeData.results?.[0]) {
      console.warn(`Geocoding failed for address: ${address}, status: ${geocodeData.status}`);
      return null;
    }

    const result = geocodeData.results[0];
    const placeId = result.place_id;
    const { lat, lng } = result.geometry.location;

    // Step 2: Fetch Hebrew formatted address
    const hebrewUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=formatted_address&language=he&key=${GOOGLE_MAPS_API_KEY}`;
    const hebrewResponse = await fetch(hebrewUrl);
    const hebrewData = await hebrewResponse.json();

    // Step 3: Fetch English formatted address
    const englishUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=formatted_address&language=en&key=${GOOGLE_MAPS_API_KEY}`;
    const englishResponse = await fetch(englishUrl);
    const englishData = await englishResponse.json();

    if (hebrewData.status !== 'OK' || englishData.status !== 'OK') {
      console.warn(`Place details fetch failed for Place ID: ${placeId}`);
      return null;
    }

    return {
      placeId,
      addressHe: hebrewData.result.formatted_address,
      addressEn: englishData.result.formatted_address,
      latitude: lat,
      longitude: lng,
    };
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

/**
 * Reverse geocode coordinates to get bilingual formatted addresses
 * @param latitude - Latitude coordinate
 * @param longitude - Longitude coordinate
 * @returns Bilingual addresses, or null if geocoding failed
 */
export async function reverseGeocodeCoordinates(
  latitude: number,
  longitude: number
): Promise<Pick<BilingualAddress, 'placeId' | 'addressHe' | 'addressEn'> | null> {
  if (!GOOGLE_MAPS_API_KEY) {
    console.error('GOOGLE_PLACES_API_KEY not configured');
    return null;
  }

  try {
    // Step 1: Reverse geocode to get Place ID
    const reverseUrl = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`;
    const reverseResponse = await fetch(reverseUrl);
    const reverseData = await reverseResponse.json();

    if (reverseData.status !== 'OK' || !reverseData.results?.[0]) {
      console.warn(`Reverse geocoding failed for coords: ${latitude},${longitude}`);
      return null;
    }

    const placeId = reverseData.results[0].place_id;

    // Step 2: Fetch Hebrew formatted address
    const hebrewUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=formatted_address&language=he&key=${GOOGLE_MAPS_API_KEY}`;
    const hebrewResponse = await fetch(hebrewUrl);
    const hebrewData = await hebrewResponse.json();

    // Step 3: Fetch English formatted address
    const englishUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=formatted_address&language=en&key=${GOOGLE_MAPS_API_KEY}`;
    const englishResponse = await fetch(englishUrl);
    const englishData = await englishResponse.json();

    if (hebrewData.status !== 'OK' || englishData.status !== 'OK') {
      console.warn(`Place details fetch failed for Place ID: ${placeId}`);
      return null;
    }

    return {
      placeId,
      addressHe: hebrewData.result.formatted_address,
      addressEn: englishData.result.formatted_address,
    };
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
}
