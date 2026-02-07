import { rateLimitedFetch } from "../utils/http-client.js";
import { parseHtml, normalizeText } from "../utils/html-parser.js";

const VOICES_BASE_URL =
  process.env.VOICES_BASE_URL || "https://chofucity.gijiroku.com/voices/";

/**
 * VOICES 会議録検索から取得した会議情報
 */
export interface VoicesSession {
  /** 会議名（例: 令和6年 第4回 定例会） */
  sessionName: string;
  /** 会議日（例: 2024-12-03） */
  date: string;
  /** 会議録詳細ページURL */
  detailUrl: string;
  /** 会議種別（本会議、委員会など） */
  meetingType: string;
}

/**
 * VOICES 会議録の発言情報
 */
export interface VoicesSpeech {
  /** 発言者名 */
  speaker: string;
  /** 発言内容 */
  content: string;
  /** 発言順序 */
  order: number;
}

/**
 * VOICES 会議録の議案情報
 */
export interface VoicesBillInfo {
  /** 議案番号 */
  billNumber: string;
  /** 議案名 */
  billTitle: string;
  /** 議決結果 */
  result: string;
  /** 関連する発言 */
  speeches: VoicesSpeech[];
}

/**
 * VOICES 会議録スクレイパー
 *
 * 調布市議会 VOICES 会議録検索システムからデータを取得する。
 * CGI ベース（voiweb.exe）で、Shift-JIS エンコーディング。
 *
 * ACT=100: 会議一覧
 * ACT=200: 会議録詳細
 */
export class VoicesScraper {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || VOICES_BASE_URL;
  }

  /**
   * 会議一覧を取得
   * ACT=100 で会議の一覧ページを取得し、各会議のリンクを抽出
   */
  async fetchSessionList(year?: number): Promise<VoicesSession[]> {
    const targetYear = year || new Date().getFullYear();
    const url = `${this.baseUrl}CGI/voiweb.exe?ACT=100&KESSION=${targetYear}`;

    console.log(`Fetching session list for year ${targetYear}...`);
    const html = await rateLimitedFetch(url, { encoding: "Shift_JIS" });
    const $ = parseHtml(html);

    const sessions: VoicesSession[] = [];

    // VOICES の会議一覧は table レイアウトで構成されている
    $("a[href*='ACT=200']").each((_, el) => {
      const href = $(el).attr("href") || "";
      const text = $(el).text().trim();

      // テキストから会議名と日付を抽出
      const dateMatch = text.match(
        /(\d{4})年(\d{1,2})月(\d{1,2})日/
      );
      const date = dateMatch
        ? `${dateMatch[1]}-${dateMatch[2].padStart(2, "0")}-${dateMatch[3].padStart(2, "0")}`
        : "";

      const meetingType = text.includes("委員会")
        ? "committee"
        : "plenary";

      sessions.push({
        sessionName: normalizeText(text),
        date,
        detailUrl: new URL(href, this.baseUrl).toString(),
        meetingType,
      });
    });

    console.log(`Found ${sessions.length} sessions for year ${targetYear}`);
    return sessions;
  }

  /**
   * 会議録詳細ページから発言を取得
   */
  async fetchSessionDetail(
    detailUrl: string
  ): Promise<VoicesSpeech[]> {
    console.log(`Fetching session detail: ${detailUrl}`);
    const html = await rateLimitedFetch(detailUrl, {
      encoding: "Shift_JIS",
    });
    const $ = parseHtml(html);

    const speeches: VoicesSpeech[] = [];
    let order = 0;

    // VOICES の発言セクションを解析
    // 発言者名は通常 <b> や特定クラスで強調されている
    $(".speech, .hatsugen, tr[class*='speak']").each((_, el) => {
      const speaker = $(el)
        .find(".speaker, b:first, td:first-child")
        .text()
        .trim();
      const content = $(el)
        .find(".content, td:last-child, .hatsugen_body")
        .text()
        .trim();

      if (speaker && content) {
        speeches.push({
          speaker: normalizeText(speaker),
          content: normalizeText(content),
          order: order++,
        });
      }
    });

    // フォールバック: テーブルベースの解析
    if (speeches.length === 0) {
      $("table tr").each((_, row) => {
        const cells = $(row).find("td");
        if (cells.length >= 2) {
          const speaker = $(cells[0]).text().trim();
          const content = $(cells[1]).text().trim();

          if (
            speaker &&
            content &&
            speaker.length < 30 &&
            content.length > 10
          ) {
            speeches.push({
              speaker: normalizeText(speaker),
              content: normalizeText(content),
              order: order++,
            });
          }
        }
      });
    }

    console.log(`Found ${speeches.length} speeches`);
    return speeches;
  }

  /**
   * 特定年度の全会議録を一括取得
   */
  async scrapeYear(
    year?: number
  ): Promise<{ session: VoicesSession; speeches: VoicesSpeech[] }[]> {
    const sessions = await this.fetchSessionList(year);
    const results: {
      session: VoicesSession;
      speeches: VoicesSpeech[];
    }[] = [];

    for (const session of sessions) {
      try {
        const speeches = await this.fetchSessionDetail(
          session.detailUrl
        );
        results.push({ session, speeches });
      } catch (error) {
        console.error(
          `Failed to scrape session ${session.sessionName}:`,
          error
        );
      }
    }

    return results;
  }
}
