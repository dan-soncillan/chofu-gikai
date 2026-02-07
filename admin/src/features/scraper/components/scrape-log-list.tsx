"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export type ScrapeLog = {
  id: string;
  status: "success" | "error" | "running";
  started_at: string;
  finished_at: string | null;
  items_found: number;
  items_new: number;
  error_message: string | null;
};

interface ScrapeLogListProps {
  logs: ScrapeLog[];
}

function StatusBadge({ status }: { status: ScrapeLog["status"] }) {
  switch (status) {
    case "success":
      return <Badge variant="default">成功</Badge>;
    case "error":
      return <Badge variant="destructive">エラー</Badge>;
    case "running":
      return <Badge variant="secondary">実行中</Badge>;
  }
}

export function ScrapeLogList({ logs }: ScrapeLogListProps) {
  if (logs.length === 0) {
    return <p className="text-sm text-gray-500">スクレイプログがありません</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ステータス</TableHead>
          <TableHead>開始日時</TableHead>
          <TableHead>終了日時</TableHead>
          <TableHead className="text-right">検出件数</TableHead>
          <TableHead className="text-right">新規件数</TableHead>
          <TableHead>エラー</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.map((log) => (
          <TableRow key={log.id}>
            <TableCell>
              <StatusBadge status={log.status} />
            </TableCell>
            <TableCell>
              {new Date(log.started_at).toLocaleString("ja-JP")}
            </TableCell>
            <TableCell>
              {log.finished_at
                ? new Date(log.finished_at).toLocaleString("ja-JP")
                : "-"}
            </TableCell>
            <TableCell className="text-right">{log.items_found}</TableCell>
            <TableCell className="text-right">{log.items_new}</TableCell>
            <TableCell className="max-w-xs truncate text-sm text-red-600">
              {log.error_message || "-"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
