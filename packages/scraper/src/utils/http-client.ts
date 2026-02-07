import iconv from "iconv-lite";

interface FetchOptions {
  encoding?: string;
  retries?: number;
  delayMs?: number;
}

/**
 * Shift-JIS 対応 HTTP クライアント
 * VOICES 会議録検索は Shift-JIS でレスポンスを返すため、
 * iconv-lite で UTF-8 に変換する
 */
export async function fetchWithEncoding(
  url: string,
  options: FetchOptions = {}
): Promise<string> {
  const { encoding = "Shift_JIS", retries = 3, delayMs = 1500 } = options;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const buffer = Buffer.from(await response.arrayBuffer());

      if (encoding === "UTF-8" || encoding === "utf-8") {
        return buffer.toString("utf-8");
      }

      return iconv.decode(buffer, encoding);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error);

      if (message.includes("Server Busy") || attempt < retries) {
        console.warn(
          `Attempt ${attempt}/${retries} failed for ${url}: ${message}`
        );
        await sleep(delayMs * attempt);
        continue;
      }

      throw error;
    }
  }

  throw new Error(`Failed to fetch ${url} after ${retries} retries`);
}

/**
 * UTF-8 ページの取得（市公式サイト用）
 */
export async function fetchPage(url: string): Promise<string> {
  return fetchWithEncoding(url, { encoding: "UTF-8" });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * レート制限付きリクエスト（1-2秒間隔）
 */
export async function rateLimitedFetch(
  url: string,
  options: FetchOptions = {}
): Promise<string> {
  const result = await fetchWithEncoding(url, options);
  await sleep(1000 + Math.random() * 1000);
  return result;
}
