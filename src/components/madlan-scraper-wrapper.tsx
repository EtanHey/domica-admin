'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { MadlanResultsModal } from './madlan-results-modal';
import { 
  Search, 
  AlertCircle,
  Loader2,
  CheckCircle,
  Eye,
  Sparkles,
  Zap,
  TrendingUp,
  Target,
  Rocket,
  Play,
  PartyPopper,
  Heart
} from 'lucide-react';

interface MadlanListing {
  id: string;
  title: string;
  price: number;
  address: string;
  city: string;
  neighborhood: string;
  rooms: number;
  area: number;
  floor: number;
  totalFloors: number;
  propertyType: string;
  description: string;
  images: string[];
  amenities: string[];
  entryDate: string;
  publishDate: string;
  contactName: string;
  contactPhone: string;
  isPromoted: boolean;
  sourceUrl?: string;
  existingProperty?: any;
  lastScrapedAt?: string;
  isUpdate?: boolean;
}

interface SaveStatus {
  success?: boolean;
  message?: string;
  savedCount?: number;
  updatedCount?: number;
  skippedDuplicates?: number;
  totalCount?: number;
}

interface ScrapingProgress {
  stage: 'urls' | 'scraping' | 'saving' | 'complete';
  message: string;
  current?: number;
  total?: number;
  completed?: number;
  percentage?: number;
}

export function MadlanScraperWrapper() {
  const { toast } = useToast();
  const [searchUrl, setSearchUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [listings, setListings] = useState<MadlanListing[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPrivateOnly, setIsPrivateOnly] = useState(false);
  const [checkRecent, setCheckRecent] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus | null>(null);
  const [scrapingProgress, setScrapingProgress] = useState<ScrapingProgress | null>(null);
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [scrapingComplete, setScrapingComplete] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [lastScrapeStats, setLastScrapeStats] = useState<{
    totalFound: number;
    processed: number;
    timeElapsed: string;
    skippedRecent?: number;
    savedApiCalls?: number;
    updated?: number;
  } | null>(null);

  // Auto-open modal when scraping completes
  useEffect(() => {
    if (scrapingComplete && listings.length > 0) {
      setShowResultsModal(true);
      setScrapingComplete(false);
    }
  }, [scrapingComplete, listings.length]);

  // Poll for real-time progress updates
  const pollProgress = (sessionId: string) => {
    const maxAttempts = 300; // 5 minutes max (every 1000ms)
    let attempts = 0;
    let pollingStopped = false;

    const stopPolling = () => {
      pollingStopped = true;
      console.log('Polling manually stopped');
    };

    const poll = async (): Promise<void> => {
      if (pollingStopped) return;

      try {
        attempts++;
        const response = await fetch(`/api/scrape-madlan-progress?sessionId=${sessionId}`);
        const data = await response.json();

        if (data.progress) {
          setScrapingProgress(data.progress);

          // If complete or error, stop polling
          if (data.progress.stage === 'complete' || data.progress.stage === 'error') {
            console.log('Polling stopped: stage is', data.progress.stage);
            return;
          }

          // Continue polling if still in progress and under max attempts
          if (attempts < maxAttempts && !pollingStopped) {
            setTimeout(poll, 1000); // Poll every second
          }
        } else if (attempts < maxAttempts && !pollingStopped) {
          // No progress yet, keep polling
          setTimeout(poll, 1000);
        }
      } catch (error) {
        console.error('Progress polling error:', error);
        // Continue polling on error if under max attempts
        if (attempts < maxAttempts && !pollingStopped) {
          setTimeout(poll, 2000); // Wait a bit longer on error
        }
      }
    };

    // Start polling
    poll();

    // Return function to stop polling
    return stopPolling;
  };

  const handleSaveToSupabase = async () => {
    if (listings.length === 0) {
      setSaveStatus({ success: false, message: 'אין נכסים לשמירה' });
      return;
    }

    setIsSaving(true);
    setSaveStatus(null);
    setScrapingProgress({
      stage: 'saving',
      message: 'שומר נכסים למסד הנתונים...',
      percentage: 0
    });

    try {
      // Add source URL to each listing
      const listingsWithSource = listings.map(listing => ({
        ...listing,
        sourceUrl: searchUrl
      }));

      const response = await fetch('/api/save-madlan-properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ properties: listingsWithSource }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'שגיאה בשמירת הנכסים');
      }

      setScrapingProgress({
        stage: 'complete',
        message: 'נכסים נשמרו בהצלחה!',
        percentage: 100
      });

      setSaveStatus({
        success: true,
        message: `נשמרו ${data.savedCount} מתוך ${data.totalCount} נכסים בהצלחה`,
        savedCount: data.savedCount,
        updatedCount: data.updatedCount,
        skippedDuplicates: data.skippedDuplicates,
        totalCount: data.totalCount
      });

      // Trigger success animation
      setSaveSuccess(true);

      // After successful save, update the listings with fresh last_seen_at dates
      // This ensures the UI shows current timestamps instead of old ones
      if (data.updatedCount > 0 || data.savedCount > 0) {
        // Re-check the URLs to get updated timestamps
        const urls = listings.map(listing => {
          // Construct the full URL if needed
          if (!listing.sourceUrl || !listing.sourceUrl.includes('madlan.co.il')) {
            return `https://www.madlan.co.il/listings/${listing.id}`;
          }
          return listing.sourceUrl;
        });

        try {
          const checkResponse = await fetch('/api/check-madlan-scraped', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ urls }),
          });

          if (checkResponse.ok) {
            const checkData = await checkResponse.json();

            // Update listings with fresh timestamps
            const updatedListings = listings.map(listing => {
              const freshData = checkData.alreadyScraped?.find(
                (scraped: any) => scraped.url.includes(listing.id) ||
                                 scraped.title === listing.title
              );

              if (freshData) {
                return {
                  ...listing,
                  lastScrapedAt: freshData.lastScrapedAt,
                  existingProperty: {
                    ...listing.existingProperty,
                    last_seen_at: freshData.lastScrapedAt,
                    updated_at: freshData.lastScrapedAt
                  }
                };
              }
              return listing;
            });

            setListings(updatedListings);
          }
        } catch (error) {
          console.error('Error refreshing timestamps:', error);
          // Non-critical error, don't show to user
        }
      }

      // Show success toast with detailed info
      const savedCount = Number(data.savedCount) || 0;
      const updatedCount = Number(data.updatedCount) || 0;
      const skippedCount = Number(data.skippedDuplicates) || 0;
      
      toast({
        title: "🎉 נכסים נשמרו בהצלחה!",
        description: `נשמרו ${savedCount} נכסים חדשים${updatedCount > 0 ? `, עודכנו ${updatedCount}` : ''}${skippedCount > 0 ? `, דילגו על ${skippedCount} כפולים` : ''}`,
        className: "border-green-200 bg-green-50 text-green-800",
      });

      // Clear progress after delay
      setTimeout(() => {
        setScrapingProgress(null);
        setSaveStatus(null);
        setSaveSuccess(false);
      }, 8000);
    } catch (err) {
      setScrapingProgress(null);
      const errorMessage = err instanceof Error ? err.message : 'שגיאה בשמירת הנכסים';
      
      setSaveStatus({
        success: false,
        message: errorMessage
      });

      // Show error toast
      toast({
        title: "❌ שגיאה בשמירה",
        description: errorMessage,
        variant: "destructive",
      });

      // Clear save status after delay
      setTimeout(() => {
        setSaveStatus(null);
      }, 5000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleScrape = async () => {
    if (!searchUrl.includes('madlan.co.il')) {
      setError('נא להזין כתובת URL תקינה של מדלן');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSaveStatus(null);
    setListings([]);
    setLastScrapeStats(null);

    const startTime = Date.now();
    let stopPolling: (() => void) | null = null;

    try {
      // Modify URL to add private filter if needed
      let finalUrl = searchUrl;
      if (isPrivateOnly && !searchUrl.includes('private')) {
        if (searchUrl.includes('?')) {
          finalUrl = searchUrl.includes('filters=') 
            ? searchUrl.replace('filters=', 'filters=_0-15000___private_______0-10000_______search-filter-top-bar&tracking_search_source=filter_apply&filters=')
            : searchUrl + '&filters=_0-15000___private_______0-10000_______search-filter-top-bar&tracking_search_source=filter_apply';
        } else {
          finalUrl = searchUrl + '?filters=_0-15000___private_______0-10000_______search-filter-top-bar&tracking_search_source=filter_apply';
        }
      }

      // Generate unique session ID for progress tracking
      const sessionId = `madlan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Start polling for progress updates
      stopPolling = pollProgress(sessionId);

      // Start actual scraping with session ID
      const response = await fetch('/api/scrape-madlan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: finalUrl, sessionId, checkRecent }),
      });

      if (!response.ok) {
        throw new Error(`שגיאה בגירוד הנתונים: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const endTime = Date.now();
      const timeElapsed = ((endTime - startTime) / 1000).toFixed(1) + ' שניות';

      // Check if property already exists but not allowing updates
      if (data.alreadyExists && !data.isUpdate) {
        setError(`הנכס כבר קיים במערכת: ${data.existingProperty?.title || 'נכס קיים'}`);
        setListings([]);
        setLastScrapeStats({
          totalFound: 0,
          processed: 0,
          timeElapsed,
          skippedRecent: 1,
          savedApiCalls: 1
        });
        setScrapingComplete(false);
      } else {
        // Handle property update case
        if (data.isUpdate && data.existingProperty) {
          console.log('Property update detected:', data.existingProperty.title);
          // Show update message
          toast({
            title: "🔄 עדכון נכס קיים",
            description: `הנכס "${data.existingProperty.title}" נמצא במערכת ויעודכן עם הנתונים החדשים`,
            className: "border-blue-200 bg-blue-50 text-blue-800",
          });

          // Mark the listings as updates and include existing property info
          const listingsWithUpdateInfo = (data.listings || []).map((listing: MadlanListing) => ({
            ...listing,
            isUpdate: true,
            existingProperty: data.existingProperty
          }));
          setListings(listingsWithUpdateInfo);
        } else {
          setListings(data.listings || []);
        }
        setLastScrapeStats({
          totalFound: data.summary?.totalFound || data.listings?.length || 0,
          processed: data.listings?.length || 0,
          timeElapsed,
          skippedRecent: data.summary?.skippedRecent,
          savedApiCalls: data.summary?.savedApiCalls,
          updated: data.summary?.updated
        });
        setScrapingComplete(true);
      }

      // Stop polling and clear progress after showing completion
      if (stopPolling) stopPolling();
      setTimeout(() => {
        setScrapingProgress(null);
      }, 2000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'שגיאה בטעינת הנתונים');
      setListings([]);
      setScrapingProgress(null);
      // Stop polling on error too
      if (stopPolling) stopPolling();
    } finally {
      setIsLoading(false);
    }
  };

  const resetScraping = () => {
    setListings([]);
    setError(null);
    setSaveStatus(null);
    setScrapingProgress(null);
    setLastScrapeStats(null);
  };

  const hasResults = listings.length > 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="relative">
              <Search className="h-5 w-5" />
              {isLoading && (
                <div className="absolute -top-1 -right-1 h-3 w-3">
                  <Sparkles className="h-3 w-3 text-green-500 animate-pulse" />
                </div>
              )}
            </div>
            חיפוש נכסים במדלן
            {hasResults && (
              <Badge className="bg-green-100 text-green-800 border-green-200 animate-bounce">
                {listings.length} נמצאו!
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            הזן כתובת URL של דף חיפוש במדלן לגירוד נתונים מהיר ומקבילי
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="https://www.madlan.co.il/for-rent/תל-אביב-יפו-ישראל"
              value={searchUrl}
              onChange={(e) => {
                setSearchUrl(e.target.value);
                if (error) setError(null);
              }}
              className="flex-1"
              dir="ltr"
              disabled={isLoading}
            />
            <Button 
              onClick={handleScrape}
              disabled={isLoading || !searchUrl}
              className="min-w-[140px] relative overflow-hidden group"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  מחפש...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                  חפש נכסים
                </>
              )}
              {!isLoading && (
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </Button>
          </div>

          <div className="flex flex-wrap gap-4 mb-4">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="private-only"
                checked={isPrivateOnly}
                onCheckedChange={(checked) => setIsPrivateOnly(checked as boolean)}
                disabled={isLoading}
              />
              <Label htmlFor="private-only" className="text-sm flex items-center gap-1">
                <Target className="h-3 w-3" />
                חיפוש עסקאות פרטיות בלבד
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="check-recent"
                checked={checkRecent}
                onCheckedChange={(checked) => setCheckRecent(checked as boolean)}
                disabled={isLoading}
              />
              <Label htmlFor="check-recent" className="text-sm flex items-center gap-1 text-muted-foreground">
                <Zap className="h-3 w-3" />
                דלג על נכסים שנסרקו לאחרונה (איטי יותר)
              </Label>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Zap className="h-3 w-3" />
              דוגמאות לחיפוש:
            </span>
            {[
              { label: 'השכרה בתל אביב', url: 'https://www.madlan.co.il/for-rent/תל-אביב-יפו-ישראל' },
              { label: 'השכרה בירושלים', url: 'https://www.madlan.co.il/for-rent/ירושלים-ישראל' },
              { label: 'השכרה בחיפה', url: 'https://www.madlan.co.il/for-rent/חיפה-ישראל' },
              { label: 'עסקאות פרטיות בחיפה', url: 'https://www.madlan.co.il/for-rent/חיפה-ישראל', private: true }
            ].map((example, index) => (
              <Button
                key={index}
                variant="link"
                size="sm"
                className="h-auto p-0 hover:scale-105 transition-transform"
                disabled={isLoading}
                onClick={() => {
                  setSearchUrl(example.url);
                  if (example.private) setIsPrivateOnly(true);
                  resetScraping();
                }}
              >
                {example.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Scraping Progress */}
      {scrapingProgress && (
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="relative">
                <Loader2 className="h-5 w-5 animate-spin text-green-600" />
                <div className="absolute inset-0 rounded-full border border-green-300 animate-pulse" />
              </div>
              <div>
                <div className="font-medium text-green-800">{scrapingProgress.message}</div>
                <div className="text-sm text-green-600 space-y-1">
                  {scrapingProgress.current && scrapingProgress.total && (
                    <div>עכשיו עובד על: {scrapingProgress.current}/{scrapingProgress.total}</div>
                  )}
                  {scrapingProgress.completed !== undefined && scrapingProgress.total && (
                    <div>הושלמו בהצלחה: {scrapingProgress.completed}/{scrapingProgress.total}</div>
                  )}
                </div>
              </div>
            </div>
            {scrapingProgress.percentage && (
              <Progress value={scrapingProgress.percentage} className="h-2" />
            )}
          </CardContent>
        </Card>
      )}

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" className="animate-in slide-in-from-top-2">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>שגיאה</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Success Summary */}
      {hasResults && lastScrapeStats && !isLoading && (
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
                    <span>נמצאו {lastScrapeStats.totalFound} נכסים</span>
                    <span>זמן: {lastScrapeStats.timeElapsed}</span>
                    {lastScrapeStats.skippedRecent && lastScrapeStats.skippedRecent > 0 && (
                      <Badge className="bg-blue-100 text-blue-800">
                        חסכנו {lastScrapeStats.savedApiCalls} קריאות API
                      </Badge>
                    )}
                    {saveSuccess && (
                      <Badge className="bg-green-200 text-green-800 animate-bounce">
                        נשמר! ✓
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              
              <Button
                onClick={() => setShowResultsModal(true)}
                className={`gap-2 ${saveSuccess ? 'bg-green-700 hover:bg-green-800 shadow-lg' : 'bg-green-600 hover:bg-green-700'} transition-all duration-300`}
                size="sm"
              >
                <Eye className="h-4 w-4" />
                צפה בתוצאות
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Modal */}
      <MadlanResultsModal
        open={showResultsModal}
        onOpenChange={setShowResultsModal}
        listings={listings}
        isLoading={isLoading}
        onSave={handleSaveToSupabase}
        isSaving={isSaving}
        saveStatus={saveStatus}
        searchUrl={searchUrl}
        scrapingStats={lastScrapeStats ? {
          totalFound: lastScrapeStats.totalFound,
          processed: lastScrapeStats.processed,
          saved: 0
        } : undefined}
      />
    </div>
  );
}