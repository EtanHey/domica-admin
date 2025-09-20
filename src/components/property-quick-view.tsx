'use client';

import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  MapPin,
  Bed,
  Home,
  DollarSign,
  Calendar,
  User,
  Phone,
  Building,
  Square,
} from 'lucide-react';
import { format } from 'date-fns';
import { he } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface PropertyQuickViewProps {
  property: any;
}

export function PropertyQuickView({ property }: PropertyQuickViewProps) {
  const router = useRouter();
  const primaryImage = property.propertyImages?.find((img: any) => img.isPrimary);
  const imageUrl = primaryImage?.imageUrl || property.propertyImages?.[0]?.imageUrl;
  const location = property.propertyLocation;

  const handleViewDetails = () => {
    router.push(`/property/${property.id}`);
  };

  return (
    <div className="space-y-6">
      {imageUrl && (
        <div className="relative aspect-video w-full overflow-hidden rounded-lg">
          <Image
            src={imageUrl}
            alt={property.title}
            fill
            className="object-cover"
          />
        </div>
      )}

      <div className="space-y-4">
        <div>
          <h3 className="text-2xl font-bold" dir="rtl">
            {property.title}
          </h3>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant={property.listingType === 'rent' ? 'default' : 'secondary'}>
              {property.listingType === 'rent' ? 'להשכרה' : 'למכירה'}
            </Badge>
            <Badge variant="outline">{property.sourcePlatform}</Badge>
            {property.duplicateStatus === 'review' && (
              <Badge variant="destructive">לבדיקה</Badge>
            )}
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-2 gap-4" dir="rtl">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">מיקום</p>
              <p className="font-medium">
                {location?.city || property.city}
                {location?.neighborhood && `, ${location.neighborhood}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">מחיר</p>
              <p className="font-medium">
                {property.price?.toLocaleString() || 'לא צוין'} ₪
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Bed className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">חדרים</p>
              <p className="font-medium">{property.numRooms || 'לא צוין'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Square className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">שטח</p>
              <p className="font-medium">
                {property.squareMeters ? `${property.squareMeters} מ"ר` : 'לא צוין'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Building className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">סוג נכס</p>
              <p className="font-medium">{property.propertyType || 'לא צוין'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">תאריך פרסום</p>
              <p className="font-medium">
                {format(new Date(property.createdAt), 'dd/MM/yyyy', { locale: he })}
              </p>
            </div>
          </div>
        </div>

        {property.description && (
          <>
            <Separator />
            <div dir="rtl">
              <h4 className="mb-2 font-semibold">תיאור</h4>
              <p className="text-sm text-muted-foreground line-clamp-4">
                {property.description}
              </p>
            </div>
          </>
        )}

        {property.landlord && (
          <>
            <Separator />
            <div className="flex items-center gap-4" dir="rtl">
              <User className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">איש קשר</p>
                <p className="font-medium">{property.landlord.name}</p>
              </div>
              {property.phoneNormalized && (
                <>
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">טלפון</p>
                    <p className="font-medium">{property.phoneNormalized}</p>
                  </div>
                </>
              )}
            </div>
          </>
        )}

        <div className="flex gap-2">
          <Button onClick={handleViewDetails} className="flex-1">
            צפה בפרטים המלאים
          </Button>
          {property.sourceUrl && (
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => window.open(property.sourceUrl, '_blank')}
            >
              פתח במקור
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}