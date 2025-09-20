'use server';

import { supabase } from '@/lib/supabase';
import { transformProperty } from '@/lib/db/utils';

interface PropertyFilters {
  page?: number;
  limit?: number;
  city?: string;
  minRooms?: number;
  maxRooms?: number;
  minPrice?: number;
  maxPrice?: number;
  propertyType?: string;
  listingType?: 'rent' | 'sale';
  sourcePlatform?: 'yad2' | 'facebook' | 'madlan';
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  duplicateStatus?: 'review' | 'unique' | 'duplicate';
}

export async function getProperties(filters: PropertyFilters = {}) {
  const page = filters.page || 1;
  const limit = filters.limit || 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('properties')
    .select(
      `
      *,
      property_images(
        image_url,
        is_primary
      ),
      landlord:landlords(
        name,
        profile_image_url
      ),
      property_location(
        address,
        city,
        neighborhood,
        formatted_address
      )
    `,
      { count: 'exact' }
    )
    .eq('is_active', true)
    .range(from, to);

  if (filters.city) {
    query = query.eq('city', filters.city);
  }
  if (filters.minRooms) {
    query = query.gte('num_rooms', filters.minRooms);
  }
  if (filters.maxRooms) {
    query = query.lte('num_rooms', filters.maxRooms);
  }
  if (filters.minPrice) {
    query = query.gte('price', filters.minPrice);
  }
  if (filters.maxPrice) {
    query = query.lte('price', filters.maxPrice);
  }
  if (filters.propertyType) {
    query = query.eq('property_type', filters.propertyType);
  }
  if (filters.listingType) {
    query = query.eq('listing_type', filters.listingType);
  }
  if (filters.duplicateStatus) {
    query = query.eq('duplicate_status', filters.duplicateStatus);
  }
  if (filters.sourcePlatform) {
    query = query.eq('source_platform', filters.sourcePlatform);
  }

  if (!filters.duplicateStatus || filters.duplicateStatus !== 'duplicate') {
    query = query.neq('duplicate_status', 'duplicate');
  }

  const sortColumn = filters.sortBy || 'created_at';
  const sortOrder = filters.sortOrder || 'desc';
  query = query.order(sortColumn, { ascending: sortOrder === 'asc' });

  const { data, error, count } = await query;

  if (error) {
    console.error('Error fetching properties:', error);
    throw error;
  }

  const transformedData = data?.map(transformProperty) || [];

  return {
    properties: transformedData,
    totalCount: count || 0,
    page,
    limit,
    totalPages: Math.ceil((count || 0) / limit),
  };
}

export async function getPropertyById(id: string) {
  const { data, error } = await supabase
    .from('properties')
    .select(
      `
      *,
      property_images(
        image_url,
        is_primary,
        caption
      ),
      landlord:landlords(*),
      property_amenities(
        amenity:amenities(*)
      ),
      property_location(
        address,
        city,
        neighborhood,
        formatted_address,
        latitude,
        longitude
      )
    `
    )
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching property:', error);
    throw error;
  }

  return transformProperty(data);
}