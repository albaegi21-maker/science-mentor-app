import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent telemetry as mandated
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Mock Database of Mentors representing actual DB records
const mentors = [
  {
    id: "mentor_01",
    name: "강민준 박사 (Dr. Kang)",
    title: "KIST 양자정보연구단 책임연구원",
    specialty: "양자 컴퓨팅, 양자 암호화, 양자 시뮬레이션",
    education: "KAIST 물리학 박사",
    bio: "국내 최초 양자 시뮬레이터 국산화 개발 참여. 미래의 양자 컴퓨터 시대를 이끌 인재 양성에 관심이 많습니다.",
    courses: ["A", "B"],
    profileImg: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    tags: ["양자물리", "컴퓨터공학", "암호학", "KIST"]
  },
  {
    id: "mentor_02",
    name: "박서연 교수 (Dr. Park)",
    title: "서울대학교 생명과학부 교수",
    specialty: "유전자 편집 (CRISPR-Cas9), 합성생물학, 종양유전학",
    education: "UC Berkeley 생명과학 박사",
    bio: "크리스퍼 유전자 가위를 활용한 암 치료법 연구 권위자. 학생들의 창의적이고 윤리적인 생명과학 탐구를 지도합니다.",
    courses: ["A", "B", "C"],
    profileImg: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    tags: ["생명과학", "유전공학", "CRISPR", "서울대"]
  },
  {
    id: "mentor_03",
    name: "이진우 소장 (Dr. Lee)",
    title: "삼성전자 미래기술육성센터 기술고문",
    specialty: "나노소재 반도체, 초전도 물질, 차세대 에너지 저장장치",
    education: "MIT 재료공학 박사",
    bio: "차세대 반도체 및 신소재 분야의 특허 다수 보유. 실용적이고 시장을 바꿀 수 있는 나노 기술 연구를 지도합니다.",
    courses: ["A", "B"],
    profileImg: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    tags: ["나노기술", "반도체", "신소재", "MIT"]
  },
  {
    id: "mentor_04",
    name: "최예지 선임연구원 (Dr. Choi)",
    title: "우주항공청(KASA) 심우주탐사본부 선임연구원",
    specialty: "우주항공, 천체물리학, 위성 데이터 분석",
    education: "서울대학교 우주항공학 박사",
    bio: "대한민국 달 탐사 프로젝트 '다누리' 데이터 분석 및 차세대 탐사선 설계 참여. 미래의 우주 과학자를 기다립니다.",
    courses: ["B", "C", "D"],
    profileImg: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    tags: ["우주항공", "천체물리", "위성데이터", "KASA"]
  },
  {
    id: "mentor_05",
    name: "김성현 박사 (Dr. Kim)",
    title: "카카오엔터프라이즈 AI Lab 소장",
    specialty: "인공지능, LLM (거대언어모델), 인간-컴퓨터 상호작용 (HCI)",
    education: "Stanford University 컴퓨터과학 박사",
    bio: "대형 AI 모델 튜닝 및 서비스 아키텍처 설계 전문가. AI 기술이 인간의 삶을 어떻게 바꿀 수 있을지 탐구합니다.",
    courses: ["A", "C", "D"],
    profileImg: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    tags: ["인공지능", "LLM", "HCI", "스탠포드"]
  }
];

// Course Voucher Specifications
const courseVouchers: Record<string, { name: string; budget: number; desc: string; limits: Record<string, number> }> = {
  A: {
    name: "A코스 (초고도 공동연구 & 특허 출원 연계)",
    budget: 10000000,
    desc: "4차 산업 선도 분야 전공 전문가와의 1:1 심화 공동 연구, 맞춤형 멘토링 20회, 특허 법인 연계를 통한 특허 출원 및 우선심사 신청 비용 일체 지원.",
    limits: { research: 5000000, mentoring: 3000000, patent: 2000000 }
  },
  B: {
    name: "B코스 (심화 공동연구 및 연구노트 집중 지원)",
    budget: 5000000,
    desc: "학기 단위 전공 멘토 매칭 및 매칭 분야 학술 연구 수행 지원. 블록체인 기반 연구노트 등록 지원, 매칭 멘토 피드백 12회, 중간 연구 성과 공유회 참여.",
    limits: { research: 2500000, mentoring: 1800000, journal: 700000 }
  },
  C: {
    name: "C코스 (기초 탐구연구 및 전문가 멘토링 10회)",
    budget: 3000000,
    desc: "자유 주도로 과학 탐구를 시작하는 학생들을 위한 탐구 지원 코스. 과학 기자재 구매 비용 지원 및 분야별 마일스톤 전문가 멘토링 10회 지원.",
    limits: { research: 1500000, mentoring: 1500000 }
  },
  D: {
    name: "D코스 (과학특강 및 기본 진로 상담 바우처)",
    budget: 1000000,
    desc: "과학 기술 탐색기 초중생 대상. 첨단 과학 특강 수강 기회 5회, 매칭 과학자 1:1 기본 진로 설계 상담 2회, 관련 도서 및 교구재 지원.",
    limits: { lecture: 400000, mentoring: 400000, material: 200000 }
  }
};

// 1. Get Mentors
app.get("/api/mentors", (req, res) => {
  res.json(mentors);
});

// 2. Get Voucher Info
app.get("/api/vouchers", (req, res) => {
  res.json(courseVouchers);
});

// 3. AI Match Engine (Gemini 3.5-flash for Matchmaking Logic)
app.post("/api/match", async (req, res) => {
  try {
    const { grade, interests, traits, theme } = req.body;

    if (!grade || !interests) {
      return res.status(400).json({ error: "학년과 관심 분야를 입력해 주세요." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API Key가 설정되지 않았습니다. .env 및 Secrets 설정을 확인해 주세요." });
    }

    const systemInstruction = 
      "당신은 대한민국 최고 권위의 과학 인재 매칭 엔진 '사이언스 멘토 AI'입니다.\n" +
      "학생의 '마이데이터'(학년, 관심 과학 분야, 성향/태도, 연구 희망 주제)와 등록된 전문 '멘토 풀'을 대조하여 가장 적합한 멘토를 정밀 매칭해 주세요.\n\n" +
      "반드시 지정된 JSON 스키마 형식으로만 응답하며, 백틱(```json)이나 다른 설명 텍스트 없이 순수한 JSON 객체만 반환해 주십시오.";

    const prompt = `
[학생 데이터 (Mentees MyData)]
- 학년: ${grade}
- 관심 과학 분야: ${interests}
- 성향 및 학습 태도: ${traits || "기본 열정적이고 주도적인 과학 탐구적 태도"}
- 희망 연구 주제: ${theme || "정해지지 않음 (추천 희망)"}

[사용 가능한 멘토 후보군 (Mentors Pool)]
${JSON.stringify(mentors, null, 2)}

[매칭 지침]
1. 학생의 학년, 관심사, 성향 및 구체적 연구 주제를 바탕으로 각 멘토와의 학문적 시너지, 학습 주기 적합성, 실현 가능성을 계산하십시오.
2. 각 멘토와의 매칭 점수를 0점에서 100점 사이로 부여하십시오.
3. 가장 매칭 점수가 높은 1순위(Primary) 멘토와 2순위(Secondary) 멘토를 선별하십시오.
4. 매칭 추천 코스(A~D 중 하나)를 선택하고 그 근거를 기재해 주세요.
5. 1순위와 2순위 멘토에 대해:
   - matchingScore (숫자, 0~100)
   - matchingReason (상세 설명, 학업 및 성향적 시너지)
   - proposedPipeline (멘토와 함께할 구체적인 3단계 연구 파이프라인 제안)
   - voucherCourse (A~D 코스 추천)

[응답 JSON 스키마]
{
  "recommendedCourse": "A" | "B" | "C" | "D",
  "courseReason": "추천 코스 선정 이유 설명",
  "primaryMatch": {
    "mentorId": "mentor_id_string",
    "mentorName": "멘토 이름",
    "matchingScore": 95,
    "matchingReason": "이유 설명",
    "proposedPipeline": [
      "1단계: 기초 논문 분석 및 주제 구체화",
      "2단계: 실험 및 데이터 모델링 피드백",
      "3단계: 특허 출원서 초안 작성 및 결과 검토"
    ]
  },
  "secondaryMatch": {
    "mentorId": "mentor_id_string",
    "mentorName": "멘토 이름",
    "matchingScore": 82,
    "matchingReason": "이유 설명",
    "proposedPipeline": [
      "1단계: 선행 기술 분석",
      "2단계: 연구노트 설계 및 멘토링 피드백",
      "3단계: 성과 발표회 요약본 완성"
    ]
  },
  "overallAnalysis": "학생의 성향과 목표를 바탕으로 한 종합 멘토링 학습 조언"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedCourse: { type: Type.STRING, description: "Recommended Voucher Course code (A, B, C, or D)" },
            courseReason: { type: Type.STRING, description: "Reason for recommending this course" },
            primaryMatch: {
              type: Type.OBJECT,
              properties: {
                mentorId: { type: Type.STRING },
                mentorName: { type: Type.STRING },
                matchingScore: { type: Type.INTEGER },
                matchingReason: { type: Type.STRING },
                proposedPipeline: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["mentorId", "mentorName", "matchingScore", "matchingReason", "proposedPipeline"]
            },
            secondaryMatch: {
              type: Type.OBJECT,
              properties: {
                mentorId: { type: Type.STRING },
                mentorName: { type: Type.STRING },
                matchingScore: { type: Type.INTEGER },
                matchingReason: { type: Type.STRING },
                proposedPipeline: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ["mentorId", "mentorName", "matchingScore", "matchingReason", "proposedPipeline"]
            },
            overallAnalysis: { type: Type.STRING }
          },
          required: ["recommendedCourse", "courseReason", "primaryMatch", "secondaryMatch", "overallAnalysis"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Gemini가 유효한 응답을 생성하지 않았습니다.");
    }

    const matchedData = JSON.parse(resultText);
    res.json(matchedData);
  } catch (error: any) {
    console.error("AI Match Error:", error);
    res.status(500).json({ error: error.message || "AI 매칭 중 오류가 발생했습니다." });
  }
});

// 4. Student MyData Analyzer (Gemini 3.5-flash for Scientific Keyword Extraction)
app.post("/api/analyze-mydata", async (req, res) => {
  try {
    const { inputText } = req.body;

    if (!inputText || inputText.trim().length < 10) {
      return res.status(400).json({ error: "분석할 생활기록부 요약 글이나 관심사 텍스트를 최소 10자 이상 입력해 주세요." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Gemini API Key가 설정되지 않았습니다. .env 및 Secrets 설정을 확인해 주세요." });
    }

    const systemInstruction = 
      "당신은 에듀테크 교육 분석 전문가이자 이과 계열 영재 발굴 코치입니다.\n" +
      "학생의 텍스트(예: 생활기록부 세특, 독서 기록, 관심 분야 설명 등)를 분석하여 학생의 잠재된 과학적 관심사를 대변하는 5가지 핵심 과학 키워드를 추출하십시오.\n" +
      "반드시 정해진 JSON 스키마를 준수하여 순수한 JSON 형태로만 응답해 주십시오.";

    const prompt = `
[학생 입력 텍스트 (Student Raw Text)]
${inputText}

[분석 및 추출 지침]
1. 입력한 텍스트에서 학생이 관심 있어 하거나 잠재력을 보이는 핵심 과학 기술 키워드를 5개 엄선하여 도출하십시오.
2. 각 키워드는 단순한 단어가 아닌, 4차 산업 또는 현대 과학기술의 명확한 분야명이어야 합니다. (예: 초전도체, 컴퓨터 비전, 유전자 가위, 바이오센서, 대형언어모델 등)
3. 각 키워드별로:
   - keyword: 키워드 명칭
   - explanation: 이 텍스트에서 이 키워드를 추출한 근거와 학생의 잠재 분석 결과 (2~3문장)
   - relevanceScore: 해당 키워드가 학생에게 적합한 정도 (0~100 점수)
   - recommendedResearch: 학생이 도전해 볼 만한 추천 탐구 연구 주제명 (참신하고 구체적이어야 함)
   - voucherCourse: 어울리는 바우처 코스 (A~D 중 하나)
4. 최종 요약으로 학생의 과학적 핵심 성향 및 성장을 위한 원포인트 조언을 'summaryAdvice' 필드에 작성해 주세요.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            keywords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  relevanceScore: { type: Type.INTEGER },
                  recommendedResearch: { type: Type.STRING },
                  voucherCourse: { type: Type.STRING }
                },
                required: ["keyword", "explanation", "relevanceScore", "recommendedResearch", "voucherCourse"]
              }
            },
            summaryAdvice: { type: Type.STRING }
          },
          required: ["keywords", "summaryAdvice"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Gemini가 유효한 분석 응답을 생성하지 않았습니다.");
    }

    const analyzedData = JSON.parse(resultText);
    res.json(analyzedData);
  } catch (error: any) {
    console.error("MyData Analyze Error:", error);
    res.status(500).json({ error: error.message || "마이데이터 분석 중 오류가 발생했습니다." });
  }
});

// 5. Voucher Transactions Simulation (Automated business logic settlement)
app.post("/api/vouchers/calculate", (req, res) => {
  const { course, spentList } = req.body; // spentList: { category: string, amount: number, description: string }[]
  
  if (!course || !courseVouchers[course]) {
    return res.status(400).json({ error: "올바른 바우처 코스(A, B, C, D)를 선택해 주세요." });
  }

  const spec = courseVouchers[course];
  const totalBudget = spec.budget;
  const limits = spec.limits;

  let totalSpent = 0;
  const categoryBreakdown: Record<string, { spent: number; limit: number; exceeds: boolean; approved: number }> = {};

  // Initialize breakdown based on course limits
  Object.keys(limits).forEach(cat => {
    categoryBreakdown[cat] = {
      spent: 0,
      limit: limits[cat],
      exceeds: false,
      approved: 0
    };
  });

  // Calculate list
  const processedTransactions = (spentList || []).map((t: { category: string; amount: number; description: string }, index: number) => {
    const amount = Number(t.amount) || 0;
    const cat = t.category;
    
    let isApproved = false;
    let approvedAmount = 0;
    let rejectReason = "";

    if (!categoryBreakdown[cat]) {
      // Unrecognized category
      rejectReason = `해당 코스(${course})의 승인 가능한 연구비 예산 카테고리가 아닙니다.`;
    } else {
      const currentCat = categoryBreakdown[cat];
      const spaceLeft = currentCat.limit - currentCat.spent;

      if (amount <= 0) {
        rejectReason = "청구 금액은 0보다 커야 합니다.";
      } else if (spaceLeft <= 0) {
        rejectReason = `카테고리 예산 한도(${currentCat.limit.toLocaleString()}원)를 이미 초과하여 전액 반려되었습니다.`;
      } else if (amount > spaceLeft) {
        approvedAmount = spaceLeft;
        currentCat.spent += spaceLeft;
        currentCat.exceeds = true;
        isApproved = true;
        rejectReason = `청구액(${amount.toLocaleString()}원)이 잔여 한도(${spaceLeft.toLocaleString()}원)를 초과하여, 부분 승인(${spaceLeft.toLocaleString()}원)되었습니다.`;
      } else {
        approvedAmount = amount;
        currentCat.spent += amount;
        isApproved = true;
      }
    }

    if (isApproved) {
      totalSpent += approvedAmount;
    }

    return {
      id: `tx_${index + 1}`,
      description: t.description || "연구 소모품 구매 및 멘토링 정산",
      category: cat,
      requestedAmount: amount,
      approvedAmount: approvedAmount,
      isApproved: isApproved,
      rejectReason: rejectReason,
      timestamp: new Date().toISOString()
    };
  });

  // Calculate final totals
  const remainingBudget = totalBudget - totalSpent;

  // Formatting final breakdown for display
  const breakdown = Object.keys(limits).map(cat => ({
    category: cat,
    limit: limits[cat],
    spent: categoryBreakdown[cat].spent,
    exceeds: categoryBreakdown[cat].exceeds,
    remaining: limits[cat] - categoryBreakdown[cat].spent
  }));

  res.json({
    course: course,
    courseName: spec.name,
    totalBudget: totalBudget,
    totalSpent: totalSpent,
    remainingBudget: remainingBudget,
    breakdown: breakdown,
    transactions: processedTransactions,
    settlementStatus: remainingBudget < 0 ? "예산 부족" : "정상 정산완료"
  });
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
