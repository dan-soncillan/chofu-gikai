import { Badge } from "@/components/ui/badge";
import type { BillStatusEnum, VoteResult } from "../../../shared/types";

interface VoteResultCardProps {
  voteResult?: VoteResult;
  billStatus?: BillStatusEnum;
}

export function VoteResultCard({
  voteResult,
  billStatus,
}: VoteResultCardProps) {
  const isPreparing = billStatus === "preparing";

  if (!voteResult && !isPreparing) {
    return null;
  }

  const getResultStyles = () => {
    if (isPreparing) {
      return {
        bg: "bg-white",
        border: "border-[#8E8E93]",
        textColor: "text-[#8E8E93]",
        label: "議案提出前",
      };
    }

    switch (voteResult?.result) {
      case "passed":
        return {
          bg: "bg-[#ECFCF1]",
          textColor: "text-[#0F8472]",
          label: "可決",
        };
      case "rejected":
        return {
          bg: "bg-[#FFF1F1]",
          textColor: "text-[#C9272A]",
          label: "否決",
        };
      default:
        return {
          bg: "bg-[#E5E5EA]",
          textColor: "text-black",
          label: "審議中",
        };
    }
  };

  const styles = getResultStyles();

  return (
    <>
      <h2 className="text-[22px] font-bold mb-4">議決結果</h2>
      <div className="bg-white rounded-lg border p-6">
        <div className="flex flex-col gap-6">
          {/* 結果バッジ */}
          <div className="flex justify-center">
            <Badge
              className={`${styles.bg} ${styles.textColor} text-xl font-bold px-8 py-3 ${styles.border ? `border ${styles.border}` : ""}`}
            >
              {styles.label}
            </Badge>
          </div>

          {/* 投票数 */}
          {voteResult &&
            (voteResult.votes_for != null ||
              voteResult.votes_against != null) && (
              <div className="flex justify-center gap-8">
                {voteResult.votes_for != null && (
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">賛成</p>
                    <p className="text-2xl font-bold text-[#0F8472]">
                      {voteResult.votes_for}
                    </p>
                  </div>
                )}
                {voteResult.votes_against != null && (
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">反対</p>
                    <p className="text-2xl font-bold text-[#C9272A]">
                      {voteResult.votes_against}
                    </p>
                  </div>
                )}
              </div>
            )}

          {/* 備考 */}
          {voteResult?.note && (
            <p className="text-base font-medium leading-relaxed whitespace-pre-wrap">
              {voteResult.note}
            </p>
          )}
        </div>
      </div>
    </>
  );
}
