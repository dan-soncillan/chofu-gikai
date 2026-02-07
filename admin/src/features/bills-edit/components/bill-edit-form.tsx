"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import type { CouncilSession } from "@/features/council-sessions/types";
import { updateBill } from "../actions/update-bill";
import { useBillForm } from "../hooks/use-bill-form";
import { type Bill, type BillUpdateInput, billUpdateSchema } from "../types";
import { BillFormFields } from "./bill-form-fields";

interface BillEditFormProps {
  bill: Bill;
  councilSessions: CouncilSession[];
}

export function BillEditForm({ bill, councilSessions }: BillEditFormProps) {
  const { isSubmitting, error, handleSubmit, handleCancel } = useBillForm();

  // If bill has no council_session_id, default to the latest session (first in the list)
  const defaultCouncilSessionId =
    bill.council_session_id ??
    (councilSessions.length > 0 ? councilSessions[0].id : null);

  const form = useForm<BillUpdateInput>({
    resolver: zodResolver(billUpdateSchema),
    defaultValues: {
      name: bill.name,
      status: bill.status,
      bill_number:
        ((bill as Record<string, unknown>).bill_number as string | null) ??
        null,
      bill_type:
        ((bill as Record<string, unknown>).bill_type as string | null) ?? null,
      committee:
        ((bill as Record<string, unknown>).committee as string | null) ?? null,
      vote_date:
        ((bill as Record<string, unknown>).vote_date as string | null) ?? null,
      vote_result:
        ((bill as Record<string, unknown>).vote_result as string | null) ??
        null,
      source_url:
        ((bill as Record<string, unknown>).source_url as string | null) ?? null,
      status_note: bill.status_note,
      published_at: bill.published_at
        ? new Date(bill.published_at).toISOString().slice(0, 16)
        : "",
      thumbnail_url: bill.thumbnail_url,
      share_thumbnail_url: bill.share_thumbnail_url,
      is_featured: bill.is_featured,
      council_session_id: defaultCouncilSessionId,
    },
  });

  const onSubmit = (data: BillUpdateInput) => {
    handleSubmit(
      () => updateBill(bill.id, data),
      "更新中にエラーが発生しました"
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>議案基本情報編集</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <BillFormFields
              control={form.control}
              billId={bill.id}
              councilSessions={councilSessions}
            />

            {error && (
              <div className="rounded-md bg-red-50 p-4 text-sm text-red-800">
                {error}
              </div>
            )}

            <div className="flex items-center gap-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "保存中..." : "保存"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                キャンセル
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
