import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Cpu, 
  Award, 
  BookOpen, 
  Sparkles, 
  Database, 
  Code, 
  Coins, 
  TrendingUp, 
  UserCheck, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  ArrowRight, 
  Search, 
  Briefcase, 
  GraduationCap, 
  Plus, 
  Trash2, 
  Calculator, 
  RefreshCw,
  Layers,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { technicalStack, databaseSchemas, sampleMyDataTexts, DbTable } from './data';

interface Mentor {
  id: string;
  name: string;
  title: string;
  specialty: string;
  education: string;
  bio: string;
  courses: string[];
  profileImg: string;
  tags: string[];
}

interface VoucherSpec {
  name: string;
  budget: number;
  desc: string;
  limits?: Record<string, number>;
}

interface MatchResult {
  recommendedCourse: string;
  courseReason: string;
  primaryMatch: {
    mentorId: string;
    mentorName: string;
    matchingScore: number;
    matchingReason: string;
    proposedPipeline: string[];
  };
  secondaryMatch: {
    mentorId: string;
    mentorName: string;
    matchingScore: number;
    matchingReason: string;
    proposedPipeline: string[];
  };
  overallAnalysis: string;
}

interface AnalyzedKeyword {
  keyword: string;
  explanation: string;
  relevanceScore: number;
  recommendedResearch: string;
  voucherCourse: string;
}

interface MyDataAnalysisResult {
  keywords: AnalyzedKeyword[];
  summaryAdvice: string;
}

interface SettlementResult {
  course: string;
  courseName: string;
  totalBudget: number;
  totalSpent: number;
  remainingBudget: number;
  breakdown: {
    category: string;
    limit: number;
    spent: number;
    exceeds: boolean;
    remaining: number;
  }[];
  transactions: {
    id: string;
    description: string;
    category: string;
    requestedAmount: number;
    approvedAmount: number;
    isApproved: boolean;
    rejectReason: string;
    timestamp: string;
  }[];
  settlementStatus: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'architecture' | 'matching' | 'mydata' | 'voucher'>('architecture');

  // Shared Core Data States
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [vouchers, setVouchers] = useState<Record<string, VoucherSpec>>({});
  const [loadingMentors, setLoadingMentors] = useState(false);

  // AI Matching States
  const [matchingGrade, setMatchingGrade] = useState('고등학교 2학년');
  const [matchingInterests, setMatchingInterests] = useState('양자역학 및 컴퓨터 프로그래밍');
  const [matchingTraits, setMatchingTraits] = useState('수학적 논리력이 우수하며 주도적인 연구 계획 수립 태도를 보임.');
  const [matchingTheme, setMatchingTheme] = useState('양자컴퓨팅 알고리즘의 최적화 원리와 보안 취약점 분석');
  const [matchingResult, setMatchingResult] = useState<MatchResult | null>(null);
  const [loadingMatch, setLoadingMatch] = useState(false);

  // MyData Extraction States
  const [mydataInput, setMydataInput] = useState(sampleMyDataTexts[0].text);
  const [mydataResult, setMydataResult] = useState<MyDataAnalysisResult | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  // Voucher Settlement States
  const [selectedCourse, setSelectedCourse] = useState('A');
  const [spentItems, setSpentItems] = useState([
    { category: 'research', amount: 3500000, description: '초전도 및 저온 헬륨 챔버 대여비' },
    { category: 'mentoring', amount: 1500000, description: '강민준 박사 공동 연구 세미나 5회 자문료' },
    { category: 'patent', amount: 2500000, description: '특허법인 한빛 디자인 및 알고리즘 특허 출원 수임료' }
  ]);
  const [settlementResult, setSettlementResult] = useState<SettlementResult | null>(null);
  const [loadingSettlement, setLoadingSettlement] = useState(false);

  // Fetch initial mentors & voucher specs
  useEffect(() => {
    async function loadInitialData() {
      setLoadingMentors(true);
      try {
        const resMentors = await fetch('/api/mentors');
        if (resMentors.ok) {
          const data = await resMentors.json();
          setMentors(data);
        }
        const resVouchers = await fetch('/api/vouchers');
        if (resVouchers.ok) {
          const data = await resVouchers.json();
          setVouchers(data);
        }
      } catch (err) {
        console.error("데이터 초기화 실패:", err);
      } finally {
        setLoadingMentors(false);
      }
    }
    loadInitialData();
  }, []);

  // Run AI Matching
  const handleAIMatch = async () => {
    setLoadingMatch(true);
    setMatchingResult(null);
    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: matchingGrade,
          interests: matchingInterests,
          traits: matchingTraits,
          theme: matchingTheme
        })
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "매칭 실패");
      }
      const data = await response.json();
      setMatchingResult(data);
    } catch (error: any) {
      alert(`AI 매칭 오류: ${error.message}`);
    } finally {
      setLoadingMatch(false);
    }
  };

  // Run Student MyData Analysis
  const handleMyDataAnalysis = async () => {
    setLoadingAnalysis(true);
    setMydataResult(null);
    try {
      const response = await fetch('/api/analyze-mydata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inputText: mydataInput })
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "분석 실패");
      }
      const data = await response.json();
      setMydataResult(data);
    } catch (error: any) {
      alert(`MyData 분석 오류: ${error.message}`);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  // Add Item to Settlement Simulator
  const addSpentItem = () => {
    const limits = vouchers[selectedCourse]?.limits || {};
    const categories = Object.keys(limits);
    const defaultCat = categories[0] || 'research';
    setSpentItems([
      ...spentItems,
      { category: defaultCat, amount: 500000, description: '새로운 연구 정산 세부 항목' }
    ]);
  };

  // Remove Item from Settlement Simulator
  const removeSpentItem = (index: number) => {
    const next = [...spentItems];
    next.splice(index, 1);
    setSpentItems(next);
  };

  // Update Spent Item Field
  const updateSpentItem = (index: number, field: string, value: any) => {
    const next = [...spentItems];
    next[index] = { ...next[index], [field]: value };
    setSpentItems(next);
  };

  // Auto-fill default items based on course selection
  const handleCourseChange = (course: string) => {
    setSelectedCourse(course);
    if (course === 'A') {
      setSpentItems([
        { category: 'research', amount: 3500000, description: '초전도 및 저온 헬륨 챔버 대여비' },
        { category: 'mentoring', amount: 1500000, description: '강민준 박사 공동 연구 세미나 5회 자문료' },
        { category: 'patent', amount: 2500000, description: '특허법인 한빛 디자인 및 알고리즘 특허 출원 수임료' }
      ]);
    } else if (course === 'B') {
      setSpentItems([
        { category: 'research', amount: 2000000, description: 'CRISPR 변형 시약 및 키트 12세트' },
        { category: 'mentoring', amount: 2000000, description: '박서연 교수 유전자 자위 디자인 피드백 세션' },
        { category: 'journal', amount: 800000, description: '블록체인 분산 노드 연구노트 공증비' }
      ]);
    } else if (course === 'C') {
      setSpentItems([
        { category: 'research', amount: 1800000, description: '소형 기상 관측용 아두이노 센서 킷 및 부품' },
        { category: 'mentoring', amount: 1000000, description: '최예지 선임 연구원 멘토링 피드백 3회' }
      ]);
    } else {
      setSpentItems([
        { category: 'lecture', amount: 300000, description: '심우주 탐사 우주항공 특강 5회 패스' },
        { category: 'mentoring', amount: 450000, description: '1:1 진로 설계 상담 클리닉' },
        { category: 'material', amount: 150000, description: '우주항공 및 천체물리 기본 교재 세트' }
      ]);
    }
    setSettlementResult(null);
  };

  // Calculate Settlement
  const handleCalculateSettlement = async () => {
    setLoadingSettlement(true);
    setSettlementResult(null);
    try {
      const response = await fetch('/api/vouchers/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course: selectedCourse,
          spentList: spentItems
        })
      });
      if (!response.ok) {
        throw new Error("정산 계산 실패");
      }
      const data = await response.json();
      setSettlementResult(data);
    } catch (error: any) {
      alert(`정산 오류: ${error.message}`);
    } finally {
      setLoadingSettlement(false);
    }
  };

  const getCategoryLabel = (cat: string) => {
    const mapping: Record<string, string> = {
      research: "🧪 연구/재료비",
      mentoring: "👥 멘토링 자문료",
      patent: "⚖️ 특허 출원비",
      journal: "📝 연구노트 공증비",
      lecture: "🎓 특강 수강비",
      material: "📚 도서/교구재비"
    };
    return mapping[cat] || cat;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      {/* Dynamic Header */}
      <header className="bg-slate-900 text-white border-b border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 left-10 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2 bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full text-xs font-semibold border border-blue-500/20 w-max">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                <span>Next-Gen EdTech Blueprint & Engine</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl text-slate-100 flex items-center gap-3">
                <span>사이언스 멘토</span>
                <span className="text-blue-500 text-xl font-normal border-l border-slate-700 pl-3">SCIENCE MENTOR</span>
              </h1>
              <p className="mt-2 text-slate-400 max-w-2xl text-sm leading-relaxed">
                4차 산업 Experts(멘토)와 초중고 연구 멘티를 연결하여, 국가 R&D 바우처 기반의 
                혁신적 공동 탐구연구 파이프라인 및 영재 발굴 프로세스를 구현하는 AI 특화 에듀테크 플랫폼입니다.
              </p>
            </div>
            <div className="bg-slate-800/80 backdrop-blur border border-slate-700/60 rounded-xl p-4 flex flex-col gap-1 shadow-lg w-full md:w-auto">
              <span className="text-slate-500 text-xs font-mono">AUTHORIZED PREVIEW</span>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-slate-200 text-sm font-medium font-mono">Gemini 3.5-flash Live</span>
              </div>
              <span className="text-slate-400 text-xs font-mono mt-1">Platform ID: 2c82b9d2-5559</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex flex-wrap gap-2 mt-8 border-t border-slate-800/60 pt-6">
            <button
              onClick={() => setActiveTab('architecture')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === 'architecture'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Layers className="w-4 h-4" />
              1. 구글 에코시스템 아키텍처 & DB 설계
            </button>
            <button
              onClick={() => setActiveTab('matching')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === 'matching'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Brain className="w-4 h-4" />
              2. AI 큐레이션 매칭 엔진
            </button>
            <button
              onClick={() => setActiveTab('mydata')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === 'mydata'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              3. 마이데이터 과학역량 분석
            </button>
            <button
              onClick={() => setActiveTab('voucher')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === 'voucher'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Coins className="w-4 h-4" />
              4. 바우처 예산 자동 정산기
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8">
        
        {/* TAB 1: 구글 에코시스템 아키텍처 & DB 설계 */}
        {activeTab === 'architecture' && (
          <div className="space-y-10 animate-fade-in">
            {/* Architectural Grid */}
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2 flex items-center gap-2">
                <Layers className="text-blue-600 w-6 h-6" />
                {technicalStack.title}
              </h2>
              <p className="text-slate-500 text-sm mb-6">{technicalStack.subtitle}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {technicalStack.sections.map((sec, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-slate-800">{sec.title}</h3>
                      <span className="text-xs font-mono text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full font-medium">Core Tech</span>
                    </div>
                    <p className="text-slate-600 text-sm mb-4 leading-relaxed">{sec.desc}</p>
                    <ul className="space-y-2.5 border-t border-slate-100 pt-4">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2 text-xs text-slate-500 leading-relaxed">
                          <span className="text-blue-500 mt-1 font-bold">✓</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* DB Schema Section */}
            <div className="border-t border-slate-200 pt-10">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <Database className="text-blue-600 w-6 h-6" />
                    사이언스 멘토 관계형 데이터베이스 스키마 설계
                  </h2>
                  <p className="text-slate-500 text-sm mt-1">멘티 학생, 멘토 교수/연구원, AI 매칭, 바우처 트랜잭션, 연구노트 관리를 위한 DDL 설계 테이블 목록</p>
                </div>
                <div className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-xs font-mono border border-emerald-100 font-semibold flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>PostgreSQL / Cloud SQL Optimized</span>
                </div>
              </div>

              <div className="space-y-8">
                {databaseSchemas.map((table, tIdx) => (
                  <div key={tIdx} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    {/* Table Header */}
                    <div className="bg-slate-900 text-slate-100 px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                      <div>
                        <span className="text-xs font-mono bg-blue-600 text-white px-2 py-0.5 rounded mr-2.5 font-bold uppercase">Table</span>
                        <span className="font-mono text-base font-bold text-slate-200">{table.name}</span>
                      </div>
                      <p className="text-slate-400 text-xs">{table.description}</p>
                    </div>

                    {/* Table Body */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs md:text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono text-xs">
                            <th className="px-6 py-3 font-semibold">Column Name</th>
                            <th className="px-6 py-3 font-semibold">Data Type</th>
                            <th className="px-6 py-3 font-semibold">Constraints</th>
                            <th className="px-6 py-3 font-semibold">Description (한글 컬럼 정의 및 설계 가치)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {table.columns.map((col, cIdx) => (
                            <tr key={cIdx} className="hover:bg-slate-50/80 transition-colors">
                              <td className="px-6 py-3.5 font-mono font-semibold text-slate-800">{col.name}</td>
                              <td className="px-6 py-3.5 font-mono text-blue-600">{col.type}</td>
                              <td className="px-6 py-3.5">
                                {col.constraints ? (
                                  <span className="font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
                                    {col.constraints}
                                  </span>
                                ) : (
                                  <span className="text-slate-300">-</span>
                                )}
                              </td>
                              <td className="px-6 py-3.5 text-slate-600 leading-relaxed">{col.desc}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AI 큐레이션 매칭 엔진 */}
        {activeTab === 'matching' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* Left side: Input Panel */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 h-max">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Brain className="text-blue-600 w-5 h-5" />
                  마이데이터 매칭 입력기
                </h3>
                <p className="text-slate-400 text-xs mt-1">학생의 생활기록부 요약 및 연구 희망 마이데이터 정보를 설정하십시오.</p>
              </div>

              {/* Sample loader */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500">지정 샘플 로드</label>
                <div className="grid grid-cols-1 gap-2">
                  {sampleMyDataTexts.map((sample, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setMatchingInterests(sample.title);
                        setMatchingTraits("학교 생활기록부 종합의견에 기반하여 적극적인 의지 소지.");
                        setMatchingTheme(sample.text);
                      }}
                      className="text-left text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg p-2.5 transition-all text-slate-600 hover:text-slate-800 font-medium"
                    >
                      💡 {sample.title} 불러오기
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">대상 학년 (Student Grade)</label>
                  <select 
                    value={matchingGrade} 
                    onChange={(e) => setMatchingGrade(e.target.value)}
                    className="w-full text-sm border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="초등학교 5학년">초등학교 5학년</option>
                    <option value="중학교 1학년">중학교 1학년</option>
                    <option value="중학교 3학년">중학교 3학년</option>
                    <option value="고등학교 1학년">고등학교 1학년</option>
                    <option value="고등학교 2학년">고등학교 2학년</option>
                    <option value="고등학교 3학년">고등학교 3학년</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">학생 관심 분야 (Interests)</label>
                  <input 
                    type="text" 
                    value={matchingInterests}
                    onChange={(e) => setMatchingInterests(e.target.value)}
                    className="w-full text-sm border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white outline-none focus:border-blue-500 transition-colors"
                    placeholder="예: 양자 정보학, 우주 천체 물리, CRISPR 가위 기술"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">학생 성향/학습 태도 (Traits)</label>
                  <textarea 
                    value={matchingTraits}
                    onChange={(e) => setMatchingTraits(e.target.value)}
                    rows={2}
                    className="w-full text-sm border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white outline-none focus:border-blue-500 transition-colors"
                    placeholder="예: 과학 도서 탐독을 좋아하며 주도적 탐구의지가 높음."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">희망 구체 연구 주제 (Research Theme)</label>
                  <textarea 
                    value={matchingTheme}
                    onChange={(e) => setMatchingTheme(e.target.value)}
                    rows={4}
                    className="w-full text-sm border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white outline-none focus:border-blue-500 transition-colors leading-relaxed"
                    placeholder="과학 동아리 활동이나 개인이 깊이 공부한 탐구 계획서 요약을 적으세요."
                  />
                </div>
              </div>

              <button
                onClick={handleAIMatch}
                disabled={loadingMatch}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-3 px-4 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loadingMatch ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Gemini 3.5-flash 매칭 계산 중...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>AI 정밀 매칭 알고리즘 실행</span>
                  </>
                )}
              </button>
            </div>

            {/* Right side: Match Result Dashboard */}
            <div className="lg:col-span-7 space-y-6">
              {loadingMatch && (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center">
                    <Brain className="w-6 h-6 text-blue-600 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-800">초중고 마이데이터 기반 시맨틱 큐레이션 구동 중</h4>
                    <p className="text-slate-400 text-xs mt-1">Gemini가 학생 데이터와 매칭 후보인 연구원/교수 DB 간의 매칭 시너지를 계산하고 있습니다.</p>
                  </div>
                  <div className="w-48 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full w-2/3 rounded-full animate-bounce"></div>
                  </div>
                </div>
              )}

              {!loadingMatch && !matchingResult && (
                <div className="bg-slate-100/50 border border-dashed border-slate-300 rounded-xl p-12 text-center flex flex-col items-center justify-center">
                  <Brain className="w-10 h-10 text-slate-300 mb-3" />
                  <h4 className="text-slate-600 font-bold text-sm">대기 중인 매칭 정보</h4>
                  <p className="text-slate-400 text-xs mt-1">좌측 입력창에서 학생 정보를 설정하고 'AI 정밀 매칭 알고리즘 실행' 단추를 누르세요.</p>
                </div>
              )}

              {matchingResult && (
                <div className="space-y-6 animate-fade-in">
                  {/* Voucher Course recommendation banner */}
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl p-6 shadow-md relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-10 -translate-y-10"></div>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <span className="bg-white/15 text-white text-xs font-semibold px-2.5 py-1 rounded-full border border-white/10 uppercase">RECOMMENDED VOUCHER COURSE</span>
                        <h3 className="text-2xl font-black mt-2">
                          국가 바우처 {matchingResult.recommendedCourse}코스 추천
                        </h3>
                        <p className="text-white/80 text-xs mt-1.5 leading-relaxed max-w-xl">
                          {matchingResult.courseReason}
                        </p>
                      </div>
                      <div className="bg-white text-blue-700 px-5 py-3 rounded-xl font-mono text-center shadow-inner self-stretch md:self-auto flex flex-col justify-center">
                        <span className="text-[10px] text-slate-500 font-semibold block">최대 지원금</span>
                        <span className="text-xl font-bold">
                          {matchingResult.recommendedCourse === 'A' ? "10,000,000원" : 
                           matchingResult.recommendedCourse === 'B' ? "5,000,000원" : 
                           matchingResult.recommendedCourse === 'C' ? "3,000,000원" : "1,000,000원"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 1st Place Match Card */}
                  <div className="bg-white border-2 border-emerald-500/80 rounded-xl overflow-hidden shadow-md relative">
                    <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[11px] font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>BEST MATCH (1순위)</span>
                    </div>

                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        <img 
                          src={mentors.find(m => m.name.includes(matchingResult.primaryMatch.mentorName))?.profileImg || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"}
                          alt="Mentor"
                          className="w-14 h-14 rounded-full border-2 border-emerald-100 object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="text-lg font-bold text-slate-800">{matchingResult.primaryMatch.mentorName}</h4>
                          <span className="text-xs text-blue-600 font-medium bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full mt-1 inline-block">
                            {mentors.find(m => m.name.includes(matchingResult.primaryMatch.mentorName))?.title || "KIST / 서울대학교 소속 전문가"}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-slate-400 block font-semibold">AI 매칭 매력도</span>
                          <span className="text-2xl font-black text-emerald-600 font-mono">
                            {matchingResult.primaryMatch.matchingScore}%
                          </span>
                        </div>
                      </div>

                      {/* Matching analysis */}
                      <div className="bg-slate-50 rounded-lg p-4 mt-5 border border-slate-100">
                        <h5 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
                          <UserCheck className="w-4 h-4 text-emerald-600" />
                          매칭 타당성 분석
                        </h5>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {matchingResult.primaryMatch.matchingReason}
                        </p>
                      </div>

                      {/* Pipeline */}
                      <div className="mt-5">
                        <h5 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-3">
                          <TrendingUp className="w-4 h-4 text-emerald-600" />
                          추천 3단계 공동 연구 파이프라인
                        </h5>
                        <div className="space-y-3 relative before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
                          {matchingResult.primaryMatch.proposedPipeline.map((step, idx) => (
                            <div key={idx} className="flex items-start gap-3 relative">
                              <span className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-xs flex items-center justify-center font-bold shrink-0 z-10">
                                0{idx + 1}
                              </span>
                              <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 flex-1">
                                <p className="text-xs text-slate-700 font-semibold">{step.split(':')[0]}</p>
                                <p className="text-xs text-slate-500 mt-1">{step.split(':')[1] || ""}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2nd Place Match Card */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm relative">
                    <div className="absolute top-0 right-0 bg-slate-200 text-slate-700 text-[11px] font-bold px-3 py-1 rounded-bl-xl">
                      <span>SECONDARY MATCH (2순위)</span>
                    </div>

                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        <img 
                          src={mentors.find(m => m.name.includes(matchingResult.secondaryMatch.mentorName))?.profileImg || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"}
                          alt="Mentor"
                          className="w-12 h-12 rounded-full border border-slate-200 object-cover"
                        />
                        <div className="flex-1">
                          <h4 className="text-base font-bold text-slate-800">{matchingResult.secondaryMatch.mentorName}</h4>
                          <span className="text-xs text-slate-500 font-medium bg-slate-100 px-2.5 py-0.5 rounded-full mt-1 inline-block">
                            {mentors.find(m => m.name.includes(matchingResult.secondaryMatch.mentorName))?.title || "삼성전자 / 우주항공청(KASA) 소속 전문가"}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-slate-400 block font-semibold">AI 매칭 매력도</span>
                          <span className="text-xl font-bold text-slate-600 font-mono">
                            {matchingResult.secondaryMatch.matchingScore}%
                          </span>
                        </div>
                      </div>

                      {/* Matching analysis */}
                      <div className="bg-slate-50 rounded-lg p-4 mt-4 border border-slate-100">
                        <h5 className="text-xs font-bold text-slate-700 mb-1">매칭 타당성 분석</h5>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {matchingResult.secondaryMatch.matchingReason}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Overall Advice */}
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 shadow-sm">
                    <h4 className="text-sm font-bold text-blue-800 flex items-center gap-1.5 mb-2">
                      <GraduationCap className="w-5 h-5" />
                      과학 인재 성장을 위한 AI 총괄 탐구 컨설팅
                    </h4>
                    <p className="text-xs text-blue-700 leading-relaxed">
                      {matchingResult.overallAnalysis}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: 마이데이터 과학역량 분석 */}
        {activeTab === 'mydata' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* Left Column: Input Field */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col h-max space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <FileText className="text-blue-600 w-5 h-5" />
                  학생 마이데이터 수집 & 분석기
                </h3>
                <p className="text-slate-400 text-xs mt-1">학생의 교과 세부능력 및 특기사항(세특), 과학 동아리 보고서, 독서 기록 등의 텍스트를 입력해 주십시오.</p>
              </div>

              {/* Selection helper */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-500 block">생활기록부 원본 템플릿 선택</span>
                <div className="flex flex-col gap-1.5">
                  {sampleMyDataTexts.map((sample, idx) => (
                    <button
                      key={idx}
                      onClick={() => setMydataInput(sample.text)}
                      className={`text-left text-xs p-2.5 rounded-lg border transition-all font-medium flex justify-between items-center ${
                        mydataInput === sample.text
                          ? 'bg-blue-50 border-blue-300 text-blue-800'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <span>{sample.title}</span>
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">교과 기록 및 원천 텍스트 입력</label>
                <textarea
                  value={mydataInput}
                  onChange={(e) => setMydataInput(e.target.value)}
                  rows={8}
                  className="w-full text-xs border border-slate-200 rounded-lg p-3 bg-slate-50 focus:bg-white outline-none focus:border-blue-500 transition-colors leading-relaxed"
                  placeholder="학생의 과학기술 관련 비정형 텍스트를 최소 10자 이상 붙여넣기 해 주세요."
                />
              </div>

              <button
                onClick={handleMyDataAnalysis}
                disabled={loadingAnalysis}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3 px-4 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loadingAnalysis ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Gemini 3.5-flash 역량 추출 중...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span>5대 핵심 과학 키워드 도출</span>
                  </>
                )}
              </button>
            </div>

            {/* Right Column: Visualization Dashboard */}
            <div className="lg:col-span-7 space-y-6">
              {loadingAnalysis && (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-800">생활기록부 마이데이터 언어 분석 중</h4>
                    <p className="text-slate-400 text-xs mt-1">인공지능이 텍스트에서 학문 영역, 연구 역량, 그리고 진로 어울림 점수를 계산해 핵심 키워드 5가지를 뽑고 있습니다.</p>
                  </div>
                  <div className="w-48 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full w-1/3 rounded-full animate-bounce"></div>
                  </div>
                </div>
              )}

              {!loadingAnalysis && !mydataResult && (
                <div className="bg-slate-100/50 border border-dashed border-slate-300 rounded-xl p-12 text-center flex flex-col items-center justify-center">
                  <Sparkles className="w-10 h-10 text-slate-300 mb-3" />
                  <h4 className="text-slate-600 font-bold text-sm">마이데이터 추출 대기 중</h4>
                  <p className="text-slate-400 text-xs mt-1">좌측 템플릿을 선택하거나 문서를 넣은 다음 '5대 핵심 과학 키워드 도출' 버튼을 실행하세요.</p>
                </div>
              )}

              {mydataResult && (
                <div className="space-y-6 animate-fade-in">
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-2">
                      <TrendingUp className="text-emerald-500 w-5 h-5" />
                      마이데이터 기반 잠재 역량 요약
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 border border-slate-100 rounded-lg">
                      {mydataResult.summaryAdvice}
                    </p>
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mt-6">
                    <Award className="text-blue-600 w-5 h-5" />
                    추출된 5대 핵심 과학 키워드 분석 리포트
                  </h3>

                  <div className="grid grid-cols-1 gap-4">
                    {mydataResult.keywords.map((item, idx) => (
                      <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-blue-300 transition-colors">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 mb-3">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">
                              {idx + 1}
                            </span>
                            <span className="text-base font-bold text-slate-800">{item.keyword}</span>
                            <span className="bg-slate-100 text-slate-700 text-[10px] px-2 py-0.5 rounded-full font-semibold">
                              권장 {item.voucherCourse}코스
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 font-medium">연관 타당도:</span>
                            <span className="text-sm font-bold text-blue-600 font-mono">{item.relevanceScore}점</span>
                          </div>
                        </div>

                        {/* Relevance Bar */}
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-3">
                          <div 
                            className="bg-blue-600 h-full rounded-full" 
                            style={{ width: `${item.relevanceScore}%` }}
                          ></div>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed mb-3">
                          {item.explanation}
                        </p>

                        <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg border border-emerald-100/60 text-xs">
                          <span className="font-bold text-[10px] text-emerald-600 block uppercase mb-0.5">Recommended Research Theme (추천 탐구 과제)</span>
                          <span className="font-medium">🔬 {item.recommendedResearch}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: 바우처 & 연구비 자동 정산 */}
        {activeTab === 'voucher' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* Left side: Voucher input simulation */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 h-max">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Coins className="text-blue-600 w-5 h-5" />
                  정산 청구 시뮬레이터
                </h3>
                <p className="text-slate-400 text-xs mt-1">학생이 멘토링이나 공동연구 중 지출한 연구 실비를 제출하여 한도 내 승인 과정을 테스트합니다.</p>
              </div>

              {/* Course Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">바우처 코스 선택</label>
                <select
                  value={selectedCourse}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white outline-none focus:border-blue-500 transition-colors"
                >
                  <option value="A">A코스 (총 1,000만원 한도)</option>
                  <option value="B">B코스 (총 500만원 한도)</option>
                  <option value="C">C코스 (총 300만원 한도)</option>
                  <option value="D">D코스 (총 100만원 한도)</option>
                </select>
                {vouchers[selectedCourse] && (
                  <p className="text-slate-500 text-xs mt-2 leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-100">
                    ℹ️ <strong className="text-slate-700">{vouchers[selectedCourse].name}</strong><br />
                    {vouchers[selectedCourse].desc}
                  </p>
                )}
              </div>

              {/* Expenses Item list */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-600">지출 청구 영수증 목록</label>
                  <button
                    onClick={addSpentItem}
                    className="text-xs bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 px-2 py-1 rounded font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    추가
                  </button>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {spentItems.map((item, idx) => (
                    <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-3 relative space-y-2">
                      <button
                        onClick={() => removeSpentItem(idx)}
                        className="absolute top-2 right-2 text-slate-400 hover:text-rose-600 p-1 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">예산 카테고리</label>
                          <select
                            value={item.category}
                            onChange={(e) => updateSpentItem(idx, 'category', e.target.value)}
                            className="w-full text-xs border border-slate-200 rounded bg-white p-1 outline-none"
                          >
                            {vouchers[selectedCourse]?.limits && Object.keys(vouchers[selectedCourse].limits!).map(cat => (
                              <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
                            ))}
                            <option value="unrecognized">🚫 승인불가 비정형 카테고리</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">청구액 (원)</label>
                          <input
                            type="number"
                            value={item.amount}
                            onChange={(e) => updateSpentItem(idx, 'amount', Number(e.target.value))}
                            className="w-full text-xs border border-slate-200 rounded bg-white p-1 outline-none font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase">지출 내용 설명</label>
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => updateSpentItem(idx, 'description', e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded bg-white p-1.5 outline-none"
                          placeholder="구체적인 연구기자재 명칭 혹은 회차"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCalculateSettlement}
                disabled={loadingSettlement}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 px-4 rounded-lg shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loadingSettlement ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>자동 예산 승인 심사 구동 중...</span>
                  </>
                ) : (
                  <>
                    <Calculator className="w-4 h-4" />
                    <span>실시간 예산 승인 및 정산 처리</span>
                  </>
                )}
              </button>
            </div>

            {/* Right side: Settlement Result dashboard */}
            <div className="lg:col-span-7 space-y-6">
              {loadingSettlement && (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center">
                    <Calculator className="w-6 h-6 text-emerald-600 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-800">국가 예산 지출 한도 및 규정 자동 대조 심사 중</h4>
                    <p className="text-slate-400 text-xs mt-1">지정 바우처 코스의 카테고리별 예산 상한선을 초과하지 않았는지 비즈니스 룰을 분석하고 있습니다.</p>
                  </div>
                </div>
              )}

              {!loadingSettlement && !settlementResult && (
                <div className="bg-slate-100/50 border border-dashed border-slate-300 rounded-xl p-12 text-center flex flex-col items-center justify-center">
                  <Coins className="w-10 h-10 text-slate-300 mb-3" />
                  <h4 className="text-slate-600 font-bold text-sm">정산 결과 대기 중</h4>
                  <p className="text-slate-400 text-xs mt-1">좌측 지출 영수증을 임의로 편집한 다음 '실시간 예산 승인 및 정산 처리' 단추를 누르세요.</p>
                </div>
              )}

              {settlementResult && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Ledger Summary Card */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
                      <div>
                        <span className="text-xs text-slate-400 font-semibold">정산 대상 바우처</span>
                        <h4 className="text-base font-bold text-slate-800">{settlementResult.courseName}</h4>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        settlementResult.settlementStatus === "정상 정산완료"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                          : "bg-amber-50 text-amber-700 border border-amber-100"
                      }`}>
                        {settlementResult.settlementStatus}
                      </span>
                    </div>

                    {/* Numeric breakdown */}
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">총 지원 한도</span>
                        <span className="text-base font-extrabold text-slate-700 font-mono">
                          {settlementResult.totalBudget.toLocaleString()}원
                        </span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">최종 승인 청구액</span>
                        <span className="text-base font-extrabold text-blue-600 font-mono">
                          {settlementResult.totalSpent.toLocaleString()}원
                        </span>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-semibold block uppercase">사용 후 잔여 예산</span>
                        <span className="text-base font-extrabold text-emerald-600 font-mono">
                          {settlementResult.remainingBudget.toLocaleString()}원
                        </span>
                      </div>
                    </div>

                    {/* Overall Progress bar */}
                    <div className="mt-5">
                      <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1.5">
                        <span>바우처 전체 소진율</span>
                        <span>{Math.round((settlementResult.totalSpent / settlementResult.totalBudget) * 100)}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-blue-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, (settlementResult.totalSpent / settlementResult.totalBudget) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {/* Category Breakdown Limit Controls */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                    <h4 className="text-sm font-bold text-slate-800 mb-4">카테고리 한도 도표 (Category Budget Control)</h4>
                    
                    <div className="space-y-4">
                      {settlementResult.breakdown.map((item, idx) => (
                        <div key={idx} className="space-y-1.5">
                          <div className="flex justify-between text-xs font-medium">
                            <span className="text-slate-700 font-bold">{getCategoryLabel(item.category)}</span>
                            <span className="text-slate-500">
                              <span className="text-blue-600 font-bold font-mono">{item.spent.toLocaleString()}</span> / {item.limit.toLocaleString()} 원
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden relative">
                            <div 
                              className={`h-full rounded-full ${item.exceeds ? 'bg-rose-500' : 'bg-emerald-500'}`}
                              style={{ width: `${Math.min(100, (item.spent / item.limit) * 100)}%` }}
                            ></div>
                          </div>
                          {item.exceeds && (
                            <p className="text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                              <ShieldAlert className="w-3 h-3 shrink-0" />
                              카테고리 세부 한도를 전면 초과하여 추가 정산이 제한됩니다.
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Transaction Approval Logs */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                    <h4 className="text-sm font-bold text-slate-800 mb-4">트랜잭션 정산 타임라인 영수증 발급 로그</h4>

                    <div className="divide-y divide-slate-100">
                      {settlementResult.transactions.map((tx, idx) => (
                        <div key={idx} className="py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-bold text-slate-400">ID: {tx.id}</span>
                              <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                                {getCategoryLabel(tx.category)}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-slate-800">{tx.description}</p>
                            <p className="text-xs text-slate-400 font-mono">발급 승인 시각: {new Date(tx.timestamp).toLocaleString()}</p>
                          </div>

                          <div className="flex flex-col items-end gap-1.5 shrink-0 w-full md:w-auto">
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 block font-semibold">청구액: {tx.requestedAmount.toLocaleString()}원</span>
                              <span className={`text-sm font-extrabold ${tx.isApproved ? 'text-blue-600' : 'text-rose-600'}`}>
                                승인액: {tx.approvedAmount.toLocaleString()}원
                              </span>
                            </div>

                            <span className={`text-[11px] font-bold px-2.5 py-1 rounded flex items-center gap-1 ${
                              tx.isApproved && tx.requestedAmount === tx.approvedAmount
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : tx.isApproved && tx.requestedAmount > tx.approvedAmount
                                ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                : 'bg-rose-50 text-rose-700 border border-rose-100'
                            }`}>
                              {tx.isApproved && tx.requestedAmount === tx.approvedAmount && (
                                <>
                                  <CheckCircle className="w-3 h-3" />
                                  <span>전액 승인</span>
                                </>
                              )}
                              {tx.isApproved && tx.requestedAmount > tx.approvedAmount && (
                                <>
                                  <AlertCircle className="w-3 h-3" />
                                  <span>부분 승인</span>
                                </>
                              )}
                              {!tx.isApproved && (
                                <>
                                  <ShieldAlert className="w-3 h-3" />
                                  <span>반려됨</span>
                                </>
                              )}
                            </span>

                            {tx.rejectReason && (
                              <p className="text-[11px] text-slate-500 text-right bg-slate-50 p-1.5 rounded max-w-xs mt-1 border border-slate-100 leading-relaxed">
                                💡 {tx.rejectReason}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer explaining business value & architectural constraints */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-4">
          <div className="flex flex-wrap justify-center gap-6 text-xs text-slate-500 font-mono">
            <span>● PROPOSAL STACK: FLUTTER + FIREBASE + CLOUD RUN + VERTEX AI</span>
            <span>● DB SCHEMA: POSTGRESQL DRIZZLE READY</span>
            <span>● SECURE API: SERVER-SIDE GEMINI ENCRYPTION</span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed max-w-3xl mx-auto">
            본 서비스 프리뷰는 에듀테크 비즈니스 전략과 시니어 풀스택 개발 역량을 시연하기 위해 완벽히 동작하는 싱글 뷰 풀스택 프로토타입으로 개발되었습니다.<br />
            모든 AI 매칭 로직과 마이데이터 키워드 파싱은 Gemini 3.5-flash 정적 스키마 API 호출에 기반하여 실시간으로 처리되며, 바우처 정산 및 한도 제어 역시 실제 국가 과학기술 기금 운영 조례 시뮬레이션을 내장하고 있습니다.
          </p>
          <div className="text-[11px] text-slate-600 font-mono">
            © 2026 사이언스 멘토. All rights reserved. Powered by Google Cloud and Gemini.
          </div>
        </div>
      </footer>
    </div>
  );
}
