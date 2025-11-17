'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

interface PropertyFiltersProps {
  filters: {
    city?: string;
    minRooms?: number;
    maxRooms?: number;
    minPrice?: number;
    maxPrice?: number;
    propertyType?: string;
    listingType?: 'rent' | 'sale';
    sourcePlatform?: 'yad2' | 'facebook' | 'madlan';
  };
  onFilterChange: (filters: any) => void;
  onClear: () => void;
}

const CITIES = [
  'תל אביב',
  'ירושלים',
  'חיפה',
  'ראשון לציון',
  'פתח תקווה',
  'אשדוד',
  'נתניה',
  'באר שבע',
  'בני ברק',
  'חולון',
  'רמת גן',
  'אשקלון',
  'רחובות',
  'בת ים',
  'כפר סבא',
  'חדרה',
  'הרצליה',
  'מודיעין',
  'רעננה',
  'רמת השרון',
];

const PROPERTY_TYPES = [
  { value: 'דירה', label: 'דירה' },
  { value: 'בית פרטי', label: 'בית פרטי' },
  { value: 'דירת גן', label: 'דירת גן' },
  { value: 'פנטהאוז', label: 'פנטהאוז' },
  { value: 'דופלקס', label: 'דופלקס' },
  { value: 'סטודיו', label: 'סטודיו' },
  { value: 'לופט', label: 'לופט' },
  { value: 'יחידת דיור', label: 'יחידת דיור' },
];

export function PropertyFilters({
  filters,
  onFilterChange,
  onClear,
}: PropertyFiltersProps) {
  const [localFilters, setLocalFilters] = useState(filters);

  const handleChange = (key: string, value: any) => {
    setLocalFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleApply = () => {
    onFilterChange(localFilters);
  };

  const handleClear = () => {
    setLocalFilters({});
    onClear();
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="space-y-4">
        <div>
          <Label htmlFor="listingType">סוג מודעה</Label>
          <Select
            value={localFilters.listingType || ''}
            onValueChange={(value) =>
              handleChange('listingType', value || undefined)
            }
          >
            <SelectTrigger id="listingType">
              <SelectValue placeholder="בחר סוג" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">הכל</SelectItem>
              <SelectItem value="rent">להשכרה</SelectItem>
              <SelectItem value="sale">למכירה</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="city">עיר</Label>
          <Select
            value={localFilters.city || ''}
            onValueChange={(value) => handleChange('city', value || undefined)}
          >
            <SelectTrigger id="city">
              <SelectValue placeholder="בחר עיר" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">כל הערים</SelectItem>
              {CITIES.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="propertyType">סוג נכס</Label>
          <Select
            value={localFilters.propertyType || ''}
            onValueChange={(value) =>
              handleChange('propertyType', value || undefined)
            }
          >
            <SelectTrigger id="propertyType">
              <SelectValue placeholder="בחר סוג נכס" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">כל הסוגים</SelectItem>
              {PROPERTY_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Separator />

        <div>
          <Label>מספר חדרים</Label>
          <div className="mt-2 flex gap-2">
            <Input
              type="number"
              placeholder="מינימום"
              value={localFilters.minRooms || ''}
              onChange={(e) =>
                handleChange(
                  'minRooms',
                  e.target.value ? parseInt(e.target.value) : undefined
                )
              }
            />
            <span className="flex items-center px-2">-</span>
            <Input
              type="number"
              placeholder="מקסימום"
              value={localFilters.maxRooms || ''}
              onChange={(e) =>
                handleChange(
                  'maxRooms',
                  e.target.value ? parseInt(e.target.value) : undefined
                )
              }
            />
          </div>
        </div>

        <div>
          <Label>טווח מחירים</Label>
          <div className="mt-2 flex gap-2">
            <Input
              type="number"
              placeholder="מינימום"
              value={localFilters.minPrice || ''}
              onChange={(e) =>
                handleChange(
                  'minPrice',
                  e.target.value ? parseInt(e.target.value) : undefined
                )
              }
            />
            <span className="flex items-center px-2">-</span>
            <Input
              type="number"
              placeholder="מקסימום"
              value={localFilters.maxPrice || ''}
              onChange={(e) =>
                handleChange(
                  'maxPrice',
                  e.target.value ? parseInt(e.target.value) : undefined
                )
              }
            />
          </div>
        </div>

        <Separator />

        <div>
          <Label htmlFor="sourcePlatform">פלטפורמה</Label>
          <Select
            value={localFilters.sourcePlatform || ''}
            onValueChange={(value) =>
              handleChange('sourcePlatform', value || undefined)
            }
          >
            <SelectTrigger id="sourcePlatform">
              <SelectValue placeholder="בחר פלטפורמה" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">כל הפלטפורמות</SelectItem>
              <SelectItem value="yad2">Yad2</SelectItem>
              <SelectItem value="facebook">Facebook</SelectItem>
              <SelectItem value="madlan">Madlan</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleApply} className="flex-1">
          החל סינון
        </Button>
        <Button onClick={handleClear} variant="outline" className="flex-1">
          נקה הכל
        </Button>
      </div>
    </div>
  );
}