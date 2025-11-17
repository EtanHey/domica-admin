import { ScrapingLayout } from '@/components/scraping-layout';
import { Yad2ScraperEnhanced } from '@/components/yad2-scraper-enhanced';

export default function Yad2ScrapingPage() {
  return (
    <ScrapingLayout
      title="PoC חיפוש יד2"
      description="הדגמה של מערכת חיפוש וגירוד נתונים מיד2"
      sourcePlatform="yad2"
      showScraperComponent={true}
      scraperComponent={<Yad2ScraperEnhanced />}
    />
  );
}
