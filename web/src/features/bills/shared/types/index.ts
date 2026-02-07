import type { Database } from "@chofu-gikai/supabase";

// Database types
export type Bill = Database["public"]["Tables"]["bills"]["Row"];
export type BillInsert = Database["public"]["Tables"]["bills"]["Insert"];
export type BillUpdate = Database["public"]["Tables"]["bills"]["Update"];

export type BillContent = Database["public"]["Tables"]["bill_contents"]["Row"];
export type BillContentInsert =
  Database["public"]["Tables"]["bill_contents"]["Insert"];
export type BillContentUpdate =
  Database["public"]["Tables"]["bill_contents"]["Update"];

// Enums
export type BillStatusEnum = Database["public"]["Enums"]["bill_status_enum"];

// 投票結果型（地方議会向け）
export type VoteResult = {
  result: "passed" | "rejected";
  votes_for?: number;
  votes_against?: number;
  date?: string;
  note?: string;
};

// 公開ステータス型（議案の公開/非公開を管理）
export type BillPublishStatus = "draft" | "published" | "coming_soon";

// Coming Soon議案の型（最小限の情報のみ）
export type ComingSoonBill = {
  id: string;
  name: string; // 正式名称
  title: string | null; // わかりやすいタイトル（bill_contentsから）
  source_url: string | null;
};

export type BillTag = {
  id: string;
  label: string;
};

export type FeaturedTag = {
  id: string;
  label: string;
  priority: number;
};

export type BillWithContent = Omit<Bill, "vote_result"> & {
  bill_content?: BillContent;
  vote_result?: VoteResult | string | null;
  tags: BillTag[];
  featured_tag?: FeaturedTag;
};

// タグごとにグループ化された議案
export type BillsByTag = {
  tag: BillTag & { description?: string; priority: number };
  bills: BillWithContent[];
};

// ステータスを日本語ラベルに変換する関数
export function getBillStatusLabel(status: BillStatusEnum): string {
  switch (status) {
    case "preparing":
      return "準備中";
    case "submitted":
      return "提出済み";
    case "in_committee":
      return "委員会審議中";
    case "in_plenary":
      return "本会議審議中";
    case "approved":
      return "可決";
    case "rejected":
      return "否決";
    case "withdrawn":
      return "撤回";
    default:
      return status;
  }
}
