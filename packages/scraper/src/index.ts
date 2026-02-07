import { createClient } from "@supabase/supabase-js";
import { VoicesScraper } from "./scrapers/voices-scraper.js";
import { CityWebsiteScraper } from "./scrapers/city-website-scraper.js";
import { BillProcessor } from "./processors/bill-processor.js";
import { AiSummarizer } from "./processors/ai-summarizer.js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error(
    "Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set"
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function logScrapeStart(source: string): Promise<string> {
  const { data, error } = await supabase
    .from("scrape_logs")
    .insert({
      source,
      status: "running",
      started_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error) throw error;
  return data.id;
}

async function logScrapeEnd(
  logId: string,
  status: "success" | "error",
  stats: {
    recordsFound?: number;
    recordsCreated?: number;
    recordsUpdated?: number;
    errorMessage?: string;
  }
): Promise<void> {
  await supabase
    .from("scrape_logs")
    .update({
      status,
      records_found: stats.recordsFound || 0,
      records_created: stats.recordsCreated || 0,
      records_updated: stats.recordsUpdated || 0,
      error_message: stats.errorMessage,
      completed_at: new Date().toISOString(),
    })
    .eq("id", logId);
}

/**
 * VOICES 会議録をスクレイプ
 */
async function scrapeVoices(year?: number): Promise<void> {
  const logId = await logScrapeStart("voices");

  try {
    const scraper = new VoicesScraper();
    const results = await scraper.scrapeYear(year);

    const processor = new BillProcessor(supabase);

    let totalSaved = 0;
    for (const { session, speeches } of results) {
      const saved = await processor.saveRawData(
        speeches.map((speech) => ({
          sourceUrl: session.detailUrl,
          itemType: "voices_speech",
          rawData: {
            sessionName: session.sessionName,
            date: session.date,
            meetingType: session.meetingType,
            ...speech,
          },
        }))
      );
      totalSaved += saved;
    }

    await logScrapeEnd(logId, "success", {
      recordsFound: results.reduce(
        (acc, r) => acc + r.speeches.length,
        0
      ),
      recordsCreated: totalSaved,
    });

    console.log(`VOICES scrape completed: ${totalSaved} records saved`);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);
    await logScrapeEnd(logId, "error", { errorMessage: message });
    console.error("VOICES scrape failed:", message);
    throw error;
  }
}

/**
 * 市公式サイトから議案をスクレイプ
 */
async function scrapeCityWebsite(): Promise<void> {
  const logId = await logScrapeStart("city_website");

  try {
    const scraper = new CityWebsiteScraper();
    const bills = await scraper.scrapeAllBills();

    const processor = new BillProcessor(supabase);

    // 生データを保存
    await processor.saveRawData(
      bills.map((bill) => ({
        sourceUrl: bill.sourceUrl,
        itemType: "city_bill",
        rawData: bill as unknown as Record<string, unknown>,
      }))
    );

    // bills テーブルに変換・挿入
    const result = await processor.processCityBills(bills);

    await logScrapeEnd(logId, "success", {
      recordsFound: bills.length,
      recordsCreated: result.created,
      recordsUpdated: result.updated,
    });

    console.log(
      `City website scrape completed: ${result.created} created, ${result.updated} updated, ${result.errors} errors`
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);
    await logScrapeEnd(logId, "error", { errorMessage: message });
    console.error("City website scrape failed:", message);
    throw error;
  }
}

/**
 * AI 要約を生成
 */
async function generateSummaries(): Promise<void> {
  if (!process.env.OPENAI_API_KEY) {
    console.error("Error: OPENAI_API_KEY must be set for summarization");
    process.exit(1);
  }

  const summarizer = new AiSummarizer();

  // bill_contents が未作成の公開済み議案を取得
  const { data: bills, error } = await supabase
    .from("bills")
    .select("id, title")
    .eq("publish_status", "published")
    .is("bill_number", null)
    .not("title", "is", null);

  // 全公開済み議案のうち、まだ解説がないものを取得
  const { data: billsWithoutContent, error: error2 } = await supabase
    .from("bills")
    .select(
      `
      id, title,
      bill_contents(id)
    `
    )
    .eq("publish_status", "published");

  if (error2) {
    console.error("Failed to fetch bills:", error2);
    return;
  }

  const billsNeedingSummary = (billsWithoutContent || []).filter(
    (bill) =>
      !bill.bill_contents || (bill.bill_contents as unknown[]).length === 0
  );

  console.log(
    `Found ${billsNeedingSummary.length} bills needing summaries`
  );

  for (const bill of billsNeedingSummary) {
    try {
      console.log(`Generating summaries for: ${bill.title}`);
      const summaries = await summarizer.generateBillSummaries(
        bill.title || "",
        "" // 初回は議案タイトルのみで生成
      );

      await summarizer.saveSummaries(supabase, bill.id, summaries);
      console.log(`Summaries saved for bill ${bill.id}`);
    } catch (error) {
      console.error(
        `Failed to generate summary for bill ${bill.id}:`,
        error
      );
    }
  }
}

// CLI エントリポイント
async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const source = args
    .find((a) => a.startsWith("--source="))
    ?.split("=")[1];
  const shouldSummarize = args.includes("--summarize");

  console.log("=== 調布市議会ウォッチ スクレイパー ===");
  console.log(`Time: ${new Date().toISOString()}`);

  if (shouldSummarize) {
    await generateSummaries();
    return;
  }

  if (!source || source === "city") {
    await scrapeCityWebsite();
  }

  if (!source || source === "voices") {
    await scrapeVoices();
  }

  console.log("=== スクレイプ完了 ===");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
