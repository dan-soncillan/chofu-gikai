"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ScrapeTriggerButton() {
  const [isRunning, setIsRunning] = useState(false);

  const handleTrigger = async () => {
    setIsRunning(true);
    try {
      // TODO: スクレイパーAPIエンドポイントが実装されたら接続
      toast.info("スクレイピング機能は準備中です");
    } catch (error) {
      console.error("Scrape trigger error:", error);
      toast.error("スクレイピングの開始に失敗しました");
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <Button onClick={handleTrigger} disabled={isRunning}>
      <Play className="h-4 w-4 mr-2" />
      {isRunning ? "実行中..." : "手動スクレイプ実行"}
    </Button>
  );
}
