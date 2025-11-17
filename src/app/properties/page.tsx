import { Suspense } from 'react';
import { PropertiesContent } from './properties-content';
import { PropertiesHeader } from './properties-header';
import { PropertyTableSkeleton } from '@/components/property-table-skeleton';
import { getProperties } from '@/lib/actions/properties';

export const metadata = {
  title: 'נכסים | Domica',
  description: 'חיפוש וסינון נכסים להשכרה ולמכירה',
};

interface PropertiesPageProps {
  searchParams: Promise<{
    page?: string;
    city?: string;
    minRooms?: string;
    maxRooms?: string;
    minPrice?: string;
    maxPrice?: string;
    propertyType?: string;
    listingType?: string;
    sourcePlatform?: string;
    sortBy?: string;
    sortOrder?: string;
  }>;
}

export default async function PropertiesPage({
  searchParams,
}: PropertiesPageProps) {
  const params = await searchParams;

  const filters = {
    page: parseInt(params.page || '1'),
    city: params.city,
    minRooms: params.minRooms ? parseInt(params.minRooms) : undefined,
    maxRooms: params.maxRooms ? parseInt(params.maxRooms) : undefined,
    minPrice: params.minPrice ? parseInt(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? parseInt(params.maxPrice) : undefined,
    propertyType: params.propertyType,
    listingType: params.listingType as 'rent' | 'sale' | undefined,
    sourcePlatform: params.sourcePlatform as 'yad2' | 'facebook' | 'madlan' | undefined,
    sortBy: params.sortBy || 'created_at',
    sortOrder: params.sortOrder as 'asc' | 'desc' || 'desc',
  };

  const initialData = await getProperties(filters);

  return (
    <div className="container mx-auto px-4 py-8">
      <PropertiesHeader />

      <Suspense fallback={<PropertyTableSkeleton />}>
        <PropertiesContent
          initialData={initialData}
          filters={filters}
        />
      </Suspense>
    </div>
  );
}