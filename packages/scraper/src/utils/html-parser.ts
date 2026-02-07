import * as cheerio from "cheerio";

export type CheerioAPI = ReturnType<typeof cheerio.load>;

/**
 * HTML 文字列を cheerio でパースする
 */
export function parseHtml(html: string): CheerioAPI {
  return cheerio.load(html);
}

/**
 * テーブルを行ごとのオブジェクト配列に変換する
 * ヘッダー行をキーとして使用
 */
export function parseTable(
  $: CheerioAPI,
  tableSelector: string
): Record<string, string>[] {
  const table = $(tableSelector);
  if (table.length === 0) return [];

  const headers: string[] = [];
  table
    .find("tr:first-child th, tr:first-child td")
    .each((_, el) => {
      headers.push($(el).text().trim());
    });

  const rows: Record<string, string>[] = [];
  table
    .find("tr")
    .slice(1)
    .each((_, row) => {
      const cells: Record<string, string> = {};
      $(row)
        .find("td")
        .each((i, cell) => {
          const key = headers[i] || `col_${i}`;
          cells[key] = $(cell).text().trim();
        });
      if (Object.keys(cells).length > 0) {
        rows.push(cells);
      }
    });

  return rows;
}

/**
 * テキストの正規化（余分な空白・改行を除去）
 */
export function normalizeText(text: string): string {
  return text
    .replace(/[\r\n]+/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n /g, "\n")
    .trim();
}
