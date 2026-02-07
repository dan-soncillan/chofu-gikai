import type { BillWithContent } from "@/features/bills/shared/types";
import { formatDateWithDots } from "@/lib/utils/date";
import type { CouncilSession } from "../../shared/types";
import { BillListWithStatusFilter } from "./bill-list-with-status-filter";

type Props = {
  session: CouncilSession;
  bills: BillWithContent[];
};

export function CouncilSessionBillList({ session, bills }: Props) {
  return (
    <div className="flex flex-col gap-6">
      {/* ヘッダー */}
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">{session.name}に提出された議案</h1>
        <p className="text-muted-foreground text-sm">
          {formatDateWithDots(session.start_date)} 〜{" "}
          {formatDateWithDots(session.end_date)}
        </p>
      </div>

      {/* フィルター付き議案リスト */}
      {bills.length === 0 ? (
        <p className="text-center py-12 text-muted-foreground">
          この会期の議案はまだありません
        </p>
      ) : (
        <BillListWithStatusFilter bills={bills} />
      )}

      {/* 調布市議会リンク */}
      <div className="text-right text-sm pt-4">
        {session.name}に提出された全ての議案は{" "}
        <a
          href="https://www.city.chofu.lg.jp/shiseijouhou/gikai/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline inline-flex items-center gap-1"
        >
          調布市議会 公式サイトへ
          <span className="text-xs">↗</span>
        </a>
      </div>
    </div>
  );
}
