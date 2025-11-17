'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PropertyGridWithPagination } from '@/components/property-grid-with-pagination';
import { PropertyFilters } from '@/components/property-filters';
import { useProperties } from '@/hooks/use-properties';
import { Button } from '@/components/ui/button';
import { Filter, X } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

interface PropertiesData {
  properties: any[];
  totalCount: number;
  totalPages: number;
  page: number;
  limit: number;
}

interface PropertiesContentProps {
  initialData: PropertiesData;
  filters: {
    page: number;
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
  };
}

export function PropertiesContent({
  initialData,
  filters: initialFilters,
}: PropertiesContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data = initialData, isLoading, isFetching } = useProperties({
    ...initialFilters,
    limit: 20,
  }, {
    initialData,
    keepPreviousData: true,
  });

  const handleFilterChange = (newFilters: any) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(newFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      } else {
        params.delete(key);
      }
    });

    params.set('page', '1');
    router.push(`/properties?${params.toString()}`);
    setIsFilterOpen(false);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(newPage));
    router.push(`/properties?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push('/properties');
    setIsFilterOpen(false);
  };

  const activeFilterCount = Object.entries(initialFilters).filter(
    ([key, value]) =>
      key !== 'page' &&
      key !== 'sortBy' &&
      key !== 'sortOrder' &&
      value !== undefined &&
      value !== null &&
      value !== ''
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between" dir="rtl">
        <div className="flex items-center gap-4">
          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                סינון
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[400px]">
              <SheetHeader>
                <SheetTitle dir="rtl">סינון נכסים</SheetTitle>
                <SheetDescription dir="rtl">
                  השתמש בפילטרים למטה כדי למצוא את הנכס המושלם
                </SheetDescription>
              </SheetHeader>
              <div className="mt-6">
                <PropertyFilters
                  filters={initialFilters}
                  onFilterChange={handleFilterChange}
                  onClear={clearFilters}
                />
              </div>
            </SheetContent>
          </Sheet>

          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="gap-2"
            >
              <X className="h-4 w-4" />
              נקה סינון
            </Button>
          )}
        </div>

        <div className="text-sm text-muted-foreground">
          {data.totalCount} נכסים נמצאו
        </div>
      </div>

      <PropertyGridWithPagination
        properties={data.properties}
        totalPages={data.totalPages}
        currentPage={initialFilters.page}
        onPageChange={handlePageChange}
        isLoading={isLoading || isFetching}
        totalCount={data.totalCount}
      />
    </div>
  );
}