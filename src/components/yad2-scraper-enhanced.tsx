'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useToast } from '@/hooks/use-toast';
import {
  Link,
  Loader2,
  CheckCircle,
  PartyPopper,
  Heart,
  Rocket,
  Eye,
  AlertCircle
} from 'lucide-react';
import { useScrapeYad2 } from '@/hooks/use-scraping';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function Yad2ScraperEnhanced() {
  const [yad2Url, setYad2Url] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [lastScrapeStats, setLastScrapeStats] = useState<{
    listings: number;
    created: number;
    updated: number;
    duplicates: number;
    outdated?: number;
    timeElapsed?: string;
    comparisons?: Array<{
      scraped: any;
      existing: any;
      type: 'duplicate' | 'outdated';
      crossPlatform?: boolean;
      hoursSinceUpdate?: number;
    }>;
  } | null>(null);

  const { toast } = useToast();
  const scrapeYad2 = useScrapeYad2();

  const handleScrape = async () => {
    if (!yad2Url) {
      toast({
        title: '❌ שגיאה',
        description: 'נא להזין כתובת URL',
        variant: 'destructive',
      });
      return;
    }

    if (!yad2Url.includes('yad2.co.il')) {
      toast({
        title: '❌ שגיאה',
        description: 'כתובת URL לא חוקית',
        variant: 'destructive',
      });
      return;
    }

    const startTime = Date.now();
    setSaveSuccess(false);
    setLastScrapeStats(null);

    scrapeYad2.mutate(
      {
        url: yad2Url,
        maxListings: 10,
      },
      {
        onSuccess: (data) => {
          const endTime = Date.now();
          const timeElapsed = ((endTime - startTime) / 1000).toFixed(1) + ' שניות';

          // Only clear if we actually got successful results
          if (data?.success && data?.created > 0) {
            setYad2Url('');
          }

          // Update stats
          setLastScrapeStats({
            listings: data.listings,
            created: data.created,
            updated: data.updated,
            duplicates: data.duplicates,
            outdated: data.outdated || 0,
            timeElapsed,
            comparisons: data.comparisons
          });

          // Trigger success animation only if we actually saved something
          if (data.created > 0 || data.updated > 0) {
            setSaveSuccess(true);
          }

          // Show modal after slight delay for animation
          setTimeout(() => {
            setShowSuccessModal(true);
          }, 500);

          // Clear success state after delay
          setTimeout(() => {
            setSaveSuccess(false);
          }, 8000);
        },
      }
    );
  };

  const hasResults = lastScrapeStats && lastScrapeStats.listings > 0;

  return (
    <>
      <Card>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="yad2-scraper" className="border-none">
            <AccordionTrigger className="px-6 py-4 hover:no-underline">
              <div className="flex flex-col items-start text-left">
                <h3 className="text-lg font-semibold">יבוא מודעות מיד 2</h3>
                <p className="text-muted-foreground text-sm">יבוא אוטומטי של מודעות דירה מיד 2</p>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-4">
              <div className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">דוגמאות לכתובות URL:</span>
                    <span className="text-muted-foreground text-xs">לחץ להעתקה</span>
                  </div>

                  <div className="space-y-2">
                    <div
                      className={`group bg-muted/50 rounded-lg border p-3 transition-all ${
                        scrapeYad2.isPending
                          ? 'cursor-not-allowed opacity-50'
                          : 'hover:bg-muted/70 cursor-pointer hover:border-green-500/50'
                      }`}
                      onClick={() =>
                        !scrapeYad2.isPending &&
                        setYad2Url('https://www.yad2.co.il/realestate/rent?city=5000&minRooms=3')
                      }
                    >
                      <div className="mb-2 flex items-center gap-2">
                        <div className="h-2 w-2 animate-pulse rounded-full bg-green-500"></div>
                        <span className="text-xs font-medium">חיפוש להשכרה</span>
                      </div>
                      <code className="text-muted-foreground block font-mono text-xs break-all">
                        https://www.yad2.co.il/realestate/rent?city=5000&minRooms=3
                      </code>
                    </div>

                    <div
                      className={`group bg-muted/50 rounded-lg border p-3 transition-all ${
                        scrapeYad2.isPending
                          ? 'cursor-not-allowed opacity-50'
                          : 'hover:bg-muted/70 cursor-pointer hover:border-purple-500/50'
                      }`}
                      onClick={() =>
                        !scrapeYad2.isPending &&
                        setYad2Url('https://www.yad2.co.il/realestate/item/go77ks4g')
                      }
                    >
                      <div className="mb-2 flex items-center gap-2">
                        <div className="h-2 w-2 animate-pulse rounded-full bg-purple-500"></div>
                        <span className="text-xs font-medium">מודעה בודדת</span>
                      </div>
                      <code className="text-muted-foreground block font-mono text-xs break-all">
                        https://www.yad2.co.il/realestate/item/go77ks4g
                      </code>
                    </div>

                    <div
                      className={`group bg-muted/50 rounded-lg border p-3 transition-all ${
                        scrapeYad2.isPending
                          ? 'cursor-not-allowed opacity-50'
                          : 'hover:bg-muted/70 cursor-pointer hover:border-blue-500/50'
                      }`}
                      onClick={() =>
                        !scrapeYad2.isPending &&
                        setYad2Url('https://www.yad2.co.il/realestate/forsale?city=1200&minRooms=3')
                      }
                    >
                      <div className="mb-2 flex items-center gap-2">
                        <div className="h-2 w-2 animate-pulse rounded-full bg-blue-500"></div>
                        <span className="text-xs font-medium">חיפוש למכירה</span>
                      </div>
                      <code className="text-muted-foreground block font-mono text-xs break-all">
                        https://www.yad2.co.il/realestate/forsale?city=1200&minRooms=3
                      </code>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="yad2-url">כתובת יד 2</Label>
                  <div className="relative">
                    <Link className="text-muted-foreground absolute top-2.5 left-2 h-4 w-4" />
                    <Input
                      id="yad2-url"
                      placeholder="הכנס כתובת URL של יד 2"
                      value={yad2Url}
                      onChange={(e) => setYad2Url(e.target.value)}
                      disabled={scrapeYad2.isPending}
                      className="pl-8"
                    />
                  </div>
                </div>

                {/* Scraping Progress */}
                {scrapeYad2.isPending && (
                  <Alert className="border-blue-200 bg-blue-50/50">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <AlertTitle>מגרד נתונים מיד 2...</AlertTitle>
                    <AlertDescription>
                      אנא המתן בזמן שאנחנו אוספים את הנתונים
                    </AlertDescription>
                  </Alert>
                )}

                {/* Success Summary */}
                {hasResults && !scrapeYad2.isPending && (
                  <Card className={`border-green-200 ${saveSuccess ? 'bg-gradient-to-r from-green-100 via-blue-50 to-green-100 animate-pulse shadow-lg' : 'bg-gradient-to-r from-green-50 to-blue-50'} transition-all duration-1000`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            {saveSuccess ? (
                              <>
                                <PartyPopper className="h-6 w-6 text-green-600 animate-bounce" />
                                <Heart className="absolute -top-2 -right-2 h-4 w-4 text-pink-500 animate-ping" />
                              </>
                            ) : (
                              <>
                                <CheckCircle className="h-6 w-6 text-green-600" />
                                <div className="absolute -top-1 -right-1 h-3 w-3 bg-green-400 rounded-full animate-ping" />
                              </>
                            )}
                          </div>
                          <div>
                            <div className={`font-semibold ${saveSuccess ? 'text-green-900' : 'text-green-800'} flex items-center gap-2`}>
                              <Rocket className="h-4 w-4" />
                              {saveSuccess ? '🎉 נשמר בהצלחה!' : 'גירוד הושלם בהצלחה!'}
                            </div>
                            <div className="text-sm text-green-600 flex items-center gap-4">
                              <span>נמצאו {lastScrapeStats.listings} נכסים</span>
                              <span>זמן: {lastScrapeStats.timeElapsed}</span>
                              {lastScrapeStats.created > 0 && (
                                <Badge className="bg-green-200 text-green-800">
                                  {lastScrapeStats.created} חדשים
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        <Button
                          onClick={() => {
                            if (lastScrapeStats) {
                              setShowSuccessModal(true);
                            } else {
                              // Navigate directly to properties if no stats to show
                              window.location.href = '/properties';
                            }
                          }}
                          className={`gap-2 ${saveSuccess ? 'bg-green-700 hover:bg-green-800 shadow-lg' : 'bg-green-600 hover:bg-green-700'} transition-all duration-300`}
                          size="sm"
                        >
                          <Eye className="h-4 w-4" />
                          צפה בפרטים
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Button onClick={handleScrape} disabled={scrapeYad2.isPending} className="w-full">
                  {scrapeYad2.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {scrapeYad2.isPending ? 'מייבא...' : 'יבוא דירה'}
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Card>

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2" dir="rtl">
              {lastScrapeStats?.created === 0 && lastScrapeStats?.updated === 0 ? (
                <AlertCircle className="h-6 w-6 text-yellow-600" />
              ) : (
                <CheckCircle className="h-6 w-6 text-green-600" />
              )}
              סיום גירוד מיד 2
            </DialogTitle>
            <DialogDescription dir="rtl">
              {lastScrapeStats?.created === 0 && lastScrapeStats?.updated === 0
                ? 'הנכס כבר קיים במערכת'
                : 'הגירוד הושלם בהצלחה'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4" dir="rtl">
            {lastScrapeStats && (
              <>
                {/* Show comparison table if duplicates exist */}
                {lastScrapeStats.comparisons && lastScrapeStats.comparisons.length > 0 && (
                  <div className="space-y-4">
                    {lastScrapeStats.comparisons.map((comparison, idx) => (
                      <div key={idx} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-lg">
                            {comparison.type === 'duplicate' ? 'כפילות נמצאה' : 'נכס דורש עדכון'}
                          </h4>
                          {comparison.crossPlatform && (
                            <Badge variant="outline" className="bg-blue-50">
                              מפלטפורמה אחרת: {comparison.existing.source_platform}
                            </Badge>
                          )}
                          {comparison.hoursSinceUpdate && (
                            <Badge variant="outline" className="bg-yellow-50">
                              {comparison.hoursSinceUpdate.toFixed(0)} שעות מאז עדכון אחרון
                            </Badge>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          {/* Scraped property */}
                          <div className="space-y-2">
                            <h5 className="font-medium text-sm text-muted-foreground">נכס שנסרק</h5>
                            <div className="bg-green-50 rounded p-3 space-y-1 text-sm">
                              <div><span className="font-semibold">כותרת:</span> {comparison.scraped.title}</div>
                              <div><span className="font-semibold">מחיר:</span> ₪{comparison.scraped.price?.toLocaleString() || 'לא צוין'}</div>
                              <div><span className="font-semibold">כתובת:</span> {comparison.scraped.address}</div>
                              <div><span className="font-semibold">חדרים:</span> {comparison.scraped.rooms}</div>
                              {comparison.scraped.floor && <div><span className="font-semibold">קומה:</span> {comparison.scraped.floor}</div>}
                              {comparison.scraped.size && <div><span className="font-semibold">גודל:</span> {comparison.scraped.size} מ"ר</div>}
                              <div><span className="font-semibold">פלטפורמה:</span> יד2</div>
                            </div>
                          </div>

                          {/* Existing property */}
                          <div className="space-y-2">
                            <h5 className="font-medium text-sm text-muted-foreground">נכס קיים במערכת</h5>
                            <div className="bg-gray-50 rounded p-3 space-y-1 text-sm">
                              <div><span className="font-semibold">כותרת:</span> {comparison.existing.title}</div>
                              <div><span className="font-semibold">מחיר:</span> ₪{comparison.existing.price_per_month?.toLocaleString() || 'לא צוין'}</div>
                              <div><span className="font-semibold">כתובת:</span> {comparison.existing.formatted_address || 'לא צוין'}</div>
                              <div><span className="font-semibold">חדרים:</span> {comparison.existing.bedrooms ? comparison.existing.bedrooms + 1 : 'לא צוין'}</div>
                              {comparison.existing.floor && <div><span className="font-semibold">קומה:</span> {comparison.existing.floor}</div>}
                              {comparison.existing.square_meters && <div><span className="font-semibold">גודל:</span> {comparison.existing.square_meters} מ"ר</div>}
                              <div><span className="font-semibold">פלטפורמה:</span> {comparison.existing.source_platform}</div>
                            </div>
                          </div>
                        </div>

                        {comparison.type === 'outdated' && (
                          <Alert className="border-yellow-200 bg-yellow-50/50">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                              נכס זה לא עודכן מזה {comparison.hoursSinceUpdate?.toFixed(0)} שעות.
                              ניתן לעדכן את הנכס הקיים עם המידע החדש.
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-blue-50 p-3">
                    <div className="text-2xl font-bold text-blue-700">
                      {lastScrapeStats.listings}
                    </div>
                    <div className="text-sm text-blue-600">נכסים נמצאו</div>
                  </div>

                  <div className="rounded-lg bg-green-50 p-3">
                    <div className="text-2xl font-bold text-green-700">
                      {lastScrapeStats.created}
                    </div>
                    <div className="text-sm text-green-600">נכסים חדשים</div>
                  </div>

                  <div className="rounded-lg bg-yellow-50 p-3">
                    <div className="text-2xl font-bold text-yellow-700">
                      {lastScrapeStats.updated}
                    </div>
                    <div className="text-sm text-yellow-600">נכסים עודכנו</div>
                  </div>

                  <div className="rounded-lg bg-gray-50 p-3">
                    <div className="text-2xl font-bold text-gray-700">
                      {lastScrapeStats.duplicates + (lastScrapeStats.outdated || 0)}
                    </div>
                    <div className="text-sm text-gray-600">כפילויות/ישנים</div>
                  </div>
                </div>

                {lastScrapeStats.timeElapsed && (
                  <div className="rounded-lg bg-purple-50 p-3 text-center">
                    <div className="text-sm text-purple-600">זמן ביצוע</div>
                    <div className="text-xl font-bold text-purple-700">
                      {lastScrapeStats.timeElapsed}
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="flex gap-2">
              <Button
                onClick={() => setShowSuccessModal(false)}
                className="flex-1"
              >
                סגור
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  window.location.href = '/properties';
                }}
                className="flex-1"
              >
                צפה בנכסים
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}