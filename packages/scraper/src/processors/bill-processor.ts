import type { SupabaseClient } from "@supabase/supabase-js";
import type { CityBillInfo } from "../scrapers/city-website-scraper.js";

/**
 * スクレイピングした生データを bills テーブルに変換・挿入するプロセッサー
 */
export class BillProcessor {
  constructor(private supabase: SupabaseClient) {}

  /**
   * 市公式サイトから取得した議案情報を bills テーブルに変換
   */
  async processCityBills(bills: CityBillInfo[]): Promise<{
    created: number;
    updated: number;
    errors: number;
  }> {
    let created = 0;
    let updated = 0;
    let errors = 0;

    for (const bill of bills) {
      try {
        // 既存の議案を bill_number で検索
        const { data: existing } = await this.supabase
          .from("bills")
          .select("id")
          .eq("bill_number", bill.billNumber)
          .maybeSingle();

        const billData = {
          title: bill.title,
          bill_number: bill.billNumber,
          bill_type: bill.billType,
          committee: bill.committee,
          submitter: bill.submitter,
          vote_result: bill.voteResult,
          source_url: bill.sourceUrl,
          status: this.mapVoteResultToStatus(bill.voteResult),
          vote_date: bill.voteDate
            ? this.parseJapaneseDate(bill.voteDate)
            : null,
        };

        if (existing) {
          const { error } = await this.supabase
            .from("bills")
            .update(billData)
            .eq("id", existing.id);

          if (error) throw error;
          updated++;
        } else {
          const { error } = await this.supabase
            .from("bills")
            .insert({
              ...billData,
              publish_status: "draft",
            });

          if (error) throw error;
          created++;
        }
      } catch (error) {
        console.error(
          `Failed to process bill ${bill.billNumber}:`,
          error
        );
        errors++;
      }
    }

    return { created, updated, errors };
  }

  /**
   * スクレイピング結果を scraped_items に保存
   */
  async saveRawData(
    items: Array<{
      sourceUrl: string;
      itemType: string;
      rawData: Record<string, unknown>;
    }>
  ): Promise<number> {
    const { data, error } = await this.supabase
      .from("scraped_items")
      .insert(
        items.map((item) => ({
          source_url: item.sourceUrl,
          item_type: item.itemType,
          raw_data: item.rawData,
          processed: false,
        }))
      )
      .select("id");

    if (error) {
      console.error("Failed to save raw data:", error);
      return 0;
    }

    return data?.length || 0;
  }

  /**
   * 議決結果を bill_status_enum にマッピング
   */
  private mapVoteResultToStatus(
    voteResult: string
  ): string {
    if (!voteResult) return "submitted";
    if (voteResult.includes("可決") || voteResult.includes("採択")) {
      return "approved";
    }
    if (voteResult.includes("否決") || voteResult.includes("不採択")) {
      return "rejected";
    }
    if (voteResult.includes("撤回")) return "withdrawn";
    if (voteResult.includes("委員会")) return "in_committee";
    return "submitted";
  }

  /**
   * 日本語の日付文字列を ISO 形式に変換
   * 例: "令和6年12月3日" → "2024-12-03"
   */
  private parseJapaneseDate(dateStr: string): string | null {
    // 令和X年M月D日 形式
    const reMatch = dateStr.match(
      /令和(\d+)年(\d+)月(\d+)日/
    );
    if (reMatch) {
      const year = 2018 + Number.parseInt(reMatch[1]);
      const month = reMatch[2].padStart(2, "0");
      const day = reMatch[3].padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    // 平成X年M月D日 形式
    const hsMatch = dateStr.match(
      /平成(\d+)年(\d+)月(\d+)日/
    );
    if (hsMatch) {
      const year = 1988 + Number.parseInt(hsMatch[1]);
      const month = hsMatch[2].padStart(2, "0");
      const day = hsMatch[3].padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    // YYYY年M月D日 形式
    const stdMatch = dateStr.match(
      /(\d{4})年(\d+)月(\d+)日/
    );
    if (stdMatch) {
      const month = stdMatch[2].padStart(2, "0");
      const day = stdMatch[3].padStart(2, "0");
      return `${stdMatch[1]}-${month}-${day}`;
    }

    // YYYY/MM/DD or YYYY-MM-DD 形式
    const isoMatch = dateStr.match(
      /(\d{4})[/-](\d{1,2})[/-](\d{1,2})/
    );
    if (isoMatch) {
      const month = isoMatch[2].padStart(2, "0");
      const day = isoMatch[3].padStart(2, "0");
      return `${isoMatch[1]}-${month}-${day}`;
    }

    return null;
  }
}
