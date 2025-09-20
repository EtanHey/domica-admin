'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, MapPin, Home, Bed, DollarSign, Calendar, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { he } from 'date-fns/locale';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PropertyQuickView } from './property-quick-view';

interface PropertyTableProps {
  properties: any[];
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onSortChange?: (column: string, order: 'asc' | 'desc') => void;
  isLoading?: boolean;
}

export function PropertyTable({
  properties,
  totalPages,
  currentPage,
  onPageChange,
  onSortChange,
  isLoading,
}: PropertyTableProps) {
  const router = useRouter();
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const handlePropertyClick = (property: any) => {
    router.push(`/property/${property.id}`);
  };

  const handleQuickView = (e: React.MouseEvent, property: any) => {
    e.stopPropagation();
    setSelectedProperty(property);
    setIsQuickViewOpen(true);
  };

  const getPlatformBadge = (platform: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
      yad2: 'default',
      facebook: 'secondary',
      madlan: 'outline',
    };
    return (
      <Badge variant={variants[platform] || 'default'}>
        {platform}
      </Badge>
    );
  };

  const getListingTypeBadge = (type: string) => {
    return (
      <Badge variant={type === 'rent' ? 'default' : 'secondary'}>
        {type === 'rent' ? 'להשכרה' : 'למכירה'}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-[600px] animate-pulse rounded-lg bg-muted" />
        <div className="h-10 animate-pulse rounded-lg bg-muted" />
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
    <>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]" dir="rtl">תמונה</TableHead>
              <TableHead dir="rtl">כותרת</TableHead>
              <TableHead dir="rtl">מיקום</TableHead>
              <TableHead className="text-center" dir="rtl">חדרים</TableHead>
              <TableHead className="text-center" dir="rtl">מחיר</TableHead>
              <TableHead className="text-center" dir="rtl">סוג</TableHead>
              <TableHead className="text-center" dir="rtl">פלטפורמה</TableHead>
              <TableHead className="text-center" dir="rtl">תאריך</TableHead>
              <TableHead className="text-center" dir="rtl">פעולות</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {properties.map((property) => {
              const primaryImage = property.propertyImages?.find((img: any) => img.isPrimary);
              const imageUrl = primaryImage?.imageUrl || property.propertyImages?.[0]?.imageUrl;
              const location = property.propertyLocation;

              return (
                <TableRow
                  key={property.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handlePropertyClick(property)}
                >
                  <TableCell>
                    {imageUrl ? (
                      <div className="relative h-16 w-16 overflow-hidden rounded">
                        <Image
                          src={imageUrl}
                          alt={property.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded bg-muted">
                        <Home className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium" dir="rtl">
                    <div className="max-w-[300px] truncate">
                      {property.title}
                    </div>
                  </TableCell>
                  <TableCell dir="rtl">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="max-w-[150px] truncate">
                        {location?.city || property.city}
                        {location?.neighborhood && `, ${location.neighborhood}`}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Bed className="h-4 w-4 text-muted-foreground" />
                      <span>{property.numRooms || '-'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span>{property.price?.toLocaleString() || '-'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    {getListingTypeBadge(property.listingType)}
                  </TableCell>
                  <TableCell className="text-center">
                    {getPlatformBadge(property.sourcePlatform)}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {format(new Date(property.createdAt), 'dd/MM', { locale: he })}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => handleQuickView(e, property)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {property.sourceUrl && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(property.sourceUrl, '_blank');
                          }}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) onPageChange(currentPage - 1);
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
                    if (currentPage < totalPages) onPageChange(currentPage + 1);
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

      <Dialog open={isQuickViewOpen} onOpenChange={setIsQuickViewOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle dir="rtl">תצוגה מהירה</DialogTitle>
            <DialogDescription dir="rtl">
              פרטי הנכס
            </DialogDescription>
          </DialogHeader>
          {selectedProperty && (
            <PropertyQuickView property={selectedProperty} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}