import { fetchPage } from "../utils/http-client.js";
import { parseHtml, parseTable } from "../utils/html-parser.js";

const CHOFU_COUNCIL_URL =
  process.env.CHOFU_COUNCIL_URL ||
  "https://www.city.chofu.lg.jp/shiseijouhou/gikai/";

/**
 * 市公式サイトから取得した議案情報
 */
export interface CityBillInfo {
  /** 議案番号 */
  billNumber: string;
  /** 件名 */
  title: string;
  /** 議案種別（議案、請願、陳情など） */
  billType: string;
  /** 付託委員会 */
  committee: string;
  /** 提出者 */
  submitter: string;
  /** 議決日 */
  voteDate: string;
  /** 議決結果 */
  voteResult: string;
  /** ページURL */
  sourceUrl: string;
}

/**
 * 市公式サイト議案結果スクレイパー
 *
 * 調布市公式サイトの議会ページから議案テーブルをパースして
 * 議案情報を構造化データとして抽出する。
 */
export class CityWebsiteScraper {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || CHOFU_COUNCIL_URL;
  }

  /**
   * 会議結果ページの一覧を取得
   */
  async fetchResultPageLinks(): Promise<string[]> {
    const url = `${this.baseUrl}kaigikekka/`;
    console.log(`Fetching result page links from: ${url}`);

    const html = await fetchPage(url);
    const $ = parseHtml(html);

    const links: string[] = [];

    // 会議結果ページへのリンクを抽出
    $("a[href*='kaigikekka']").each((_, el) => {
      const href = $(el).attr("href");
      if (href && !links.includes(href)) {
        links.push(new URL(href, url).toString());
      }
    });

    console.log(`Found ${links.length} result page links`);
    return links;
  }

  /**
   * 会議結果ページから議案テーブルをパース
   */
  async fetchBillsFromResultPage(
    pageUrl: string
  ): Promise<CityBillInfo[]> {
    console.log(`Fetching bills from: ${pageUrl}`);

    const html = await fetchPage(pageUrl);
    const $ = parseHtml(html);

    const bills: CityBillInfo[] = [];

    // 議案テーブルを探す（複数テーブルがある場合がある）
    $("table").each((_, table) => {
      const headerText = $(table).find("th").first().text().trim();

      // 議案テーブルの判定（ヘッダーに「議案番号」「件名」等が含まれる）
      if (
        headerText.includes("番号") ||
        headerText.includes("議案") ||
        headerText.includes("件名")
      ) {
        const rows = parseTable($, `table:eq(${$(table).index("table")})`);

        for (const row of rows) {
          const bill: CityBillInfo = {
            billNumber:
              row["議案番号"] || row["番号"] || row["No."] || "",
            title: row["件名"] || row["議案名"] || row["議案件名"] || "",
            billType: row["種別"] || row["区分"] || "議案",
            committee:
              row["付託委員会"] || row["委員会"] || "",
            submitter: row["提出者"] || "",
            voteDate: row["議決日"] || row["議決年月日"] || "",
            voteResult: row["議決結果"] || row["結果"] || "",
            sourceUrl: pageUrl,
          };

          if (bill.title) {
            bills.push(bill);
          }
        }
      }
    });

    console.log(`Found ${bills.length} bills from ${pageUrl}`);
    return bills;
  }

  /**
   * 全会議結果ページから議案を一括取得
   */
  async scrapeAllBills(): Promise<CityBillInfo[]> {
    const pageLinks = await this.fetchResultPageLinks();
    const allBills: CityBillInfo[] = [];

    for (const link of pageLinks) {
      try {
        const bills = await this.fetchBillsFromResultPage(link);
        allBills.push(...bills);
      } catch (error) {
        console.error(`Failed to scrape page ${link}:`, error);
      }
    }

    console.log(`Total bills scraped: ${allBills.length}`);
    return allBills;
  }
}
