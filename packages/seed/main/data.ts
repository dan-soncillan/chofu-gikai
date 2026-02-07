import type { Database } from "@chofu-gikai/supabase";

type BillInsert = Database["public"]["Tables"]["bills"]["Insert"];
type TagInsert = Database["public"]["Tables"]["tags"]["Insert"];
type BillsTagsInsert = Database["public"]["Tables"]["bills_tags"]["Insert"];
type CouncilSessionInsert =
  Database["public"]["Tables"]["council_sessions"]["Insert"];
type InterviewConfigInsert =
  Database["public"]["Tables"]["interview_configs"]["Insert"];
type InterviewQuestionInsert =
  Database["public"]["Tables"]["interview_questions"]["Insert"];
type InterviewSessionInsert =
  Database["public"]["Tables"]["interview_sessions"]["Insert"];
type InterviewMessageInsert =
  Database["public"]["Tables"]["interview_messages"]["Insert"];
type InterviewReportInsert =
  Database["public"]["Tables"]["interview_report"]["Insert"];

// 議会会期データ
export const councilSessions: CouncilSessionInsert[] = [
  {
    name: "令和7年 第1回 定例会",
    slug: "r7-1-teireikai",
    start_date: "2025-03-01",
    end_date: "2025-03-25",
    session_type: "regular",
  },
  {
    name: "令和6年 第4回 定例会",
    slug: "r6-4-teireikai",
    start_date: "2024-12-01",
    end_date: "2024-12-20",
    session_type: "regular",
  },
];

// タグデータ
export const tags: TagInsert[] = [
  {
    label: "まちづくり・都市計画",
    description: "都市計画、道路整備、再開発に関する議案",
    featured_priority: 1,
  },
  {
    label: "子育て・教育",
    description: "子育て支援、学校教育、保育に関する議案",
    featured_priority: 2,
  },
  {
    label: "福祉・医療",
    description: "高齢者福祉、障害者支援、医療体制に関する議案",
    featured_priority: 3,
  },
];

export const bills: BillInsert[] = [
  {
    name: "調布市都市計画マスタープラン改定について",
    status: "approved",
    status_note: "本会議で可決",
    published_at: "2025-03-15T09:00:00+09:00",
    publish_status: "published",
    is_featured: true,
    bill_number: "第1号議案",
    bill_type: "市長提出",
    committee: "建設委員会",
    submitter: "市長",
    vote_result: "原案可決",
  },
  {
    name: "調布市子ども・子育て支援事業計画の変更について",
    status: "in_committee",
    status_note: "厚生委員会で審議中",
    published_at: "2025-03-10T10:00:00+09:00",
    publish_status: "published",
    is_featured: true,
    bill_number: "第2号議案",
    bill_type: "市長提出",
    committee: "厚生委員会",
    submitter: "市長",
  },
  {
    name: "調布市高齢者保健福祉計画の策定について",
    status: "approved",
    status_note: "全員賛成で可決",
    published_at: "2024-12-15T09:00:00+09:00",
    publish_status: "published",
    is_featured: false,
    bill_number: "第15号議案",
    bill_type: "市長提出",
    committee: "厚生委員会",
    submitter: "市長",
    vote_result: "原案可決",
  },
  {
    name: "令和6年度調布市一般会計補正予算（第4号）",
    status: "approved",
    status_note: "本会議で可決",
    published_at: "2024-12-10T09:00:00+09:00",
    publish_status: "published",
    is_featured: false,
    bill_number: "第16号議案",
    bill_type: "市長提出",
    committee: "総務委員会",
    submitter: "市長",
    vote_result: "原案可決",
  },
  {
    name: "調布市手数料条例の一部を改正する条例",
    status: "approved",
    status_note: "本会議で可決",
    published_at: "2024-12-05T09:00:00+09:00",
    publish_status: "published",
    is_featured: false,
    bill_number: "第17号議案",
    bill_type: "市長提出",
    committee: "総務委員会",
    submitter: "市長",
    vote_result: "原案可決",
  },
  {
    name: "調布駅前広場整備事業の推進を求める陳情",
    status: "rejected",
    status_note: "不採択",
    published_at: "2024-12-03T09:00:00+09:00",
    publish_status: "published",
    is_featured: false,
    bill_number: "陳情第3号",
    bill_type: "陳情",
    committee: "建設委員会",
    submitter: "市民団体",
    vote_result: "不採択",
  },
  {
    name: "調布市学校給食費の無償化を求める請願",
    status: "in_committee",
    status_note: "厚生委員会で継続審査中",
    published_at: "2025-03-05T09:00:00+09:00",
    publish_status: "published",
    is_featured: true,
    bill_number: "請願第1号",
    bill_type: "請願",
    committee: "厚生委員会",
    submitter: "市民",
  },
  {
    name: "調布市公共施設マネジメント計画の改定について",
    status: "submitted",
    status_note: "提出済み",
    published_at: "2025-03-01T09:00:00+09:00",
    publish_status: "published",
    is_featured: false,
    bill_number: "第3号議案",
    bill_type: "市長提出",
    committee: "総務委員会",
    submitter: "市長",
  },
];

// 議案とタグの関連付け
export function createBillsTags(
  insertedBills: { id: string; name: string }[],
  insertedTags: { id: string; label: string }[]
): Omit<BillsTagsInsert, "id" | "created_at">[] {
  const billTagMap: { [billName: string]: string[] } = {
    "調布市都市計画マスタープラン改定について": ["まちづくり・都市計画"],
    "調布市子ども・子育て支援事業計画の変更について": ["子育て・教育"],
    "調布市高齢者保健福祉計画の策定について": ["福祉・医療"],
    "調布駅前広場整備事業の推進を求める陳情": ["まちづくり・都市計画"],
    "調布市学校給食費の無償化を求める請願": ["子育て・教育"],
    "調布市公共施設マネジメント計画の改定について": ["まちづくり・都市計画"],
  };

  const billsTags: Omit<BillsTagsInsert, "id" | "created_at">[] = [];

  for (const bill of insertedBills) {
    const tagLabels = billTagMap[bill.name] || [];
    for (const tagLabel of tagLabels) {
      const tag = insertedTags.find((t) => t.label === tagLabel);
      if (tag) {
        billsTags.push({ bill_id: bill.id, tag_id: tag.id });
      }
    }
  }

  return billsTags;
}

// インタビュー設定を作成（最初の議案用）
export function createInterviewConfig(
  insertedBills: { id: string; name: string }[]
): Omit<InterviewConfigInsert, "id" | "created_at" | "updated_at"> | null {
  const targetBill = insertedBills[0];
  if (!targetBill) return null;
  return {
    bill_id: targetBill.id,
    name: "デフォルト設定",
    status: "public",
    themes: ["賛否", "理由"],
    knowledge_source: "この議案についてあなたの意見を聞かせてください。",
  };
}

// インタビュー質問を作成
export function createInterviewQuestions(
  interviewConfigId: string
): Omit<InterviewQuestionInsert, "id" | "created_at" | "updated_at">[] {
  return [
    {
      interview_config_id: interviewConfigId,
      question: "この議案に賛成ですか？反対ですか？",
      instruction: "ユーザーの立場を明確にしてください。",
      quick_replies: ["賛成", "反対", "どちらでもない"],
      question_order: 1,
    },
    {
      interview_config_id: interviewConfigId,
      question: "その理由を教えてください。",
      instruction: "具体的な理由を引き出してください。",
      quick_replies: null,
      question_order: 2,
    },
  ];
}

// インタビューセッションを作成
export function createInterviewSessions(
  interviewConfigId: string
): Omit<InterviewSessionInsert, "id" | "created_at" | "updated_at">[] {
  const now = new Date();
  const sessions: Omit<InterviewSessionInsert, "id" | "created_at" | "updated_at">[] = [];
  for (let i = 0; i < 20; i++) {
    const baseOffset = i * 86400000 * 3;
    sessions.push(
      { interview_config_id: interviewConfigId, user_id: `00000000-0000-0000-0000-${String(i * 5 + 1).padStart(12, "0")}`, started_at: new Date(now.getTime() - baseOffset - 3600000).toISOString(), completed_at: new Date(now.getTime() - baseOffset - 3000000).toISOString(), is_public_by_user: i < 5 },
      { interview_config_id: interviewConfigId, user_id: `00000000-0000-0000-0000-${String(i * 5 + 2).padStart(12, "0")}`, started_at: new Date(now.getTime() - baseOffset - 7200000).toISOString(), completed_at: new Date(now.getTime() - baseOffset - 6600000).toISOString(), is_public_by_user: i < 5 },
      { interview_config_id: interviewConfigId, user_id: `00000000-0000-0000-0000-${String(i * 5 + 3).padStart(12, "0")}`, started_at: new Date(now.getTime() - baseOffset - 10800000).toISOString(), completed_at: new Date(now.getTime() - baseOffset - 10200000).toISOString(), is_public_by_user: i < 5 },
      { interview_config_id: interviewConfigId, user_id: `00000000-0000-0000-0000-${String(i * 5 + 4).padStart(12, "0")}`, started_at: new Date(now.getTime() - baseOffset - 14400000).toISOString(), completed_at: new Date(now.getTime() - baseOffset - 13800000).toISOString(), is_public_by_user: false },
      { interview_config_id: interviewConfigId, user_id: `00000000-0000-0000-0000-${String(i * 5 + 5).padStart(12, "0")}`, started_at: new Date(now.getTime() - baseOffset - 1800000).toISOString(), completed_at: null, is_public_by_user: false },
    );
  }
  return sessions;
}

// インタビューメッセージを作成
export function createInterviewMessages(
  sessionIds: string[]
): Omit<InterviewMessageInsert, "id" | "created_at">[] {
  const conversations = [
    [
      { role: "assistant" as const, content: "この議案に賛成ですか？反対ですか？" },
      { role: "user" as const, content: "賛成です" },
      { role: "assistant" as const, content: "その理由を教えてください。" },
      { role: "user" as const, content: "調布市のまちづくりにとって重要だと思います。" },
      { role: "assistant" as const, content: "ありがとうございました。ご意見を承りました。" },
    ],
    [
      { role: "assistant" as const, content: "この議案に賛成ですか？反対ですか？" },
      { role: "user" as const, content: "反対です" },
      { role: "assistant" as const, content: "その理由を教えてください。" },
      { role: "user" as const, content: "住民への説明が不十分だと思います。" },
      { role: "assistant" as const, content: "ありがとうございました。ご意見を承りました。" },
    ],
    [
      { role: "assistant" as const, content: "この議案に賛成ですか？反対ですか？" },
      { role: "user" as const, content: "どちらでもないです" },
      { role: "assistant" as const, content: "その理由を教えてください。" },
      { role: "user" as const, content: "もっと詳しい情報が欲しいです。" },
      { role: "assistant" as const, content: "ありがとうございました。ご意見を承りました。" },
    ],
    [
      { role: "assistant" as const, content: "この議案に賛成ですか？反対ですか？" },
      { role: "user" as const, content: "賛成です" },
      { role: "assistant" as const, content: "その理由を教えてください。" },
      { role: "user" as const, content: "良い議案だと思います。" },
      { role: "assistant" as const, content: "ありがとうございました。ご意見を承りました。" },
    ],
    [
      { role: "assistant" as const, content: "この議案に賛成ですか？反対ですか？" },
      { role: "user" as const, content: "うーん、ちょっと考えさせてください" },
    ],
  ];
  const messages: Omit<InterviewMessageInsert, "id" | "created_at">[] = [];
  sessionIds.forEach((sessionId, sessionIndex) => {
    const conversation = conversations[sessionIndex % 5];
    conversation.forEach((msg) => { messages.push({ interview_session_id: sessionId, role: msg.role, content: msg.content }); });
  });
  return messages;
}

// インタビューレポートを作成
export function createInterviewReports(
  sessionIds: string[]
): Omit<InterviewReportInsert, "id" | "created_at" | "updated_at">[] {
  const templates = [
    { stance: "for" as const, summary: "調布市のまちづくりにとって重要な議案として賛成。", role: "general_citizen" as const, role_description: "調布市在住の市民", opinions: [{ title: "賛成理由", content: "調布市のまちづくりにとって重要" }] },
    { stance: "against" as const, summary: "住民への説明不足を理由に反対。", role: "work_related" as const, role_description: "地域の自治会役員", opinions: [{ title: "反対理由", content: "住民への説明が不十分" }] },
    { stance: "neutral" as const, summary: "判断するにはより多くの情報が必要。", role: "subject_expert" as const, role_description: "都市計画に関心のある市民", opinions: [{ title: "態度保留理由", content: "情報不足" }] },
  ];
  const reports: Omit<InterviewReportInsert, "id" | "created_at" | "updated_at">[] = [];
  sessionIds.forEach((sessionId, index) => {
    const p = index % 5;
    if (p < 3) reports.push({ interview_session_id: sessionId, ...templates[p] });
  });
  return reports;
}

export const DEMO_SESSION_ID = "00000000-0000-0000-0000-000000000001";
export const DEMO_REPORT_ID = "00000000-0000-0000-0000-000000000001";
export const DEMO_SESSION_ID_WORK = "00000000-0000-0000-0000-000000000002";
export const DEMO_SESSION_ID_DAILY = "00000000-0000-0000-0000-000000000003";
export const DEMO_SESSION_ID_CITIZEN = "00000000-0000-0000-0000-000000000004";
export const DEMO_REPORT_ID_WORK = "00000000-0000-0000-0000-000000000002";
export const DEMO_REPORT_ID_DAILY = "00000000-0000-0000-0000-000000000003";
export const DEMO_REPORT_ID_CITIZEN = "00000000-0000-0000-0000-000000000004";

export function createDemoSession(interviewConfigId: string): InterviewSessionInsert {
  const now = new Date();
  return { id: DEMO_SESSION_ID, interview_config_id: interviewConfigId, user_id: "00000000-0000-0000-0000-000000000000", started_at: new Date(now.getTime() - 3600000).toISOString(), completed_at: new Date(now.getTime() - 3000000).toISOString(), is_public_by_user: true };
}

export function createDemoMessages(): Omit<InterviewMessageInsert, "id" | "created_at">[] {
  return [
    { interview_session_id: DEMO_SESSION_ID, role: "assistant", content: "こんにちは！本日はインタビューにご協力いただきありがとうございます。\n\n調布市都市計画マスタープランの改定について、市民の皆さんのご意見をお聞きしています。この議案についてどう思われますか？" },
    { interview_session_id: DEMO_SESSION_ID, role: "user", content: "調布駅周辺の再開発と住環境の保全のバランスが大事だと思います。" },
    { interview_session_id: DEMO_SESSION_ID, role: "assistant", content: "なるほど、再開発と住環境の保全のバランスを重視されているのですね。具体的にはどのような点が気になりますか？" },
    { interview_session_id: DEMO_SESSION_ID, role: "user", content: "高層マンションが増えると日照権や景観が心配です。でも駅前は便利になってほしいとも思います。" },
    { interview_session_id: DEMO_SESSION_ID, role: "assistant", content: "ありがとうございました。ご意見を承りました。" },
  ];
}

export function createDemoReport(): InterviewReportInsert {
  return { id: DEMO_REPORT_ID, interview_session_id: DEMO_SESSION_ID, stance: "neutral", summary: "再開発と住環境保全のバランスを重視", role: "general_citizen", role_description: "調布市在住の市民\n調布駅周辺に居住\n再開発の影響を受ける立場", opinions: [{ title: "再開発と住環境のバランス", content: "高層マンション建設による日照権や景観への影響を懸念しつつ、駅前の利便性向上も期待している。" }] };
}

export function createAdditionalDemoSessions(interviewConfigId: string): InterviewSessionInsert[] {
  const now = new Date();
  return [
    { id: DEMO_SESSION_ID_WORK, interview_config_id: interviewConfigId, user_id: "00000000-0000-0000-0000-000000000010", started_at: new Date(now.getTime() - 7200000).toISOString(), completed_at: new Date(now.getTime() - 6600000).toISOString(), is_public_by_user: true },
    { id: DEMO_SESSION_ID_DAILY, interview_config_id: interviewConfigId, user_id: "00000000-0000-0000-0000-000000000011", started_at: new Date(now.getTime() - 10800000).toISOString(), completed_at: new Date(now.getTime() - 10200000).toISOString(), is_public_by_user: true },
    { id: DEMO_SESSION_ID_CITIZEN, interview_config_id: interviewConfigId, user_id: "00000000-0000-0000-0000-000000000012", started_at: new Date(now.getTime() - 14400000).toISOString(), completed_at: new Date(now.getTime() - 10200000).toISOString(), is_public_by_user: true },
  ];
}

export function createAdditionalDemoMessages(): Omit<InterviewMessageInsert, "id" | "created_at">[] {
  return [
    { interview_session_id: DEMO_SESSION_ID_WORK, role: "assistant", content: "こんにちは！本日はインタビューにご協力いただきありがとうございます。" },
    { interview_session_id: DEMO_SESSION_ID_WORK, role: "user", content: "駅前の商店街で店を経営しています。再開発で人の流れが変わると不安です。" },
    { interview_session_id: DEMO_SESSION_ID_WORK, role: "assistant", content: "商店街で経営されている立場からのご意見ですね。具体的にどのような影響がありますか？" },
    { interview_session_id: DEMO_SESSION_ID_WORK, role: "user", content: "工事期間中の客足の減少と、完成後の大型商業施設との競合が心配です。" },
    { interview_session_id: DEMO_SESSION_ID_WORK, role: "assistant", content: "ありがとうございました。ご意見を承りました。" },
    { interview_session_id: DEMO_SESSION_ID_DAILY, role: "assistant", content: "こんにちは！本日はインタビューにご協力いただきありがとうございます。" },
    { interview_session_id: DEMO_SESSION_ID_DAILY, role: "user", content: "子育て世帯です。公園や子育て施設が充実すると嬉しいです。" },
    { interview_session_id: DEMO_SESSION_ID_DAILY, role: "assistant", content: "子育て環境の整備を期待されているのですね。" },
    { interview_session_id: DEMO_SESSION_ID_DAILY, role: "user", content: "はい、駅の近くに子ども向けの遊び場があると助かります。" },
    { interview_session_id: DEMO_SESSION_ID_DAILY, role: "assistant", content: "ありがとうございました。ご意見を承りました。" },
    { interview_session_id: DEMO_SESSION_ID_CITIZEN, role: "assistant", content: "こんにちは！本日はインタビューにご協力いただきありがとうございます。" },
    { interview_session_id: DEMO_SESSION_ID_CITIZEN, role: "user", content: "防災の観点から、建物の耐震化や避難路の確保が重要だと思います。" },
    { interview_session_id: DEMO_SESSION_ID_CITIZEN, role: "assistant", content: "防災の観点からのご指摘ですね。具体的にはどのような対策が必要だと思いますか？" },
    { interview_session_id: DEMO_SESSION_ID_CITIZEN, role: "user", content: "古い建物の建て替えと、広い避難場所の確保を計画に入れてほしいです。" },
    { interview_session_id: DEMO_SESSION_ID_CITIZEN, role: "assistant", content: "ありがとうございました。ご意見を承りました。" },
  ];
}

export function createAdditionalDemoReports(): InterviewReportInsert[] {
  return [
    { id: DEMO_REPORT_ID_WORK, interview_session_id: DEMO_SESSION_ID_WORK, stance: "against", summary: "商店街経営者として再開発の影響を懸念", role: "work_related", role_description: "調布駅前商店街の店舗経営者\n経営歴15年\n再開発の直接的影響を受ける立場", opinions: [{ title: "工事期間中の客足減少と競合への懸念", content: "工事期間中の客足の減少と、完成後の大型商業施設との競合が心配。" }] },
    { id: DEMO_REPORT_ID_DAILY, interview_session_id: DEMO_SESSION_ID_DAILY, stance: "for", summary: "子育て環境の充実を期待して賛成", role: "daily_life_affected", role_description: "子育て世帯\n調布市在住5年\n駅周辺を日常的に利用", opinions: [{ title: "子育て施設の充実を期待", content: "公園や子ども向けの遊び場が駅近くにできると子育て世帯にとって助かる。" }] },
    { id: DEMO_REPORT_ID_CITIZEN, interview_session_id: DEMO_SESSION_ID_CITIZEN, stance: "for", summary: "防災の観点から再開発を支持", role: "general_citizen", role_description: "調布市在住の会社員\n防災に関心あり\n地域防災会議のメンバー", opinions: [{ title: "防災対策の強化", content: "古い建物の建て替えと広い避難場所の確保を計画に含めるべき。" }] },
  ];
}
