'use client';

import { PropertyCardWithCarousel } from './property-card-with-carousel';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Home } from 'lucide-react';

interface PropertyGridWithPaginationProps {
  properties: any[];
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  totalCount: number;
}

export function PropertyGridWithPagination({
  properties,
  totalPages,
  currentPage,
  onPageChange,
  isLoading,
  totalCount,
}: PropertyGridWithPaginationProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="bg-muted h-96 animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center space-y-4 rounded-lg border border-dashed">
        <Home className="h-12 w-12 text-muted-foreground" />
        <p className="text-lg text-muted-foreground" dir="rtl">
          לא נמצאו נכסים התואמים את החיפוש
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between" dir="rtl">
        <p className="text-sm text-muted-foreground">
          מציג {properties.length} מתוך {totalCount} נכסים
          {currentPage > 1 && ` (עמוד ${currentPage})`}
        </p>
      </div>

      <div
        dir="rtl"
        className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {properties.map((property) => {
          // Ensure the property has the correct structure for PropertyCardWithCarousel
          const propertyWithImages = {
            ...property,
            images: property.images || property.propertyImages || [],
            location: property.location || property.propertyLocation || null,
            // Ensure price is a string
            pricePerMonth: property.pricePerMonth || property.price || '0',
            // Map additional fields
            bedrooms: property.bedrooms || property.numRooms,
            title: property.title || 'נכס ללא כותרת',
            listingType: property.listingType || 'rent',
          };
          return (
            <PropertyCardWithCarousel key={property.id} property={propertyWithImages} />
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="mt-8 flex justify-center" dir="rtl">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) {
                      onPageChange(currentPage - 1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className={
                    currentPage === 1
                      ? 'pointer-events-none opacity-50'
                      : 'cursor-pointer'
                  }
                />
              </PaginationItem>

              {[...Array(totalPages)].map((_, i) => {
                const pageNum = i + 1;
                if (
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                ) {
                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationLink
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (pageNum !== currentPage) {
                            onPageChange(pageNum);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        }}
                        isActive={pageNum === currentPage}
                        className={
                          pageNum === currentPage
                            ? 'pointer-events-none'
                            : 'cursor-pointer'
                        }
                      >
                        {pageNum}
                      </PaginationLink>
                    </PaginationItem>
                  );
                } else if (
                  (pageNum === currentPage - 2 && currentPage > 3) ||
                  (pageNum === currentPage + 2 && currentPage < totalPages - 2)
                ) {
                  return <PaginationEllipsis key={pageNum} />;
                }
                return null;
              })}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages) {
                      onPageChange(currentPage + 1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className={
                    currentPage === totalPages
                      ? 'pointer-events-none opacity-50'
                      : 'cursor-pointer'
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}