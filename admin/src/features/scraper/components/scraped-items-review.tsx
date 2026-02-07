"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type ScrapedItem = {
  id: string;
  title: string;
  bill_number: string | null;
  category: string | null;
  source_url: string | null;
  scraped_at: string;
  status: "pending" | "approved" | "rejected";
};

interface ScrapedItemsReviewProps {
  items: ScrapedItem[];
}

function ScrapedItemCard({ item }: { item: ScrapedItem }) {
  const [status, setStatus] = useState(item.status);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleApprove = async () => {
    setIsProcessing(true);
    try {
      // TODO: 承認APIエンドポイントが実装されたら接続
      setStatus("approved");
      toast.success("承認しました");
    } catch (error) {
      console.error("Approve error:", error);
      toast.error("承認に失敗しました");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    setIsProcessing(true);
    try {
      // TODO: 却下APIエンドポイントが実装されたら接続
      setStatus("rejected");
      toast.success("却下しました");
    } catch (error) {
      console.error("Reject error:", error);
      toast.error("却下に失敗しました");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-base font-medium leading-snug">
            {item.title}
          </CardTitle>
          {status === "approved" && <Badge variant="default">承認済み</Badge>}
          {status === "rejected" && <Badge variant="destructive">却下</Badge>}
          {status === "pending" && <Badge variant="secondary">未処理</Badge>}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm text-gray-600">
          {item.bill_number && <div>議案番号: {item.bill_number}</div>}
          {item.category && <div>種別: {item.category}</div>}
          {item.source_url && (
            <div>
              <a
                href={item.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                原典ページ
              </a>
            </div>
          )}
          <div>
            取得日時: {new Date(item.scraped_at).toLocaleString("ja-JP")}
          </div>
        </div>

        {status === "pending" && (
          <div className="mt-4 flex items-center gap-2">
            <Button size="sm" onClick={handleApprove} disabled={isProcessing}>
              <Check className="h-4 w-4 mr-1" />
              承認
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleReject}
              disabled={isProcessing}
            >
              <X className="h-4 w-4 mr-1" />
              却下
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ScrapedItemsReview({ items }: ScrapedItemsReviewProps) {
  const pendingItems = items.filter((item) => item.status === "pending");
  const processedItems = items.filter((item) => item.status !== "pending");

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold mb-3">
          未処理のアイテム ({pendingItems.length}件)
        </h3>
        {pendingItems.length === 0 ? (
          <p className="text-sm text-gray-500">未処理のアイテムはありません</p>
        ) : (
          <div className="space-y-3">
            {pendingItems.map((item) => (
              <ScrapedItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      {processedItems.length > 0 && (
        <div>
          <h3 className="text-base font-semibold mb-3">
            処理済みのアイテム ({processedItems.length}件)
          </h3>
          <div className="space-y-3">
            {processedItems.map((item) => (
              <ScrapedItemCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
