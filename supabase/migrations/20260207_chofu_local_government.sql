-- Migration: 調布市議会対応スキーマ変更
-- 国会（衆議院/参議院）固有の構造を削除し、地方議会向けに再構成する

BEGIN;

-- ============================================================
-- 1. mirai_stances テーブル削除
-- ============================================================
-- トリガー・インデックスはテーブルDROPで自動削除される
DROP TABLE IF EXISTS mirai_stances;

-- stance_type_enum は mirai_stances でのみ使用されていたため削除
DROP TYPE IF EXISTS stance_type_enum;

-- ============================================================
-- 2. bills テーブルから国会固有カラムを削除
-- ============================================================

-- originating_house カラムとそのインデックスを削除
DROP INDEX IF EXISTS idx_bills_originating_house;
ALTER TABLE bills DROP COLUMN IF EXISTS originating_house;

-- house_enum を削除（originating_house カラム削除後）
DROP TYPE IF EXISTS house_enum;

-- shugiin_url カラムを削除
ALTER TABLE bills DROP COLUMN IF EXISTS shugiin_url;

-- ============================================================
-- 3. bill_status_enum を地方議会フローに変更
-- ============================================================
-- PostgreSQL では ALTER TYPE ... DROP VALUE ができないため、
-- 新しいENUM型を作成して置き換える

CREATE TYPE bill_status_enum_new AS ENUM (
    'preparing',        -- 準備中
    'submitted',        -- 提出済み
    'in_committee',     -- 委員会審議中
    'in_plenary',       -- 本会議審議中
    'approved',         -- 可決
    'rejected',         -- 否決
    'withdrawn'         -- 撤回
);

-- 既存データを新しいENUM型にマッピング
-- preparing → preparing, introduced → submitted, enacted → approved,
-- rejected → rejected, その他 → submitted
ALTER TABLE bills
    ALTER COLUMN status TYPE bill_status_enum_new
    USING CASE status::text
        WHEN 'preparing' THEN 'preparing'::bill_status_enum_new
        WHEN 'introduced' THEN 'submitted'::bill_status_enum_new
        WHEN 'in_originating_house' THEN 'in_committee'::bill_status_enum_new
        WHEN 'in_receiving_house' THEN 'in_plenary'::bill_status_enum_new
        WHEN 'enacted' THEN 'approved'::bill_status_enum_new
        WHEN 'rejected' THEN 'rejected'::bill_status_enum_new
        ELSE 'submitted'::bill_status_enum_new
    END;

-- 古いENUM型を削除して新しい型をリネーム
DROP TYPE bill_status_enum;
ALTER TYPE bill_status_enum_new RENAME TO bill_status_enum;

-- ============================================================
-- 4. bills テーブルに調布市議会用カラムを追加
-- ============================================================
ALTER TABLE bills ADD COLUMN bill_number TEXT;
ALTER TABLE bills ADD COLUMN bill_type TEXT;
ALTER TABLE bills ADD COLUMN committee TEXT;
ALTER TABLE bills ADD COLUMN vote_date TIMESTAMPTZ;
ALTER TABLE bills ADD COLUMN vote_result TEXT;
ALTER TABLE bills ADD COLUMN source_url TEXT;
ALTER TABLE bills ADD COLUMN meeting_minutes_url TEXT;
ALTER TABLE bills ADD COLUMN submitter TEXT;

-- 新規カラムのインデックス
CREATE INDEX idx_bills_bill_number ON bills(bill_number);
CREATE INDEX idx_bills_bill_type ON bills(bill_type);
CREATE INDEX idx_bills_committee ON bills(committee);
CREATE INDEX idx_bills_vote_date ON bills(vote_date);

-- コメント追加
COMMENT ON COLUMN bills.bill_number IS '議案番号';
COMMENT ON COLUMN bills.bill_type IS '議案種別（議案、請願、陳情など）';
COMMENT ON COLUMN bills.committee IS '付託委員会';
COMMENT ON COLUMN bills.vote_date IS '採決日';
COMMENT ON COLUMN bills.vote_result IS '議決結果';
COMMENT ON COLUMN bills.source_url IS '議案の元ソースURL';
COMMENT ON COLUMN bills.meeting_minutes_url IS '会議録URL';
COMMENT ON COLUMN bills.submitter IS '提出者';

-- ============================================================
-- 5. diet_sessions → council_sessions リネーム
-- ============================================================

-- set_active_diet_session 関数を先に削除（diet_sessions を参照しているため）
DROP FUNCTION IF EXISTS set_active_diet_session(uuid);

-- bills の FK 制約とインデックスを一旦削除
ALTER TABLE bills DROP CONSTRAINT IF EXISTS bills_diet_session_id_fkey;
DROP INDEX IF EXISTS idx_bills_diet_session_id;

-- テーブル名を変更
ALTER TABLE diet_sessions RENAME TO council_sessions;

-- diet_sessions 側のインデックスもリネーム
ALTER INDEX IF EXISTS idx_diet_sessions_date_range RENAME TO idx_council_sessions_date_range;
ALTER INDEX IF EXISTS idx_diet_sessions_slug RENAME TO idx_council_sessions_slug;

-- session_type カラムを追加
ALTER TABLE council_sessions ADD COLUMN session_type TEXT NOT NULL DEFAULT 'regular';
COMMENT ON COLUMN council_sessions.session_type IS '会期種別（regular: 定例会, extraordinary: 臨時会）';

-- diet_sessions 側の shugiin_url カラムを削除
ALTER TABLE council_sessions DROP COLUMN IF EXISTS shugiin_url;

-- bills の FK カラムをリネーム
ALTER TABLE bills RENAME COLUMN diet_session_id TO council_session_id;

-- FK 制約を再作成
ALTER TABLE bills
    ADD CONSTRAINT bills_council_session_id_fkey
    FOREIGN KEY (council_session_id)
    REFERENCES council_sessions(id)
    ON DELETE SET NULL;

-- インデックスを再作成
CREATE INDEX idx_bills_council_session_id ON bills(council_session_id);

-- コメント更新
COMMENT ON COLUMN bills.council_session_id IS '紐付けられた議会会期ID';
COMMENT ON TABLE council_sessions IS '調布市議会の会期情報を管理するテーブル';

-- set_active_council_session 関数を再作成
CREATE OR REPLACE FUNCTION set_active_council_session(target_session_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE council_sessions
  SET is_active = (id = target_session_id)
  WHERE id IS NOT NULL;
END;
$$;

-- ============================================================
-- 6. scrape_logs テーブル作成
-- ============================================================
CREATE TABLE scrape_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source TEXT NOT NULL,
    status TEXT NOT NULL,
    records_found INTEGER DEFAULT 0,
    records_created INTEGER DEFAULT 0,
    records_updated INTEGER DEFAULT 0,
    error_message TEXT,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_scrape_logs_source ON scrape_logs(source);
CREATE INDEX idx_scrape_logs_status ON scrape_logs(status);
CREATE INDEX idx_scrape_logs_started_at ON scrape_logs(started_at DESC);

ALTER TABLE scrape_logs ENABLE ROW LEVEL SECURITY;

-- authenticated ユーザーに読み取り許可
CREATE POLICY "Allow authenticated read access on scrape_logs"
    ON scrape_logs FOR SELECT
    TO authenticated
    USING (true);

COMMENT ON TABLE scrape_logs IS 'スクレイピング実行ログを管理するテーブル';
COMMENT ON COLUMN scrape_logs.source IS 'スクレイピングソース識別子';
COMMENT ON COLUMN scrape_logs.status IS '実行ステータス（running, success, error）';

-- ============================================================
-- 7. scraped_items テーブル作成
-- ============================================================
CREATE TABLE scraped_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_url TEXT NOT NULL,
    item_type TEXT NOT NULL,
    raw_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    processed BOOLEAN NOT NULL DEFAULT false,
    bill_id UUID REFERENCES bills(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_scraped_items_source_url ON scraped_items(source_url);
CREATE INDEX idx_scraped_items_item_type ON scraped_items(item_type);
CREATE INDEX idx_scraped_items_processed ON scraped_items(processed);
CREATE INDEX idx_scraped_items_bill_id ON scraped_items(bill_id);

-- updated_at トリガー
CREATE TRIGGER update_scraped_items_updated_at
    BEFORE UPDATE ON scraped_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE scraped_items ENABLE ROW LEVEL SECURITY;

-- authenticated ユーザーに読み取り許可
CREATE POLICY "Allow authenticated read access on scraped_items"
    ON scraped_items FOR SELECT
    TO authenticated
    USING (true);

COMMENT ON TABLE scraped_items IS 'スクレイピングで取得した生データを管理するテーブル';
COMMENT ON COLUMN scraped_items.raw_data IS 'スクレイピングで取得した生データ（JSON）';
COMMENT ON COLUMN scraped_items.processed IS 'bills テーブルへの反映済みフラグ';

-- ============================================================
-- 8. council_vote_results テーブル作成
-- ============================================================
CREATE TABLE council_vote_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bill_id UUID NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
    votes_for INTEGER NOT NULL DEFAULT 0,
    votes_against INTEGER NOT NULL DEFAULT 0,
    votes_abstain INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_council_vote_results_bill_id ON council_vote_results(bill_id);

ALTER TABLE council_vote_results ENABLE ROW LEVEL SECURITY;

-- authenticated ユーザーに読み取り許可
CREATE POLICY "Allow authenticated read access on council_vote_results"
    ON council_vote_results FOR SELECT
    TO authenticated
    USING (true);

COMMENT ON TABLE council_vote_results IS '議案の投票結果（賛成・反対・棄権票数）を管理するテーブル';
COMMENT ON COLUMN council_vote_results.votes_for IS '賛成票数';
COMMENT ON COLUMN council_vote_results.votes_against IS '反対票数';
COMMENT ON COLUMN council_vote_results.votes_abstain IS '棄権票数';

-- ============================================================
-- 9. テーブルコメント更新
-- ============================================================
COMMENT ON TABLE bills IS '調布市議会の議案情報を管理するテーブル';

COMMIT;
