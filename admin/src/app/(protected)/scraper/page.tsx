import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrapeLogList } from "@/features/scraper/components/scrape-log-list";
import { ScrapeTriggerButton } from "@/features/scraper/components/scrape-trigger-button";
import { ScrapedItemsReview } from "@/features/scraper/components/scraped-items-review";

export default function ScraperPage() {
  // TODO: スクレイパーDB連携後にデータ取得を実装
  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">スクレイピング管理</h1>
        <ScrapeTriggerButton />
      </div>

      <div className="space-y-8">
        {/* 未処理アイテムのレビュー */}
        <Card>
          <CardHeader>
            <CardTitle>スクレイプ結果レビュー</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrapedItemsReview items={[]} />
          </CardContent>
        </Card>

        {/* スクレイプ実行ログ */}
        <Card>
          <CardHeader>
            <CardTitle>実行ログ</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrapeLogList logs={[]} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
