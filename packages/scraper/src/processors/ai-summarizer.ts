import OpenAI from "openai";
import type { SupabaseClient } from "@supabase/supabase-js";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

/**
 * AI 要約パイプライン
 *
 * スクレイプした議案と会議録テキストから、2段階の解説を生成する:
 * - normal（やさしく）: 平易な言葉で要約
 * - hard（詳しく）: 専門用語含む詳細解説
 */
export class AiSummarizer {
  private openai: OpenAI;

  constructor(apiKey?: string) {
    this.openai = new OpenAI({
      apiKey: apiKey || OPENAI_API_KEY,
    });
  }

  /**
   * 議案の2段階解説を生成
   */
  async generateBillSummaries(
    billTitle: string,
    billContent: string,
    minutesText?: string
  ): Promise<{
    normalSummary: string;
    hardSummary: string;
  }> {
    const context = this.buildContext(
      billTitle,
      billContent,
      minutesText
    );

    const [normalSummary, hardSummary] = await Promise.all([
      this.generateSummary(context, "normal"),
      this.generateSummary(context, "hard"),
    ]);

    return { normalSummary, hardSummary };
  }

  /**
   * 生成した解説を bill_contents テーブルに保存
   */
  async saveSummaries(
    supabase: SupabaseClient,
    billId: string,
    summaries: { normalSummary: string; hardSummary: string }
  ): Promise<void> {
    // normal（やさしく）を保存
    const { error: normalError } = await supabase
      .from("bill_contents")
      .upsert(
        {
          bill_id: billId,
          difficulty_level: "normal",
          content: summaries.normalSummary,
        },
        { onConflict: "bill_id,difficulty_level" }
      );

    if (normalError) {
      console.error("Failed to save normal summary:", normalError);
    }

    // hard（詳しく）を保存
    const { error: hardError } = await supabase
      .from("bill_contents")
      .upsert(
        {
          bill_id: billId,
          difficulty_level: "hard",
          content: summaries.hardSummary,
        },
        { onConflict: "bill_id,difficulty_level" }
      );

    if (hardError) {
      console.error("Failed to save hard summary:", hardError);
    }
  }

  private buildContext(
    title: string,
    content: string,
    minutes?: string
  ): string {
    let context = `# 議案: ${title}\n\n${content}`;

    if (minutes) {
      context += `\n\n## 会議録からの関連発言\n\n${minutes}`;
    }

    return context;
  }

  private async generateSummary(
    context: string,
    level: "normal" | "hard"
  ): Promise<string> {
    const systemPrompt =
      level === "normal"
        ? `あなたは調布市議会の議案について、市民にわかりやすく解説するアシスタントです。
以下のルールに従って解説を作成してください：
- 専門用語を使わず、平易な言葉で説明する
- 市民生活への影響を具体的に述べる
- Markdown形式で構造的に記述する
- 「## ひとことで言うと」「## 詳しい内容」「## 市民への影響」のセクションで構成する`
        : `あなたは調布市議会の議案について、詳細な解説を提供する専門家です。
以下のルールに従って解説を作成してください：
- 法的・制度的な背景を含めて解説する
- 必要に応じて専門用語を使い、その説明も付ける
- 関連する法令や条例への言及を含める
- Markdown形式で構造的に記述する
- 「## 概要」「## 背景と経緯」「## 詳細な内容」「## 法的根拠」「## 議論のポイント」のセクションで構成する`;

    const response = await this.openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `以下の議案について解説を作成してください。\n\n${context}`,
        },
      ],
      max_tokens: 2000,
      temperature: 0.3,
    });

    return response.choices[0]?.message?.content || "";
  }
}
