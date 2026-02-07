import type { Database } from "@chofu-gikai/supabase";

export type Bill = Database["public"]["Tables"]["bills"]["Row"];
export type BillInsert = Database["public"]["Tables"]["bills"]["Insert"];
export type BillUpdate = Database["public"]["Tables"]["bills"]["Update"];

export type BillStatus = Database["public"]["Enums"]["bill_status_enum"];
export type BillPublishStatus =
  Database["public"]["Enums"]["bill_publish_status"];

export type BillWithContent = Bill & {
  bill_content?: Database["public"]["Tables"]["bill_contents"]["Row"];
};

// ステータスを日本語ラベルに変換する関数
export function getBillStatusLabel(status: BillStatus): string {
  switch (status) {
    case "preparing":
      return "準備中";
    case "submitted":
      return "提出済み";
    case "in_committee":
      return "委員会審査中";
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
