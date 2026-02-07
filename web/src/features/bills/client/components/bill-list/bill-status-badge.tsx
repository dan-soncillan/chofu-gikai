import { Badge } from "@/components/ui/badge";
import type { BillStatusEnum } from "../../../shared/types";

interface BillStatusBadgeProps {
  status: BillStatusEnum;
  className?: string;
}

// カード用の簡略化されたステータスラベルを取得
function getCardStatusLabel(status: BillStatusEnum): string {
  switch (status) {
    case "submitted":
    case "in_committee":
    case "in_plenary":
      return "審議中";
    case "approved":
      return "可決";
    case "rejected":
      return "否決";
    default:
      return "議案提出前";
  }
}

export function BillStatusBadge({ status, className }: BillStatusBadgeProps) {
  const getStatusVariant = (status: BillStatusEnum) => {
    switch (status) {
      case "submitted":
      case "in_committee":
      case "in_plenary":
        return "light";
      case "approved":
        return "default";
      case "rejected":
        return "dark";
      default:
        return "muted";
    }
  };

  return (
    <Badge variant={getStatusVariant(status)} className={className}>
      {getCardStatusLabel(status)}
    </Badge>
  );
}
