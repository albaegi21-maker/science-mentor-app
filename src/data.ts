export interface DbTableColumn {
  name: string;
  type: string;
  constraints: string;
  desc: string;
}

export interface DbTable {
  name: string;
  description: string;
  columns: DbTableColumn[];
}

export const technicalStack = {
  title: "구글 에코시스템 기반 융합 아키텍처",
  subtitle: "AI 매칭 및 국가 바우처 기반 에듀테크 서비스 '사이언스 멘토'를 위한 최적의 아키텍처",
  sections: [
    {
      title: "📱 Flutter (Front-End)",
      desc: "초중고 학생(멘티)과 과학 연구원(멘토)을 위한 멀티플랫폼 모바일/웹 클라이언트",
      bullets: [
        "Single Codebase: iOS, Android, Web을 단일 코드로 구축하여 개발 속도 및 유지보수 효율 극대화",
        "Reactive UI & State Management: Bloc 또는 Riverpod를 도입하여 비동기적 AI 추천 및 정산 데이터를 안정적으로 처리",
        "Metaverse Interaction: WebView 플러그인 또는 Unity integration을 활용해 메타버스 가상 경진대회 쇼케이스 연동"
      ]
    },
    {
      title: "🔥 Firebase Suite (BaaS & Auth)",
      desc: "실시간 마이데이터 동기화 및 강력한 보안 인증 체계",
      bullets: [
        "Firebase Authentication: 이메일, 카카오/네이버 연동 및 간편 학부모 동의 인증",
        "Cloud Firestore: 실시간 연구노트 피드백 및 멘토-멘티 간 1:1 메시징을 위한 NoSQL 데이터베이스",
        "Cloud Storage: 대용량 연구계획서, 연구 보고서, 특허 증빙 서류 업로드 및 관리"
      ]
    },
    {
      title: "🚀 Google Cloud Run & Express (Back-End Engine)",
      desc: "서버리스 기반 초경량 API 서비스 및 비즈니스 핵심 정산 로직 구동",
      bullets: [
        "Serverless Scaling: 트래픽 급증 시(경진대회 신청 등) 자동으로 서버 인스턴스를 무한 확장하며, 비활성 시에는 0으로 스케일다운하여 비용 혁신",
        "Express.js REST API: 바우처 정산 알고리즘(A~D 코스) 및 마이데이터 수집 대리자(Proxy) 구동"
      ]
    },
    {
      title: "🧠 Vertex AI & Gemini Pro (AI Engine)",
      desc: "마이데이터 정밀 요약 및 시맨틱 큐레이션 매칭",
      bullets: [
        "Gemini 3.5-flash / Gemini 3.1-pro-preview: 학생의 비정형 마이데이터(세특, 독서, 과학 일기)를 파싱하여 키워드 지수 추출 및 연구 주제 매칭",
        "Structured JSON Output: 프롬프트 엔지니어링을 통한 실시간 매칭률 환산 및 자동 파이프라인 생성"
      ]
    }
  ]
};

export const databaseSchemas: DbTable[] = [
  {
    name: "mentees (학생 마이데이터 테이블)",
    description: "멘티 학생의 개인 프로필, 관심사, 학년 및 마이데이터 요약 정보",
    columns: [
      { name: "id", type: "VARCHAR(50)", constraints: "PRIMARY KEY", desc: "고유 학생 ID" },
      { name: "name", type: "VARCHAR(30)", constraints: "NOT NULL", desc: "학생 이름" },
      { name: "school_grade", type: "VARCHAR(20)", constraints: "NOT NULL", desc: "학년 (초등/중등/고등)" },
      { name: "interests_raw", type: "TEXT", constraints: "", desc: "관심 과학기술 분야 원천 텍스트" },
      { name: "traits_summary", type: "TEXT", constraints: "", desc: "AI로 요약한 학생의 학습 및 성향 요약" },
      { name: "created_at", type: "TIMESTAMP", constraints: "DEFAULT NOW()", desc: "등록 일시" }
    ]
  },
  {
    name: "mentors (과학 기술 전문가 테이블)",
    description: "공동 연구 및 특허 출원 연계를 담당하는 4차 산업 멘토 데이터베이스",
    columns: [
      { name: "id", type: "VARCHAR(50)", constraints: "PRIMARY KEY", desc: "고유 멘토 ID" },
      { name: "name", type: "VARCHAR(30)", constraints: "NOT NULL", desc: "멘토 성명" },
      { name: "affiliation", type: "VARCHAR(100)", constraints: "NOT NULL", desc: "소속 기관/연구소" },
      { name: "specialty", type: "VARCHAR(200)", constraints: "NOT NULL", desc: "주요 전문 연구 분야" },
      { name: "education", type: "VARCHAR(100)", constraints: "", desc: "최종 학력 (출신 대학원/박사)" },
      { name: "allowed_courses", type: "VARCHAR(50)[]", constraints: "NOT NULL", desc: "지원 가능한 바우처 코스 배열 (A, B, C, D)" }
    ]
  },
  {
    name: "matching_results (AI 매칭 기록 테이블)",
    description: "Gemini AI가 도출한 매칭 지표 및 연구 파이프라인 기록",
    columns: [
      { name: "id", type: "BIGSERIAL", constraints: "PRIMARY KEY", desc: "고유 일련번호" },
      { name: "mentee_id", type: "VARCHAR(50)", constraints: "FOREIGN KEY REFERENCES mentees(id)", desc: "학생 고유 ID" },
      { name: "mentor_id", type: "VARCHAR(50)", constraints: "FOREIGN KEY REFERENCES mentors(id)", desc: "매칭된 멘토 고유 ID" },
      { name: "matching_score", type: "INT", constraints: "CHECK (score BETWEEN 0 AND 100)", desc: "AI 정밀 매칭도 점수" },
      { name: "matching_reason", type: "TEXT", constraints: "NOT NULL", desc: "AI 매칭 선정 이유" },
      { name: "proposed_pipeline", type: "JSONB", constraints: "NOT NULL", desc: "3단계 맞춤형 공동연구 파이프라인 계획" },
      { name: "created_at", type: "TIMESTAMP", constraints: "DEFAULT NOW()", desc: "매칭 일자" }
    ]
  },
  {
    name: "vouchers (바우처 할당 및 정산 테이블)",
    description: "학생별 바우처 잔액 관리 및 연구비 청구 영수증 승인 내역",
    columns: [
      { name: "id", type: "VARCHAR(50)", constraints: "PRIMARY KEY", desc: "바우처 고유 일련번호" },
      { name: "mentee_id", type: "VARCHAR(50)", constraints: "FOREIGN KEY REFERENCES mentees(id)", desc: "대상 학생 ID" },
      { name: "course_type", type: "CHAR(1)", constraints: "CHECK (course_type IN ('A','B','C','D'))", desc: "바우처 유형 (A~D)" },
      { name: "total_budget", type: "NUMERIC(12, 0)", constraints: "NOT NULL", desc: "지급된 연구 지원 예산 총액" },
      { name: "spent_budget", type: "NUMERIC(12, 0)", constraints: "DEFAULT 0", desc: "실제 승인되어 지출 완료된 총 연구비" },
      { name: "updated_at", type: "TIMESTAMP", constraints: "DEFAULT NOW()", desc: "최종 정산 일시" }
    ]
  },
  {
    name: "research_notes (연구노트 데이터 테이블)",
    description: "블록체인 해시 발급용 위변조 방지 멘토링 연구 기록",
    columns: [
      { name: "id", type: "BIGSERIAL", constraints: "PRIMARY KEY", desc: "고유 연구노트 레코드 ID" },
      { name: "mentee_id", type: "VARCHAR(50)", constraints: "FOREIGN KEY", desc: "작성 학생 ID" },
      { name: "activity_date", type: "DATE", constraints: "NOT NULL", desc: "연구 수행일" },
      { name: "content", type: "TEXT", constraints: "NOT NULL", desc: "연구 탐구 내용 기술" },
      { name: "blockchain_hash", type: "VARCHAR(64)", constraints: "NOT NULL", desc: "SHA-256 위변조 검증용 고유 해시" },
      { name: "mentor_feedback", type: "TEXT", constraints: "", desc: "매칭 멘토의 첨삭 및 지도 코멘트" }
    ]
  }
];

export const sampleMyDataTexts = [
  {
    title: "물리학 & 양자 융합형 진로 희망 학생",
    text: "물리학 동아리에서 양자역학의 슈뢰딩거 고양이와 파동-입자 이중성 원리를 깊이 학습하고 발표하였습니다. 특히 양자컴퓨터의 기본 단위인 큐비트(Qubit)의 중첩과 얽힘에 대한 원리를 이해하고, 파이썬(Python)으로 간단한 논리 게이트 연산 과정을 구현해 보았습니다. 앞으로 신소재 연구나 현대 암호학과의 융합 기술에 관심이 매우 많습니다."
  },
  {
    title: "생명과학 & 유전공학 진로 희망 학생",
    text: "학교 생명과학 수업 시간에 유전 정보 전달 과정과 DNA 유전자 구조를 탐구하고 실습을 진행했습니다. 최첨단 유전자 변형 기술인 CRISPR-Cas9(유전자 가위) 치료 기법에 관한 다큐멘터리를 시청한 후, 암 치료나 난치병 극복 방안에 대해 과학 포럼에서 의견을 개진했습니다. 향후 생명 윤리 테두리 안에서 혁신적인 유전 치료 기술을 연구하는 생명과학자가 되고 싶습니다."
  },
  {
    title: "우주항공 & 데이터 사이언스 학생",
    text: "지구과학 및 물리 교과에서 위성의 궤도 운동과 탈출 속도를 학습하며 우주 공학에 관심을 두기 시작했습니다. 인공지능 기계학습(Machine Learning) 기술을 결합하여, 미국 NASA나 한국 우주항공청이 제공하는 인공위성 원격 탐사 멀티스펙트럼 데이터를 수집하고 이를 분석해 기후 변화를 관측하는 소형 연구보고서를 작성한 경험이 있습니다."
  }
];
