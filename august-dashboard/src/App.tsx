import { useEffect, useRef, useState, type WheelEvent } from 'react'
import { fallbackHomeVisualSet, loadHomeVisualSet, type HomeVisualItem, type HomeVisualSet } from './homeVisualSet'
import { fallbackResearchBoard, loadResearchBoard, type ResearchBoard, type ResearchBoardItem } from './researchBoard'
import { fallbackPaperIdeaShortlist, loadPaperIdeaShortlist, type PaperIdeaShortlist, type PaperIdeaShortlistItem } from './paperIdeaShortlist'
import { GraphRelationshipPanel, MonthlyResearchSynthesisPanel, ObdGrowthTimelinePanel } from './extendedPanels'
import { fallbackChrisArchive, loadChrisArchive, type ChrisArchiveItem, type ChrisArchiveManifest } from './chrisArchive'
import { fallbackDnaArchive, loadDnaArchive, loadMidjourneyDnaArchive, type DnaArchiveItem, type DnaArchiveManifest } from './dnaArchive'
import { fallbackBrandMockupAssets, loadBrandMockupAssets, type BrandMockupAsset, type BrandMockupCollection, type BrandMockupManifest } from './brandAssets'
import { PersonalAxReportPanel } from './PersonalAxReportPanel'
import { AxCaseWeeklyReportPanel } from './AxCaseWeeklyReportPanel'
import { DissertationReferencesPanel } from './DissertationReferencesPanel'
import { DissertationPublicationStrategyPanel } from './DissertationPublicationStrategyPanel'
import { CareerPanel } from './CareerPanel'
import { DesignCompanyRadarPanel } from './DesignCompanyRadarPanel'
import { createTeamPixelOfficeAgents } from './teamPixelOffice'
import { TeamPixelOfficePanel } from './TeamPixelOfficePanel'
import './App.css'

const publicAssetPath = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
const hermesDesignSystemDocHref = publicAssetPath('/docs/hermes-design-system.md')
const designDnaSystemPrinciplesDocHref = publicAssetPath('/docs/design-dna-system-principles.md')
const designDnaVisualStyleMethodDocHref = publicAssetPath('/docs/design-dna-visual-style-generation-method-2026-09-28.md')
const sonProfileImageSrc = publicAssetPath('/assets/team/son_profile.jpg')

type TabId = 'home' | 'obd' | 'research' | 'visuals' | 'chrisArchive' | 'design-dna' | 'design-company-radar' | 'report' | 'ax-cases' | 'dissertation' | 'career' | 'weekly'
type ThemeMode = 'light' | 'dark'
type ObdSubTabId = 'growth' | 'graph' | 'about'
type DissertationSubTabId = 'dissertation-idea-1' | 'dissertation-idea-2' | 'dissertation-idea-3' | 'publication-strategy' | 'references'
type TextSegment = { text: string; emphasis?: boolean }

type BrandAssetSelection = {
  item: BrandMockupAsset
  collection: BrandMockupCollection
  lane: 'Mockup' | 'Midjourney + Mockup'
}

type Tab = {
  id: TabId
  label: string
  eyebrow: string
  title: string
  description: string
}

type TabGroupId = 'team' | 'personal-ax' | 'corporate-ax' | 'weekly'

type TabGroup = {
  id: TabGroupId
  label: string
  eyebrow: string
  tabIds: TabId[]
}

type ArchitectureBranch = {
  title: string
  intent: string
  children: string[]
}

type ArchitectureScreen = {
  number: string
  title: string
  role: string
  lead: string
  rhythm: string[]
  focus: string[]
}

type ProfileCredential = {
  label: string
  value: string
  detail: string
}

type SonQuestionSignal = {
  question: string
  axis: string
  answerSignal: string
  scoringFormula: string
}

type AgentProfile = {
  name: string
  title: string
  faceSrc: string
  summary: string
  handoff: string
}

const tabs: Tab[] = [
  {
    id: 'home',
    label: 'Team',
    eyebrow: 'Orchestration',
    title: 'Karina Hermes Team',
    description: 'Chris의 지시를 Karina가 조율하고, Agent Team이 실행하며, Muyeol이 검증한 뒤 다시 Chris에게 돌아오는 작업 완료 루프입니다.',
  },
  {
    id: 'obd',
    label: 'OBD Map',
    eyebrow: 'Operating map',
    title: 'OBD Operating Map',
    description: 'Chris의 자료가 신호, 개념, 비즈니스 판단, 검증으로 순환하는 방식을 하나의 운영 지도로 정리합니다.',
  },
  {
    id: 'research',
    label: 'Research',
    eyebrow: 'Chronological research board',
    title: 'Yuna / Go Youn-jung Research Kanban',
    description: 'Yuna와 Go Youn-jung의 논문 리서치 루프를 초창기 기록부터 시간순으로 긁어와 썸네일 카드와 클릭 상세 정보로 보여줍니다.',
  },
  {
    id: 'visuals',
    label: 'Visual Archive',
    eyebrow: 'Home visual system',
    title: 'Go Youn-jung Visual Archive',
    description: '최종 승인된 Go Youn-jung 홈 비주얼을 오래된 순서로 누적하고, 각 still을 클릭하면 turntable detail을 확인합니다.',
  },
  {
    id: 'chrisArchive',
    label: 'Chris Archive',
    eyebrow: 'Design DNA archive',
    title: 'Chris Archive',
    description: 'Chris가 수집한 시각 레퍼런스를 썸네일 대시보드로 보고, 클릭하면 Karina의 1차 분석과 디자인시스템 후보를 팝업으로 확인합니다.',
  },
  {
    id: 'design-dna',
    label: 'Design DNA',
    eyebrow: 'Agentic brand system',
    title: 'Design DNA',
    description: 'Chris Archive 60개에서 얻은 감각을 하나의 헤르메스 브랜드 언어로 압축하고, 첫 에셋 방향까지 연결합니다.',
  },
  {
    id: 'design-company-radar',
    label: 'Design Radar',
    eyebrow: 'Design learning watchlist',
    title: 'Design Company Radar',
    description: '국내외 디자인 회사와 조직을 Design DNA 학습 관점에서 비교하고, 공식 사이트와 디자인 근거를 함께 살펴봅니다.',
  },
  {
    id: 'report',
    label: 'Report',
    eyebrow: 'October 2026 · Personal AX report',
    title: 'Personal AX Report',
    description: 'Muyeol이 선택·검증한 논문을 바탕으로 AI, 디자인, AX 운영의 10월 리서치 해석을 읽습니다.',
  },
  {
    id: 'ax-cases',
    label: 'AX Cases',
    eyebrow: 'Weekly Korea / global AX case report',
    title: 'AX Cases · Weekly Report',
    description: '국내외에서 실제로 확인된 AX 사례를 중복 없이 읽고, 출처가 말하는 사실과 해석의 경계를 함께 확인합니다.',
  },
  {
    id: 'dissertation',
    label: 'Dissertation',
    eyebrow: 'Research concepts and evidence map',
    title: 'Dissertation',
    description: '두 Dissertation Idea와 관련 레퍼런스를 한 공간에서 읽고 비교합니다.',
  },
  {
    id: 'career',
    label: 'Career',
    eyebrow: 'Official-source opportunity watch',
    title: 'Career',
    description: '역할별 공식 상세에서 확인된 후보와, 추가 확인이 필요한 공식 채용 출처를 구분해 봅니다.',
  },
  {
    id: 'weekly',
    label: 'Weekly',
    eyebrow: 'Weekly research synthesis',
    title: 'Research Week Review',
    description: 'Yuna와 Go Youn-jung의 리서치 후보를 주간 지표, 공통 주제, 상위 후보로 압축해 이번 주의 판단 신호를 읽습니다.',
  },
]

const tabGroups: TabGroup[] = [
  {
    id: 'team',
    label: 'Team',
    eyebrow: 'Orchestration',
    tabIds: ['home'],
  },
  {
    id: 'personal-ax',
    label: 'Personal AX',
    eyebrow: 'OBD / Research / Visual / Report / AX Cases / Dissertation / Career',
    tabIds: ['obd', 'research', 'visuals', 'report', 'ax-cases', 'dissertation', 'career'],
  },
  {
    id: 'corporate-ax',
    label: 'Corporate AX',
    eyebrow: 'Archive / Design DNA / Design Radar',
    tabIds: ['chrisArchive', 'design-dna', 'design-company-radar'],
  },
  {
    id: 'weekly',
    label: 'Weekly',
    eyebrow: 'Research loop',
    tabIds: ['weekly'],
  },
]

function getTabGroupForTab(tabId: TabId) {
  return tabGroups.find((group) => group.tabIds.includes(tabId)) ?? tabGroups[0]
}

function getTabsForGroup(group: TabGroup) {
  return group.tabIds
    .map((tabId) => tabs.find((tab) => tab.id === tabId))
    .filter((tab): tab is Tab => Boolean(tab))
}

const metricPlaceholders = ['Primary signal', 'Open loops', 'Weekly check-in']
const listPlaceholders = ['Next handoff note', 'Recent validation slot', 'Reference card surface']
const researchLaneFilters = ['all', 'yuna', 'goyounjung', 'final'] as const

type AutomationLoopStatus = 'ok' | 'needs-check' | 'paused'
type AutomationLoop = {
  owner: string
  name: string
  rhythm: string
  nextRun: string
  status: AutomationLoopStatus
  delivery: string
  cost: string
  note: string
}

// Public-safe snapshot of enabled Hermes schedules, refreshed 2026-12-07 KST.
// It intentionally excludes scheduler IDs, private destinations, paths, and raw logs.
const automationLoops: AutomationLoop[] = [
  { owner: 'Karina', name: '아침 날씨·웜 노트', rhythm: '매일 09:00 KST', nextRun: '12/08 09:00 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '에이전트 실행', note: '하루를 짧고 다정하게 여는 브리핑' },
  { owner: 'Karina', name: '점심 웜 노트', rhythm: '매일 12:00 KST', nextRun: '12/07 12:00 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '에이전트 실행', note: '점심 무렵의 가벼운 리셋' },
  { owner: 'Karina', name: '저녁 웜 노트', rhythm: '매일 18:00 KST', nextRun: '12/07 18:00 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '에이전트 실행', note: '저녁의 부드러운 마감 메시지' },
  { owner: 'Karina', name: '밤 웜 노트', rhythm: '매일 22:00 KST', nextRun: '12/07 22:00 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '에이전트 실행', note: '회복과 정리를 돕는 짧은 인사' },
  { owner: 'Karina', name: '주간 웹앱 데이터 수량 점검', rhythm: '월 09:40 KST', nextRun: '12/14 09:40 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '검증 실행', note: '공개 데이터 수량과 빌드 상태를 점검' },
  { owner: 'Karina', name: '자동화 보드 주간 갱신', rhythm: '월 10:10 KST', nextRun: '12/14 10:10 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '빌드·배포', note: '활성 운영 루프의 공개 안전 현황 갱신' },
  { owner: 'Karina', name: '국내외 AX 사례 리포트', rhythm: '월·수·금 09:10 KST', nextRun: '12/09 09:10 KST', status: 'ok', delivery: '내부 핸드오프', cost: '리서치·배포', note: '국내·해외 AX 사례를 검증해 공개 후보로 연결' },
  { owner: 'Karina', name: 'AX 사례 주간 공개본 검증', rhythm: '월 10:25 KST', nextRun: '12/07 10:25 KST', status: 'ok', delivery: '내부 핸드오프', cost: '검증 실행', note: 'AX 사례 공개본을 독립적으로 검증' },
  { owner: 'Karina', name: '전문가 연결 상태 점검', rhythm: '5분마다', nextRun: '12/07 10:14 KST', status: 'ok', delivery: '내부 상태 점검', cost: '시스템 점검', note: '전문가 실행 환경의 연결 상태를 조용히 확인' },
  { owner: 'Yuna', name: 'AI/AX 직무 영향 리서치', rhythm: '수·금 09:15 KST', nextRun: '12/09 09:15 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '리서치 실행', note: '국내외 직무·산업 변화 신호 조사' },
  { owner: 'Yuna', name: '논문 아이디어 근거 리서치', rhythm: '매일 09:30 KST', nextRun: '12/08 09:30 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '리서치 실행', note: '교육과 학습자 지원에 맞는 검증 후보 선별' },
  { owner: 'GoYJ', name: '디자인 직무 영향 리서치', rhythm: '수·금 09:25 KST', nextRun: '12/09 09:25 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '리서치 실행', note: 'AI/AX와 디자인 역할 변화 해석' },
  { owner: 'GoYJ', name: 'UX·디자인 논문 근거 리서치', rhythm: '매일 09:40 KST', nextRun: '12/08 09:40 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '리서치 실행', note: 'UX·디자인 관점의 검증 후보 선별' },
  { owner: 'GoYJ', name: '디자인 기업 레이더', rhythm: '매일 10:05 KST', nextRun: '12/08 10:05 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '리서치 실행', note: '국내외 디자인 중심 기업의 새 신호를 확인' },
  { owner: 'GoYJ', name: '디자인 기업 레이더 검증·우선순위', rhythm: '월 10:20 KST', nextRun: '12/07 10:20 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '검증 실행', note: '공개 근거와 우선순위를 확인' },
  { owner: 'Son', name: 'AI/AX SNS 최종 요약', rhythm: '수·금 09:50 KST', nextRun: '12/09 09:50 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '에이전트 실행', note: '검증된 신호를 읽기 쉬운 시장 요약으로 정리' },
  { owner: 'Son', name: 'AI/AX 비즈니스 시장 변화', rhythm: '수·금 09:35 KST', nextRun: '12/09 09:35 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '리서치 실행', note: '리서치 결과를 시장 변화로 번역' },
  { owner: 'Son', name: 'Threads 검토용 초안', rhythm: '월·수·금 09:30 KST', nextRun: '12/09 09:30 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '에이전트 실행', note: 'AI·디자인·교육 관점의 검토용 초안 전달' },
  { owner: 'Son', name: 'Career 주간 전체 모니터링', rhythm: '월 08:00 KST', nextRun: '12/14 08:00 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '리서치·배포', note: '대학·기업·글로벌 공고를 보수적으로 확인' },
  { owner: 'Son', name: 'Career 국내·대학 사전 점검', rhythm: '월 07:30 KST', nextRun: '12/14 07:30 KST', status: 'ok', delivery: '내부 핸드오프', cost: '리서치 실행', note: '공개 전 공식 출처 기반의 국내 점검' },
  { owner: 'Son', name: 'Career 글로벌 A 사전 점검', rhythm: '월 07:40 KST', nextRun: '12/14 07:40 KST', status: 'ok', delivery: '내부 핸드오프', cost: '리서치 실행', note: '글로벌 대상군 A의 공식 공고 점검' },
  { owner: 'Son', name: 'Career 글로벌 B 사전 점검', rhythm: '월 07:50 KST', nextRun: '12/14 07:50 KST', status: 'ok', delivery: '내부 핸드오프', cost: '리서치 실행', note: '글로벌 대상군 B의 공식 공고 점검' },
  { owner: 'Faker', name: '논문 아이디어 shortlist 발행', rhythm: '월 10:15 KST', nextRun: '12/07 10:15 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '빌드·배포', note: '검증 승인된 후보만 공개 shortlist에 반영' },
  { owner: 'Faker', name: 'AI/AX job-shift 탭 통합', rhythm: '수·금 09:45 KST', nextRun: '12/09 09:45 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '에이전트 실행', note: '최근 실행 결과를 다음 통합 전 확인' },
  { owner: 'Faker', name: '논문 아이디어 shortlist 금요일 발행', rhythm: '금 10:45 KST', nextRun: '12/11 10:45 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '빌드·배포', note: '검증 승인된 후보만 주간 공개에 반영' },
  { owner: 'Faker', name: 'Career 공개 검증·발행', rhythm: '월 08:35 KST', nextRun: '12/14 08:35 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '빌드·배포', note: '안전한 주간 Career 데이터만 검증·발행' },
  { owner: 'Faker', name: 'Dissertation References 동기화', rhythm: '매일 10:10 KST', nextRun: '12/08 10:10 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '빌드·배포', note: '검증 완료된 References만 공개 보드에 동기화' },
  { owner: 'Muyeol', name: 'AI/AX job-shift 루프 검증', rhythm: '금 09:55 KST', nextRun: '12/11 09:55 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '검증 실행', note: '소스·리스크·구조를 주간 검증' },
  { owner: 'Muyeol', name: '논문 아이디어 shortlist 사전 검증', rhythm: '금 10:20 KST', nextRun: '12/11 10:20 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '검증 실행', note: '공개 전 근거와 안전 경계를 확인' },
  { owner: 'Muyeol', name: '주간 웹앱·Career 사전 검증', rhythm: '월 10:00 KST', nextRun: '12/14 10:00 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '검증 실행', note: '월요일 공개 전 데이터와 경계를 확인' },
  { owner: 'Muyeol', name: 'Dissertation References 핸드오프 검증', rhythm: '매일 09:50 KST', nextRun: '12/08 09:50 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '검증 실행', note: '공개 전 레퍼런스 근거와 전달 경계를 매일 확인' },
  { owner: 'Muyeol', name: 'AI 대체 직업 현황판 Top 100 갱신·검증', rhythm: '월 10:20 KST', nextRun: '12/07 10:20 KST', status: 'ok', delivery: '다이렉트 메시지', cost: '검증·배포', note: '직업 현황판의 근거와 공개 상태를 확인' },
]

const automationOwnerOrder = ['Karina', 'Yuna', 'GoYJ', 'Son', 'Faker', 'Muyeol']
const automationSummary = {
  active: automationLoops.length,
  healthy: automationLoops.filter((loop) => loop.status === 'ok').length,
  needsCheck: automationLoops.filter((loop) => loop.status === 'needs-check').length,
  paused: automationLoops.filter((loop) => loop.status === 'paused').length,
}

type TeamWorkingPrinciple = {
  title: string
  description: string
}

const teamWorkingPrinciples: TeamWorkingPrinciple[] = [
  { title: '질문에서 시작', description: 'Chris의 질문을 먼저 맥락과 판단 기준으로 정리합니다.' },
  { title: '역할을 나눠 검토', description: '리서치, 경험, 범위, 구현, 검증의 관점을 함께 사용합니다.' },
  { title: '근거를 남김', description: '결과는 읽을 수 있는 근거와 함께 다음 판단으로 이어집니다.' },
  { title: '공개 경계를 지킴', description: '공개 화면에는 역할과 원칙만 담고 내부 운영 정보는 남기지 않습니다.' },
]
const obdSubTabs: { id: ObdSubTabId; label: string; eyebrow: string; description: string }[] = [
  {
    id: 'about',
    label: 'About OBD',
    eyebrow: 'definition and Chris profile',
    description: 'OBD 루프가 무엇인지 쉽게 정의하고, Chris가 왜 이 관점으로 AI 시대의 경험과 비즈니스를 탐구하는지 설명합니다.',
  },
  {
    id: 'growth',
    label: 'Signal Loop',
    eyebrow: 'from source to judgment',
    description: '흩어진 자료를 모으고, 질문으로 바꾸고, 화면에 올린 뒤 검증해서 Chris의 다음 선택으로 되돌리는 쉬운 5단계입니다.',
  },
  {
    id: 'graph',
    label: 'Operating Map',
    eyebrow: 'team loop and evidence flow',
    description: 'Karina의 조율, 에이전트 실행, Muyeol 검증, Chris의 최종 판단이 어떻게 이어지는지 보여줍니다.',
  },
]

const designDnaCompressedClusters = [
  {
    group: 'Core DNA',
    title: '01. Protected Human Context',
    summary: 'Hermes는 사용자를 분석하거나 과시하지 않고, 사용자의 맥락을 보호하는 조용한 AI 레이어다.',
    signals: ['privacy', 'protected void', 'soft container', 'calm AI presence', 'user agency'],
    assetUse: 'Hermes Presence Mark, secure context window, memory object, AI mode surface',
    thumbnailSrc: '/assets/design-dna/thumbnails/protected-human-context-19x10.png',
  },
  {
    group: 'Core DNA',
    title: '02. Warm-Cool Intelligence',
    summary: '차가운 시스템 지성과 따뜻한 인간 온도가 한 화면 안에서 균형을 이룬다.',
    signals: ['cobalt intelligence', 'cyan sensing', 'coral warmth', 'muted yellow agency', 'charcoal base'],
    assetUse: 'core palette, state indicator, action signal, premium OS mode',
    thumbnailSrc: '/assets/design-dna/thumbnails/warm-cool-intelligence-19x10.png',
  },
  {
    group: 'Core DNA',
    title: '03. Quiet Signal Rhythm',
    summary: 'AI의 작동은 번쩍이는 효과가 아니라 점, 궤도, 숨쉬는 경계, 낮은 밀도의 리듬으로 표현된다.',
    signals: ['orbit', 'dot matrix', 'soft pulse', 'low-noise progress', 'pause/correct/hide'],
    assetUse: 'agent loop, voice state, processing motion, confidence indicator',
    thumbnailSrc: '/assets/design-dna/thumbnails/quiet-signal-rhythm-19x10.png',
  },
  {
    group: 'Expression Layer',
    title: '04. Tactile Optical Material',
    summary: 'glass, gel, cushion, lens는 AI를 차가운 기술이 아니라 손에 닿는 듯한 물성으로 낮춘다.',
    signals: ['frosted glass', 'soft gel', 'cushion surface', 'optical blur', 'halftone grain'],
    assetUse: 'hero object, dashboard card material, package surface, tactile brand object',
    thumbnailSrc: '/assets/design-dna/thumbnails/tactile-optical-material-19x10.png',
  },
  {
    group: 'Expression Layer',
    title: '05. Editorial Evidence System',
    summary: 'archive label, micro metadata, 큰 여백은 Chris의 디자인 판단을 신뢰 가능한 연구 기록물로 만든다.',
    signals: ['large negative space', 'micro metadata', 'specimen card', 'version marker', 'archive object'],
    assetUse: 'design-system cover, evidence card, brand guideline spread, archive chapter',
    thumbnailSrc: '/assets/design-dna/thumbnails/editorial-evidence-system-19x10.png',
  },
  {
    group: 'Asset Direction',
    title: '06. Soft Object / Presence Mark',
    summary: '아이콘보다 넓은 개념의 presence mark로 Hermes의 조용한 존재감을 먼저 고정한다.',
    signals: ['soft orb', 'open squircle', 'chromatic rim', 'inner void', 'gentle glow'],
    assetUse: 'first-generation asset, app icon family, package seal, loading/listening mark',
    thumbnailSrc: '/assets/design-dna/thumbnails/soft-object-presence-mark-19x10.png',
  },
]

const chrisArchiveExtractionCards = [
  {
    title: 'What Chris Archive gave us',
    copy: '60개 이미지는 예쁜 스타일 모음이 아니라 Chris가 반복적으로 끌린 판단 신호의 표본입니다. 여기서 부드러운 컨테이너, 상황을 배려하는 AI 태도, warm-cool balance, tactile material, orbit/dot rhythm, editorial archive language를 추출했습니다.',
  },
  {
    title: 'What we did not copy',
    copy: '레퍼런스의 브랜드명, 슬로건, 로고, 포스터 레이아웃, 특정 UI 문구는 시스템에 넣지 않았습니다. 시스템에 남긴 것은 색의 역할, 정보 밀도, 물성, 구도, 메타포 같은 추상 원칙입니다.',
  },
  {
    title: 'How it becomes a system',
    copy: 'Reference는 evidence가 되고, evidence는 repeated pattern이 되고, pattern은 compressed cluster가 됩니다. 이 클러스터가 헤르메스디자인시스템의 token, component, prompt package, critique checklist로 변환됩니다.',
  },
]

const designDnaVisualStyleAxes = [
  {
    label: '01',
    title: 'Monochrome Editorial Block',
    role: 'editorial crop / geometric poster surface',
  },
  {
    label: '02',
    title: 'Iridescent Chrome Surface',
    role: 'hero background / material mood surface',
  },
  {
    label: '03',
    title: 'Bitmap Stripe Rhythm',
    role: 'repeat pattern / energetic package texture',
  },
  {
    label: '04',
    title: 'Floral Signal Void',
    role: 'bold accent / emotional signal field',
  },
]

const designDnaPromptPackage = [
  {
    name: 'Hermes Presence Mark',
    prompt: 'Original Hermes presence mark, protected luminous soft orb or open squircle container, soft inner void, tactile gel-glass rim, warm-cool cobalt and coral signal balance, premium OS-native calm intelligence, no text, no logo imitation, no robot, no brain, no magic sparkle, no existing brand layout.',
    negative: 'readable text, third-party logo, exact app icon copy, neon cyberpunk, sharp chrome, aggressive glow, robot face, brain symbol',
  },
  {
    name: 'Ambient AI Dashboard Card',
    prompt: 'Original calm AI dashboard card for human context intelligence, frosted bento panels, dot-matrix soft metrics, low-noise micro charts, coral action signal inside mist-gray and cobalt system palette, spacious One UI-like hierarchy, user agency controls visible, no surveillance feeling, no KPI pressure.',
    negative: 'sales pressure dashboard, fake precision, intrusive monitoring, dense SaaS table, stock AI gradient, copied UI text, brand names',
  },
  {
    name: 'OBD Context Signal Field',
    prompt: 'Original onboard AI context field visual, orbital signal rhythm around a protected driver context zone, subtle cyan sensing lines, warm yellow agency cue, low amplitude motion-ready composition, calm safety-first interface object, premium automotive OS mood, no distraction, no speed/racing metaphor.',
    negative: 'busy HUD, aggressive racing UI, flashing alerts, surveillance camera, sci-fi cockpit cliché, excessive data density',
  },
  {
    name: 'Hermes Archive Cover',
    prompt: 'Original editorial archive cover for Hermes Design DNA, large negative space, tactile archive label, micro metadata, soft glass specimen object, charcoal and warm white base, quiet premium research document mood, Korean filename only as separate overlay if needed, no copied poster layout.',
    negative: 'third-party slogan, exact poster imitation, artist names, fake readable microcopy, magazine cover copy, noisy collage',
  },
  {
    name: 'Brand Package Label System',
    prompt: 'Original brand and package label system derived from Hermes Design DNA, rounded label geometry, protected central void, tactile paper-grain and soft glass accent, warm-cool signal stripe, micro version markers, premium shelf presence, adaptable to bottle box pouch can without copying any existing brand.',
    negative: 'Coca-Cola logo, known brand marks, exact bottle label copy, campaign slogan, literal reference replication, overdecorated gradients',
  },
]

function getInitialThemeMode(): ThemeMode {
  if (typeof window === 'undefined') return 'light'

  const savedTheme = window.localStorage.getItem('august-dashboard-theme')
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme

  return 'light'
}

type ResearchLaneFilter = (typeof researchLaneFilters)[number]

function getInitialResearchQuery() {
  if (typeof window === 'undefined') return ''

  return new URLSearchParams(window.location.search).get('q') ?? ''
}

function getInitialResearchLaneFilter(): ResearchLaneFilter {
  if (typeof window === 'undefined') return 'all'

  const lane = new URLSearchParams(window.location.search).get('lane')
  return researchLaneFilters.includes(lane as ResearchLaneFilter) ? (lane as ResearchLaneFilter) : 'all'
}

function getInitialMenuOpen() {
  if (typeof window === 'undefined') return true
  return window.matchMedia('(min-width: 561px)').matches
}

const profileCredentials: ProfileCredential[] = [
  {
    label: 'Current role',
    value: 'Samsung MX Senior UX Designer',
    detail: '미래 모바일 경험, One UI, 인간적인 AI UX를 탐구하는 제품/경험 디자이너',
  },
  {
    label: 'Previous role',
    value: 'LG BX Brand Designer',
    detail: '브랜드 경험과 시스템적 시각 언어를 다뤄온 BX 기반의 전략적 감각',
  },
  {
    label: 'Education',
    value: 'Brunel MA · Yonsei MS',
    detail: 'Design Strategy & Innovation, Design Intelligence 기반의 리서치/전략 역량',
  },
]

const profileLenses = [
  'UX / Brand / Design Strategy',
  'AI UX · 정서적 안정감 · 인간적인 인터랙션',
  'Research · Awards · IP · Mentoring',
  'Karina Hermes Agent Team이 만들어가는 OBD operating rhythm',
]

const sonQuestionSignals: SonQuestionSignal[] = [
  {
    question: 'Chris가 지금 어떤 역할로 판단하고 싶은가?',
    axis: 'Role ontology',
    answerSignal: '답변 안에서 UX, BX, AI UX, 전략, 교육, 리더십이 서로 어떤 관계로 묶이는지 봅니다.',
    scoringFormula: '역할 명료도 40% + 영역 연결성 35% + 다음 판단 언어 25%',
  },
  {
    question: '이 판단은 어디까지 공개 가능한가?',
    axis: 'Public-safe decision log',
    answerSignal: 'private 원문을 드러내지 않고도 남길 수 있는 결정, 근거 수준, 공개 가능한 표현을 분리합니다.',
    scoringFormula: '공개 가능성 35% + 근거 표시 35% + 민감정보 제거 30%',
  },
  {
    question: '답변이 어떤 산출물과 연결되는가?',
    axis: 'Artifact relationship',
    answerSignal: '말로 끝나는 답인지, 카드·그래프·리서치 보드·디자인 프롬프트 같은 화면 산출물로 이어지는지 확인합니다.',
    scoringFormula: '산출물 연결 40% + 재사용 가능성 30% + 화면화 난이도 역점수 30%',
  },
  {
    question: 'Karina와 팀에게 어디까지 맡길 수 있는가?',
    axis: 'Delegation boundary',
    answerSignal: 'Chris가 직접 결정해야 하는 부분과 에이전트가 실행해도 되는 부분이 얼마나 분명한지 읽습니다.',
    scoringFormula: '결정권 분리 40% + 담당자 명확성 35% + 블로커 가시성 25%',
  },
  {
    question: '이 방향을 누가 받아들이고 어떻게 통제하는가?',
    axis: 'Control & adoption map',
    answerSignal: '사용자, 팀, 조직, 외부 공개 맥락에서 누가 이해하고 승인해야 하는지의 흐름을 잡습니다.',
    scoringFormula: '통제 지점 35% + 채택 대상 35% + 설명 가능성 30%',
  },
  {
    question: '이 판단은 검증 가능한가?',
    axis: 'Evaluation validity',
    answerSignal: '좋아 보이는 해석인지, 실제 근거·QA·다음 실험으로 확인 가능한 판단인지 구분합니다.',
    scoringFormula: '검증 가능성 40% + 반증 가능성 30% + 다음 액션 선명도 30%',
  },
]

const agentProfiles: AgentProfile[] = [
  {
    name: 'Karina',
    title: 'Coordination Lead · CDO Partner',
    faceSrc: publicAssetPath('/assets/team/karina_profile.jpg'),
    summary: 'Chris의 요청을 제품 언어와 실행 순서로 정리하고, Agent Team 전체의 우선순위와 handoff를 조율합니다.',
    handoff: '최종 응답은 Karina가 하나의 명확한 synthesis로 묶어 Chris에게 돌려주는 역할입니다.',
  },
  {
    name: 'Yuna',
    title: 'Research Intelligence',
    faceSrc: publicAssetPath('/assets/team/yuna_profile.jpg'),
    summary: '논문, 시장, 레퍼런스, 지식 탐색을 맡아 AI UX와 OBD 판단에 필요한 근거를 수집합니다.',
    handoff: 'Faker나 Son이 실행 방향을 잡을 수 있도록 핵심 signal과 source 맥락을 넘깁니다.',
  },
  {
    name: 'Go Youn-jung',
    title: 'Visual / Experience Muse',
    faceSrc: publicAssetPath('/assets/team/goyounjung_profile.jpg'),
    summary: '홈 비주얼, 정서적 톤, 브랜드 감각을 통해 따뜻하고 인간적인 AI UX의 분위기를 구체화합니다.',
    handoff: '승인된 still과 turntable은 public-safe manifest를 통해 Home Visual Archive에 반영됩니다.',
  },
  {
    name: 'Son',
    title: 'Scope / Priority Strategist',
    faceSrc: sonProfileImageSrc,
    summary: '범위, 수용 기준, 프로젝트 순서를 정리해 팀이 작은 단위로 끝까지 완료할 수 있게 합니다.',
    handoff: '속도와 품질 사이의 선택지를 분명하게 나누고 다음 실행 단위를 제안합니다.',
  },
  {
    name: 'Faker',
    title: 'Coding / Automation Builder',
    faceSrc: publicAssetPath('/assets/team/faker_profile.jpg'),
    summary: '프로토타입, 스크립트, 웹 대시보드, GitHub Pages 배포처럼 실제 작동하는 산출물을 구현합니다.',
    handoff: '빌드, lint, manifest readback, Pages smoke처럼 실행 근거를 남겨 Karina가 신뢰 있게 종합할 수 있게 합니다.',
  },
  {
    name: 'Muyeol',
    title: 'QA / Risk Validation',
    faceSrc: publicAssetPath('/assets/team/muyeol_profile.jpg'),
    summary: '보안, 프라이버시, public-safe 경계, 최종 품질 리스크를 검토하는 validation 담당입니다.',
    handoff: '비밀값 노출, private source leakage, UI/데이터 불일치를 점검한 뒤 final go/no-go를 제공합니다.',
  },
]

const teamPixelOfficeAgents = createTeamPixelOfficeAgents()

const architectureScreens: ArchitectureScreen[] = [
  {
    number: '01',
    title: 'Command Loop',
    role: '사용자가 처음 보는 운영 루프 화면',
    lead: 'Chris의 지시가 Karina 조율, Agent Team 실행, Muyeol 검증을 거쳐 다시 Chris에게 돌아오는 한 바퀴를 먼저 보여줍니다.',
    rhythm: ['Chris Order', 'Karina Framing', 'Agent Team Execution', 'Muyeol Validation', 'Karina Synthesis'],
    focus: ['현재 루프 상태', '팀 handoff', '오늘의 안전한 요약'],
  },
  {
    number: '02',
    title: 'Data Contract',
    role: '개발/QA가 보는 public-safe 데이터 계약 화면',
    lead: '화면에 들어오는 모든 Markdown/JSON 후보가 safe source, validator, generated manifest를 통과했는지 확인하는 두 번째 장입니다.',
    rhythm: ['External Safe Source', 'Shared Validator', 'JSON Schema', 'Public Manifest', 'Read-only Preview'],
    focus: ['schema contract', 'secret-like gate', 'Muyeol QA handoff'],
  },
]

const productBranches: ArchitectureBranch[] = [
  {
    title: 'Team',
    intent: '기본 진입점 · Karina 중심 실행 루프',
    children: ['Task Completion Loop', 'Agent Role Cards', 'Active Handoffs', 'Blockers'],
  },
  {
    title: 'OBD Map',
    intent: '신호가 판단으로 돌아오는 운영 지도',
    children: ['Signal Loop', 'Operating Map', 'Evidence Flow', 'Muyeol Validation'],
  },
  {
    title: 'Research',
    intent: '논문/자료/인사이트 루프',
    children: ['Search', 'Paper Library', 'Insight Notes', 'Karina Synthesis'],
  },
  {
    title: 'Visual Archive',
    intent: '승인된 홈 비주얼 누적 아카이브',
    children: ['Oldest-first Stills', 'Turntable Detail', 'Visual Manifest', 'Public-safe Assets'],
  },
  {
    title: 'Design DNA',
    intent: '개인 취향을 agentic brand/package system으로 변환',
    children: ['About Design DNA', 'Chris Design Archive', 'Agentic Brand & Package System', 'Human Approval Gates'],
  },
  {
    title: 'Muyeol Report',
    intent: 'QA/리스크/권고 리포트',
    children: ['Weekly Report', 'Monthly Report', 'Risk Categories', 'Recommendations'],
  },
]

const dataBranches: ArchitectureBranch[] = [
  {
    title: '/data/team',
    intent: '기본 홈의 에이전트 역할과 handoff',
    children: ['agents.md', 'orchestration.md', 'handoffs.md'],
  },
  {
    title: '/data/obd',
    intent: '운영 지도와 판단 루프 로컬 기록',
    children: ['signal-loop.md', 'operating-map.md', 'patterns.json'],
  },
  {
    title: '/public/data/home-visual-set.json',
    intent: 'Visual Archive 공개 안전 manifest',
    children: ['items[].still', 'items[].turntable', 'sourcePolicy'],
  },
  {
    title: 'Design DNA · private source boundary',
    intent: '공개 화면에는 안전한 요약만 연결하는 비공개 작업 영역',
    children: ['승인 전 원본', '브랜드 탐색', '프롬프트 실험', '평가 기록'],
  },
  {
    title: '/data/research',
    intent: 'Markdown-first research library',
    children: ['papers/*.md', 'notes/*.md', 'index.json'],
  },
  {
    title: '/data/reports/muyeol',
    intent: '검증 리포트',
    children: ['weekly/YYYY-Www.md', 'monthly/YYYY-MM.md', 'risk-index.json'],
  },
]

function MetricStrip() {
  return (
    <div className="metric-strip" aria-label="Dashboard metric placeholders">
      {metricPlaceholders.map((label) => (
        <article className="metric-card" key={label}>
          <p className="card-kicker">Placeholder</p>
          <div className="metric-value" aria-hidden="true" />
          <h3>{label}</h3>
          <p>Static visual slot for future local-only dashboard data.</p>
        </article>
      ))}
    </div>
  )
}

function ArchitectureSpreadPanel() {
  return (
    <section className="screen-spread" aria-label="Two screen composition proposal">
      {architectureScreens.map((screen) => (
        <article className="screen-card" key={screen.number}>
          <div className="screen-card-topline">
            <span>{screen.number}</span>
            <p>{screen.role}</p>
          </div>

          <div className="screen-card-copy">
            <p className="card-kicker">Two-screen composition</p>
            <h3>{screen.title}</h3>
            <p>{screen.lead}</p>
          </div>

          <div className="loop-strip" aria-label={`${screen.title} rhythm`}>
            {screen.rhythm.map((step, index) => (
              <div className="loop-step" key={step}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{step}</strong>
              </div>
            ))}
          </div>

          <div className="focus-row" aria-label={`${screen.title} focus points`}>
            {screen.focus.map((item) => (
              <span className="focus-chip" key={item}>{item}</span>
            ))}
          </div>
        </article>
      ))}
    </section>
  )
}

const sonWeeklyQuestionGroups = [
  {
    week: '2026-W29 · Jul 15–19',
    theme: '신뢰 신호·위임 경계·조직 설득 언어',
    signal: 'Son 질문 10개',
    questions: [
      '제품이나 서비스의 UX가 “편하다”를 넘어서 사용자가 계속 신뢰하거나 다시 찾게 만드는 가치는 무엇일까요?',
      'AI 에이전트는 사용자의 일을 대신해주는 것과 사용자가 스스로 판단하기 쉽게 도와주는 것 사이에서 어떤 균형이 더 오래가는 차별화일까요?',
      '브랜드 경험에서 어떤 UX 신호가 “믿을 만하다”는 느낌을 만들까요? 접근성, 투명성, 통제감, 책임 있는 운영 중 하나만 고른다면요?',
      '팀에서 AI를 더 많이 쓴다면, 어떤 판단만큼은 AI에 넘기지 않고 조직이나 디자이너의 기준으로 남겨야 할까요?',
      'AI 디자인 산출이 빨라질수록 팀이 가장 먼저 함께 세워야 할 검토 기준 하나는 무엇일까요?',
      'AI 프로토타이핑이 빨라질수록 어떤 UX/design 역량이 오히려 더 비즈니스 가치로 보일까요?',
      'AI 제품에서 사용자가 “믿을 만하다”고 느끼게 만드는 UX 신호를 하나만 고른다면 무엇일까요?',
      'GenAI가 시간을 줄여준 다음, 어떤 판단이나 협업 품질까지 좋아져야 더 오래가는 가치로 이어질까요?',
      '사용자가 자동화에 맡기는 부분과 직접 계획·기준·수정권을 잡는 부분을 어떻게 나눌 때 더 안심하고 다시 선택할 수 있을까요?',
      'UX/브랜드 개선안을 조직에 설득해야 한다면 “더 좋아 보인다”를 채택, 신뢰, 참여, 추천, 지불의사 중 어떤 지표로 바꾸는 게 설득력 있을까요?',
    ],
  },
  {
    week: '2026-W30 · Jul 20–26',
    theme: '역할 온톨로지·공개 안전·에이전트 신뢰 구조',
    signal: 'Son 질문 14개',
    questions: [
      '좋은 AI 경험의 기준은 정확한 답변, 빠른 자동화, 사용자의 판단 가능성 중 어디에 더 가까울까요?',
      'AI가 만든 제품이나 콘텐츠가 새로워 보이더라도, 어떤 브랜드 신호나 가치 교환이 있어야 사용자가 안심하고 다시 선택할까요?',
      'Hermes를 쓰면서 “AI가 일을 대신했다”보다 “내 판단이 더 선명해졌다”고 느낀 장면에서는 무엇이 달라졌나요?',
      'Hermes 사용 경험을 제품이나 콘텐츠로 설명한다면 시간 절약, 판단 품질, 역할 분업, 기록이 쌓이는 지식 자산 중 어떤 약속이 가장 믿을 만한 가치 제안일까요?',
      '좋은 AI 개인화에서 “편해서 계속 쓰게 되는 것”과 “내가 통제권을 갖고 있다고 느끼는 것” 중 무엇을 먼저 신뢰 기준으로 잡아야 할까요?',
      '접근성이나 브랜드 커뮤니티처럼 바로 매출 기능처럼 보이지 않는 UX 품질을 채택, 브랜드 신뢰, 생태계 락인 중 어떤 언어로 먼저 번역해야 할까요?',
      'AI/UX 아이디어를 “기능”이 아니라 사용자의 작업 상태·판단 지점·아티팩트 관계를 보존하는 구조로 다시 그린다면 핵심 객체와 관계는 무엇일까요?',
      '그 구조가 사업적으로 가치 있으려면 사용자가 어떤 이유로 계속 쓰거나 비용을 지불해야 할까요? 신뢰, 전환비용, 조직 우선순위, 브랜드 차별성 중 하나로 설명한다면요?',
      '좋은 AI 에이전트의 핵심 객체는 무엇일까요? 행동, 예상 결과, 위험, 사용자 허락, 되돌리기, 책임 주체 중 어떤 관계가 화면에 보여야 신뢰가 생길까요?',
      '그 구조가 사업적으로 가치 있으려면 사용자는 왜 계속 위임하거나 비용을 지불해야 할까요? 신뢰, 리스크 감소, 조직 승인, 브랜드 차별성 중 하나라면요?',
      '에이전트 서비스를 설계할 때 기능보다 권한·충성 의무·이해상충·철회 가능성 같은 신뢰 관계를 먼저 정의해야 할까요?',
      '그 신뢰 구조가 사업적으로 가치 있으려면 고객은 빠른 실행, 리스크 감소, 조직 승인, 브랜드 신뢰 중 무엇에 비용을 지불할까요?',
      'AI 에이전트를 가치 교환 구조로 그린다면 “무엇을 해줄 것인가”보다 “언제 개입하고, 언제 멈추며, 무엇은 절대 하지 않을 것인가”를 어떻게 정의해야 할까요?',
      '그 경계 설계가 사업적으로 가치 있으려면 사용자는 빠른 자동화, 위임 신뢰, 조직 승인, 브랜드 안전감 중 무엇에 더 안심하고 비용을 지불할까요?',
    ],
  },
  {
    week: '2026-W31 · Jul 27–Aug 2',
    theme: '제어권·협업형 에이전트·AI Design Quality OS',
    signal: 'Son 질문 11개',
    questions: [
      'AI 제품을 기능이 아니라 가치 교환 구조로 그린다면 AI가 무엇을 판단하는지와 사용자가 어디서 제어·수정·이의제기할 수 있는지를 어떻게 배치해야 할까요?',
      '창작/협업 AI에서 고객이 비용을 지불할 이유는 더 많은 자동 생성일까요, 아니면 팀이 안심하고 반복 사용할 수 있는 운영 품질일까요?',
      'AI가 맡을 역할, 사람이 끝까지 책임져야 할 판단, 사용자가 직접 통제할 지점을 어떻게 나눠야 할까요?',
      'AI UX 품질을 경영진에게 설명한다면 생성 결과의 멋짐보다 어떤 평가 축을 먼저 제시해야 할까요?',
      'AI가 자동 실행할 단계, 사용자가 개입해야 할 단계, 오류가 났을 때 회복해야 할 단계를 어떻게 나눠야 할까요?',
      '그 구조가 사업적으로 가치 있으려면 고객이나 조직은 브랜드 신뢰, 리스크 감소, 조직 승인, 생태계 일관성 중 무엇에 더 안심하고 위임할까요?',
      'LLM으로 빠르게 시뮬레이션할 것, 반드시 실제 사람에게 검증할 것, 불확실하면 멈춰야 할 것을 어떻게 나눠야 할까요?',
      'UX 품질을 경영진이나 고객 언어로 번역한다면 추천/NPS, 재사용, 브랜드 신뢰, 위험 감소, 학습 품질 중 무엇이 가장 설득력 있을까요?',
      'AX 시장에서 고객이 실제로 비용을 지불하는 대상이 AI 도구가 아니라 역할·검수·교육·가격 모델 재설계라면 UX/design 리더가 가장 먼저 소유해야 할 기준은 무엇일까요?',
      'AI Design Quality OS 같은 제안을 만든다면 첫 고객은 누구로 잡는 게 가장 자연스럽고, 그들이 돈을 내는 이유는 무엇일까요?',
      'AI Design Quality OS를 가장 작게 유료로 검증한다면 1회 진단, 팀 워크숍, 품질 체크리스트, 포트폴리오/브랜드 리뷰 중 무엇을 팔아볼 수 있을까요?',
    ],
  },
  {
    week: '2026-W32 · Aug 3–9',
    theme: '검증 실험·내부 QA·유관부서 협의 산출물',
    signal: 'Son 질문 6개',
    questions: [
      '최소 유료 검증 패키지를 실제 제안으로 만든다면 “성공했다”고 볼 첫 증거는 고객 지불, 의사결정 기준 사용, 반복 요청, 브랜드 신뢰 기준 채택 중 무엇일까요?',
      'AI Design Quality OS를 7일 안에 아주 작게 검증한다면 누구에게 무엇을 보여주고 어떤 반응을 성공 신호로 봐야 할까요?',
      'AI Design Quality OS를 7일 안에 검증한다면 어떤 고객·가치 신호 조합을 먼저 봐야 할까요?',
      '디자인팀 내부 QA → 내부 검증 → 유관부서 협의 흐름에서 첫 QA 기준을 하나만 고른다면 무엇을 가장 먼저 세워야 할까요?',
      '디자인팀 내부 QA가 가장 먼저 증명해야 할 가치는 의사결정 속도, 브랜드 신뢰, 사용자 통제감, 운영 비용 절감 중 무엇일까요?',
      'QA 가치축을 실제 산출물로 바꾼다면 의사결정 요청서, 톤앤매너·금지선 체크표, 사용자 통제 지점 맵, 반복 QA 체크리스트 중 무엇을 먼저 1장으로 만들어야 할까요?',
    ],
  },
  {
    week: '2026-W33 · Aug 10–16',
    theme: '협의 기록·AX 제품화·조직 학습 자산화',
    signal: 'Son 질문 7개',
    questions: [
      '유관부서와 협의할 때 문서의 맨 위에 무엇을 놓아야 회의가 실행으로 바뀔까요?',
      '회의가 끝난 뒤 어떤 기록을 남겨야 다음 QA/협의가 더 똑똑해질까요?',
      'AX를 AI 도구 도입이 아니라 조직의 일 구조 재설계로 본다면 가장 먼저 제품화해야 할 약속은 무엇일까요?',
      '조직의 일 구조 재설계를 실제 고객에게 팔 수 있는 제안으로 만든다면 첫 구매 이유는 무엇이어야 할까요?',
      '조직 학습 자산화 → 실무자 재작업 감소를 고객에게 증명할 때 가장 먼저 보여줘야 할 증거는 무엇일까요?',
      '조직 학습 자산화 서비스의 첫 타깃 고객은 디자인 리더, 실무 PM·기획자, 브랜드/품질 책임자, HR·교육 책임자 중 누구일까요?',
      '조직 학습 자산화를 작은 패키지로 만든다면 진단 워크숍, 운영 플레이북, 템플릿/시스템 세팅, 팀 코칭/교육 중 어떤 형태가 적절할까요?',
    ],
  },
  {
    week: '2026-W34 · Aug 19–20',
    theme: '팀 코칭/교육·성과 약속·조직 자산',
    signal: 'Son 질문 2개',
    questions: [
      '팀 코칭/교육이 끝난 뒤 고객 조직에 반드시 남아야 할 자산은 공통 판단 언어, 검수·승인 루프, 업무 재설계 지도, 성장 증거 중 무엇일까요?',
      '팀 코칭/교육 패키지를 돈을 낼 만큼 명확한 약속으로 만든다면 결정 속도, 검수 품질, 재작업 감소, 학습 자산 중 무엇을 가장 앞에 세워야 할까요?',
    ],
  },
]

const chrisGrowthGraphPoints = [
  {
    id: 'role-ontology',
    time: 'Jul 20–21',
    growth: 22,
    x: 6,
    y: 65,
    metric: '2 Son questions',
    question: 'Hermes 팀의 역할이 나뉘면서 Chris가 직접 더 잘하게 된 판단은 무엇인가요?',
    label: 'Role ontology',
    detail: '이 점은 Chris의 체감 성장 점수가 아니라 Son 질문 로그의 구조화 단계입니다. Son은 AI 팀 소개보다 역할 → 맡기는 일 → Chris가 책임지는 판단을 먼저 정리했습니다.',
  },
  {
    id: 'public-decision-log',
    time: 'Jul 22–23',
    growth: 27,
    x: 24,
    y: 61,
    metric: '2 decision frames',
    question: '공개해도 되는 학습과 공개하지 말아야 할 내부 맥락은 각각 무엇인가요?',
    label: 'Public-safe decision log',
    detail: 'Son의 실제 질문은 상황을 추상화하고, 공개 가능한 학습과 숨겨야 할 내부 맥락을 나누는 쪽으로 이동했습니다. 그래서 상승폭은 “성장 체감”이 아니라 공개 안전 구조가 한 단계 선명해진 정도만 표시합니다.',
  },
  {
    id: 'artifact-relationship',
    time: 'Jul 23',
    growth: 31,
    x: 42,
    y: 58,
    metric: 'work-state map',
    question: '기능명이 아니라 작업 상태, 판단 지점, 아티팩트 관계로 다시 그린다면 무엇을 보존해야 하나요?',
    label: 'Artifact relationship',
    detail: 'OBD를 기능 목록이 아니라 work state → judgment point → artifact relationship → reason to return으로 보는 단계입니다. 그래프는 개인 성취 곡선보다 질문 체계가 조금 더 다층화된 흐름으로 낮춰 그렸습니다.',
  },
  {
    id: 'delegation-boundary',
    time: 'Jul 24–26',
    growth: 35,
    x: 60,
    y: 54,
    metric: '3 trust frames',
    question: '행동, 예상 결과, 위험, 사용자 허락, 되돌리기, 책임 주체 중 무엇을 연결해야 하나요?',
    label: 'Delegation boundary',
    detail: 'Son 질문은 위임 행동, 위험, 회복 경로, 권한, 멈춤 조건, 금지 행동을 묶었습니다. 이 단계도 “Chris가 크게 성장했다”가 아니라 위임을 안전하게 설명하는 기준이 조금 더 촘촘해진 상태입니다.',
  },
  {
    id: 'control-adoption',
    time: 'Jul 27–29',
    growth: 39,
    x: 78,
    y: 50,
    metric: '3 control maps',
    question: 'AI 판단 지점과 사용자의 제어·수정·이의제기/중단 지점을 어떻게 나눌 것인가요?',
    label: 'Control and adoption map',
    detail: '사용자 제어, 수정 가능 지점, 중단/이의제기 경로, 인간 책임, 조직 승인 신호가 연결됩니다. y축은 체감 성장값이 아니라 Son이 본 OBD 질문의 구조화 밀도입니다.',
  },
  {
    id: 'evaluation-validity',
    time: 'Jul 30',
    growth: 43,
    x: 94,
    y: 46,
    metric: 'validity boundary',
    question: 'LLM/AI로 빠르게 시뮬레이션할 것, 실제 사람에게 검증할 것, 불확실하면 멈춰야 할 것은 무엇인가요?',
    label: 'Evaluation validity',
    detail: '마지막 점은 빠른 합성 평가 / 실제 인간 검증 / 불확실성 표시 / 멈춤 기준 / 책임 주체입니다. 그래서 숫자는 높게 뛰는 성장 점수가 아니라, 검증 질문까지 도달한 구조화 체크포인트로 낮췄습니다.',
  },
]

function ChrisGrowthGraphPanel() {
  const [activePointId, setActivePointId] = useState(chrisGrowthGraphPoints.at(-1)?.id ?? '')
  const activePoint = chrisGrowthGraphPoints.find((point) => point.id === activePointId) ?? chrisGrowthGraphPoints.at(-1)!
  const polylinePoints = chrisGrowthGraphPoints.map((point) => `${point.x},${point.y}`).join(' ')
  const toGraphLayerTop = (y: number) => `${(y / 86) * 100}%`

  return (
    <section className="content-card chris-growth-graph-card" aria-label="Son questions and OBD structure graph">
      <div className="growth-graph-copy">
        <div className="growth-title-row">
          <img src={sonProfileImageSrc} alt="Son profile" loading="eager" decoding="async" width="52" height="52" />
          <div>
            <p className="card-kicker">Son’s strategic questions · OBD operating map</p>
            <h3>질문이 쌓일수록, OBD는 더 선명한 운영 언어가 됩니다</h3>
          </div>
        </div>
        <p>
          Son의 질문은 Chris의 변화를 점수로 단정하지 않습니다. 대신 2026년 7월 15일부터 8월 20일까지 실제 source-flow에 기록된 50개 성장 질문을 따라, 신뢰 신호에서 위임 경계, 제어권, 검증 기준, AX 제품화, 조직 학습 자산화까지 OBD가 어떤 운영 언어로 정리되어 왔는지 보여줍니다. 선은 의도적으로 완만하게 두어 “급격한 성장”보다 “질문 체계가 조금씩 선명해지는 과정”으로 읽히게 했습니다.
        </p>
        <div className="growth-data-strip" aria-label="Son growth loop data summary">
          <span>50 Son source-log questions</span>
          <span>6 weekly groups</span>
          <span>actual Son DM archive</span>
          <span>10 Muyeol guardrails</span>
        </div>
      </div>

      <div className="growth-graph-stage" aria-label="Interactive graph with Son question structure on y axis and actual log flow on x axis">
        <svg className="growth-graph-svg" viewBox="0 0 100 86" preserveAspectRatio="none" role="img" aria-label="OBD structure graph: actual Son logs move left to right and structure level rises gently">
          <line className="growth-axis growth-axis-y" x1="5" y1="78" x2="5" y2="10" />
          <line className="growth-axis growth-axis-x" x1="5" y1="78" x2="97" y2="78" />
          <polyline className="growth-line-shadow" points={polylinePoints} />
          <polyline className="growth-line" points={polylinePoints} />
          {chrisGrowthGraphPoints.map((point) => (
            <g key={point.id}>
              <line className="growth-guide" x1={point.x} y1={point.y} x2={point.x} y2="78" />
            </g>
          ))}
        </svg>

        <div className="growth-axis-label-layer" aria-hidden="true">
          <span className="growth-axis-label y">질문 구조화</span>
          <span className="growth-axis-label x">Son 실제 로그 흐름</span>
        </div>

        <div className="growth-dot-layer" aria-hidden="true">
          {chrisGrowthGraphPoints.map((point) => (
            <span
              className={point.id === activePoint.id ? 'growth-dot active' : 'growth-dot'}
              key={`growth-dot-${point.id}`}
              style={{ left: `${point.x}%`, top: toGraphLayerTop(point.y) }}
            />
          ))}
        </div>

        <div className="growth-point-layer" aria-label="Interactive OBD structure milestones">
          {chrisGrowthGraphPoints.map((point) => (
            <button
              key={point.id}
              type="button"
              className={point.id === activePoint.id ? 'growth-point active' : 'growth-point'}
              style={{ left: `${point.x}%`, top: toGraphLayerTop(point.y) }}
              onClick={() => setActivePointId(point.id)}
              onMouseEnter={() => setActivePointId(point.id)}
              onFocus={() => setActivePointId(point.id)}
              aria-pressed={point.id === activePoint.id}
            >
              <span>{point.time}</span>
              <strong>{point.label}</strong>
              <em>{point.metric}</em>
            </button>
          ))}
        </div>
      </div>

      <aside className="growth-question-panel" aria-live="polite">
        <p className="card-kicker">Active Son question</p>
        <h4>{activePoint.question}</h4>
        <p>{activePoint.detail}</p>
        <span>{activePoint.metric} · structure checkpoint {activePoint.growth}</span>
      </aside>

      <div className="son-weekly-question-card" aria-label="Weekly Son question list">
        <div className="son-weekly-question-header">
          <img src={sonProfileImageSrc} alt="Son profile" loading="lazy" decoding="async" width="44" height="44" />
          <div>
            <p className="card-kicker">Son weekly question archive</p>
            <h4>Son이 실제로 던졌던 주요 질문들</h4>
            <p>Son의 source-flow 로그에 남은 실제 질문들을 주 단위로 묶어 스크롤하면서 볼 수 있게 확장했습니다.</p>
          </div>
        </div>
        <div className="son-weekly-question-scroll" role="list">
          {sonWeeklyQuestionGroups.map((group) => (
            <article className="son-weekly-question-group" key={group.week} role="listitem">
              <div className="son-weekly-question-meta">
                <span>{group.week}</span>
                <em>{group.signal}</em>
              </div>
              <h5>{group.theme}</h5>
              <ol>
                {group.questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function ChrisIntroPanel() {
  return (
    <div className="intro-grid" aria-label="Chris introduction slide">
      <article className="content-card intro-hero-card">
        <p className="card-kicker">OBD loop definition</p>
        <h3>OBD 루프는 자료를 결정 가능한 의미로 바꾸는 반복 구조입니다</h3>
        <p>
          OBD는 Ontology Business Design의 약자입니다. 쉽게 말해 흩어진 논문, 이미지, 작업 기록을 그냥 쌓아두지 않고,
          “무엇이 중요하고, 왜 중요하며, 다음에 무엇을 선택해야 하는가”로 정리해 다시 실행으로 돌려보내는 방식입니다.
        </p>
        <div className="team-loop-steps" aria-label="OBD loop definition sequence">
          {['자료 수집', '질문 정리', '의미 추출', '화면화', '근거 확인', '다음 선택'].map((step, index) => (
            <span key={step}>{String(index + 1).padStart(2, '0')} · {step}</span>
          ))}
        </div>
      </article>

      <figure className="content-card obd-definition-image-card">
        <img
          src={publicAssetPath('/assets/obd/obd-definition-threshold.jpg')}
          alt="Dark abstract threshold landscape for OBD definition"
          width="1280"
          height="674"
          loading="eager"
          decoding="async"
        />
      </figure>

      <article className="content-card profile-statement-card profile-why-card">
        <p className="card-kicker">Why this loop exists</p>
        <h3>OBD는 크리스가 이미 갖고 있는 직함이 아니라, Karina Hermes Agent Team이 함께 만들어가는 역할입니다</h3>
        <p>
          크리스는 AI UX, One UI, 브랜드, 리서치, 디자인 전략을 동시에 다룹니다. 그래서 자료가 많아질수록 단순한 저장소만으로는
          방향을 잡기 어렵습니다. OBD 루프는 Karina Hermes Agent Team이 그 복잡한 자료를 크리스의 질문, 판단 기준, 화면 언어, 실행 순서로 계속 번역하기 위해 만들어졌습니다.
        </p>
        <p>
          이 루프 안에서 Chris는 마지막 결정을 내리는 사람이고, Karina와 Agent Team은 자료를 정리하고 검증 가능한 형태로 되돌려주는 운영 체계입니다.
          즉 OBD 루프는 크리스를 이미 완성된 OBD로 규정하는 것이 아니라, 크리스가 더 빠르고 선명하게 판단하며 점점 OBD로 성장하도록 만드는 작업 리듬입니다.
        </p>
      </article>

      <article className="content-card profile-statement-card profile-chris-card">
        <div className="profile-chris-layout">
          <img
            className="profile-chris-image"
            src={publicAssetPath('/assets/team/chris_profile.png')}
            alt="AI portrait of Chris Park"
            width="512"
            height="512"
            loading="eager"
            decoding="async"
          />
          <div className="profile-chris-copy">
            <p className="card-kicker">Chris profile</p>
            <h3>Karina Hermes Agent Team은 크리스가 OBD로 작동할 수 있는 환경을 만듭니다</h3>
            <p>
              크리스(Chris)는 UX, 브랜드, 디자인 전략을 연결해 사람이 이해하고 신뢰할 수 있는 AI 경험을 탐구합니다.
              Karina Hermes Agent Team은 그 탐구가 흩어지지 않도록 자료를 정리하고, 질문을 세우고, 근거를 검증해
              크리스가 Ontology Business Designer처럼 판단하고 실행할 수 있는 구조를 만들어줍니다.
            </p>
          </div>
        </div>
      </article>

      <ChrisGrowthGraphPanel />

      <article className="content-card son-question-formula-card">
        <p className="card-kicker">Son question analysis · public-safe formula</p>
        <h3>손의 질문은 Chris의 답변을 6개 판단 신호로 바꿔 그래프에 올립니다</h3>
        <p>
          아래 계산식은 실제 답변 원문을 노출하는 수식이 아니라, Son이 답변에서 어떤 신호를 읽고 OBD 그래프 축으로 환산했는지 보여주는
          공개 가능한 scoring rule입니다. 각 축은 0–5점으로 정규화하고, 최종 그래프에는 축별 평균 신뢰도만 표시합니다.
        </p>
        <div className="son-formula-summary" aria-label="Son score normalization formula">
          <strong>axis score</strong>
          <span>= Σ(answer signal × weight) ÷ available evidence</span>
        </div>
        <div className="son-question-signal-grid" aria-label="Son questions and graph scoring formulas">
          {sonQuestionSignals.map((signal, index) => (
            <section className="son-question-signal" key={signal.axis}>
              <span className="son-question-number">Q{String(index + 1).padStart(2, '0')}</span>
              <div>
                <p className="son-question-text">{signal.question}</p>
                <h4>{signal.axis}</h4>
                <p>{signal.answerSignal}</p>
                <code>{signal.scoringFormula}</code>
              </div>
            </section>
          ))}
        </div>
      </article>

      <article className="content-card intro-hero-card">
        <p className="card-kicker">Personal positioning</p>
        <h3>OBD: Becoming an Ontology Business Designer</h3>
        <p>
          Designing meaning, systems, and business for the AI era. 크리스는 UX, 브랜드,
          디자인 전략을 바탕으로 사람이 안심하고 이해할 수 있는 AI 경험과 미래 One UI의 언어를 탐구하고,
          Karina Hermes Agent Team은 그 탐구가 OBD의 작업 방식으로 축적되도록 돕습니다.
        </p>
        <div className="status-row" aria-label="Profile positioning tags">
          <span className="status-chip">CEO lens</span>
          <span className="status-chip muted">CDO partner: Karina</span>
          <span className="status-chip muted">AI-era OBD</span>
        </div>
      </article>

      <article className="content-card profile-statement-card">
        <p className="card-kicker">Profile statement</p>
        <h3>석사 연구, 삼성·LG 실무, OBD 루프를 연결해 AI 시대의 경험 언어를 만드는 디자이너</h3>
        <p>
          Chris Park은 디자인 석사 과정에서 쌓은 연구 기반의 사고와 LG에서의 브랜드 경험, Samsung MX에서의 제품 UX 경험을 바탕으로
          기술이 사람에게 어떻게 이해되고 신뢰되는지 탐구하는 UX·브랜드·디자인 전략가입니다.
        </p>
        <p>
          현재 Chris는 Karina Hermes Agent Team과 함께 논문, 작업 기록, 화면 실험, 비즈니스 판단을 OBD 루프로 연결하며,
          흩어진 자료를 AI UX와 미래 One UI를 위한 판단 언어로 바꾸고 있습니다. 즉 그의 현재 상태는 단순한 경력 요약이 아니라,
          석사 연구의 깊이와 삼성·LG 실무의 현실감, 그리고 OBD식 운영 루프가 결합되어 다음 세대 AI 경험을 정의해가는 전환점입니다.
        </p>
      </article>

      <section className="profile-credential-grid" aria-label="Chris career and education highlights">
        {profileCredentials.map((credential) => (
          <article className="content-card credential-card" key={credential.label}>
            <p className="card-kicker">{credential.label}</p>
            <h3>{credential.value}</h3>
            <p>{credential.detail}</p>
          </article>
        ))}
      </section>

      <article className="content-card profile-lens-card">
        <p className="card-kicker">Core lenses</p>
        <h3>소개 장표에 남길 키워드</h3>
        <div className="lens-list" aria-label="Profile keywords">
          {profileLenses.map((lens) => (
            <span key={lens}>{lens}</span>
          ))}
        </div>
      </article>
    </div>
  )
}


function TeamWorkingPrinciplesPanel() {
  return (
    <section className="content-card automation-board-card" aria-label="Hermes team working principles">
      <div className="automation-board-header">
        <div>
          <p className="card-kicker">Team working principles</p>
          <h3>함께 판단하고, 안전하게 다음 단계로 넘기는 방식</h3>
          <p>
            이 화면은 실시간 운영 현황이 아니라 Hermes 팀이 역할을 함께 연결하는 안정적인 원칙을 보여줍니다.
          </p>
        </div>
      </div>

      <div className="automation-owner-stack">
        {teamWorkingPrinciples.map((principle) => (
          <article className="automation-loop-row" key={principle.title}>
            <div className="automation-loop-main">
              <strong>{principle.title}</strong>
              <p>{principle.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function AutomationStatusLabel({ status }: { status: AutomationLoopStatus }) {
  const label = status === 'ok' ? '정상' : status === 'paused' ? '일시정지' : '확인 필요'
  return <span className={`automation-status ${status}`}>{label}</span>
}

function AutomationBoardPanel() {
  return (
    <section className="content-card automation-board-card" aria-label="Hermes automation loop status">
      <div className="automation-board-header">
        <div>
          <p className="card-kicker">Automation Loop Status</p>
          <h3>팀의 운영 루프 현황</h3>
          <p>현재 활성화된 Hermes 운영 루프만 반영한 공개 안전 상태입니다. 다음 실행 시각은 KST 기준입니다.</p>
        </div>
        <div className="automation-summary-grid" aria-label="Automation summary metrics">
          <span><strong>{automationSummary.active}</strong><em>active</em></span>
          <span><strong>{automationSummary.healthy}</strong><em>ok</em></span>
          <span><strong>{automationSummary.needsCheck}</strong><em>needs check</em></span>
          <span><strong>{automationSummary.paused}</strong><em>paused</em></span>
        </div>
      </div>

      <div className="automation-owner-stack">
        {automationOwnerOrder.map((owner) => {
          const ownerLoops = automationLoops.filter((loop) => loop.owner === owner)
          if (ownerLoops.length === 0) return null
          return (
            <section className="automation-owner-section" key={owner} aria-label={`${owner} automation loops`}>
              <div className="automation-owner-heading"><h4>{owner}</h4><span>{ownerLoops.length} loops</span></div>
              <div className="automation-loop-list">
                {ownerLoops.map((loop) => (
                  <article className="automation-loop-row" key={`${loop.owner}-${loop.name}`}>
                    <div className="automation-loop-main"><strong>{loop.name}</strong><p>{loop.note}</p></div>
                    <div className="automation-loop-meta" aria-label={`${loop.name} metadata`}>
                      <span>{loop.rhythm}</span><span>다음 {loop.nextRun}</span><span>{loop.delivery}</span><span>{loop.cost}</span><AutomationStatusLabel status={loop.status} />
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </section>
  )
}

function WeeklyTeamPrinciplesPanel() {
  return (
    <section className="content-card weekly-automation-summary" aria-label="Hermes operating status">
      <div>
        <p className="card-kicker">Hermes operating status</p>
        <h3>이번 주, {automationSummary.active}개의 루프가 함께 움직입니다</h3>
        <p>Team의 Automation Board와 같은 활성 스케줄 스냅샷입니다. 공개 화면에는 운영 역할과 상태만 담습니다.</p>
      </div>
      <div className="weekly-automation-metrics" aria-label="Hermes operating status metrics">
        <span><strong>{automationSummary.active}</strong><em>active loops</em></span>
        <span><strong>{automationSummary.healthy}</strong><em>ok</em></span>
        <span><strong>{automationSummary.needsCheck}</strong><em>needs check</em></span>
        <span><strong>{automationSummary.paused}</strong><em>paused</em></span>
      </div>
    </section>
  )
}

function TeamPanel() {
  return (
    <div className="team-grid" aria-label="Karina Hermes Agent Team">
      <article className="content-card team-loop-card">
        <p className="card-kicker">Task completion loop</p>
        <h3>Chris → Karina → Agent Team → Muyeol → Karina → Chris</h3>
        <p>
          팀은 하나의 루프로 움직입니다. Chris의 지시는 Karina가 정리하고, 각 전문 에이전트가 실행한 뒤,
          Muyeol이 리스크와 public-safe 경계를 확인하고, Karina가 다시 하나의 결과로 종합합니다.
        </p>
        <div className="team-loop-steps" aria-label="Team operating sequence">
          {['Chris order', 'Karina framing', 'Specialist execution', 'Muyeol validation', 'Karina synthesis'].map((step, index) => (
            <span key={step}>{String(index + 1).padStart(2, '0')} · {step}</span>
          ))}
        </div>
      </article>

      <figure className="content-card team-orchestration-image-card" aria-label="Calm orchestration horizon illustration">
        <img
          src={publicAssetPath('/assets/team/team-orchestration-horizon.jpg')}
          alt="Calm blue horizon with a small sailboat for Karina team orchestration"
          width="1280"
          height="640"
          loading="eager"
          decoding="async"
        />
      </figure>

      <section className="agent-card-grid" aria-label="Agent character profiles">
        {teamPixelOfficeAgents.map((sceneAgent) => {
          const agent = agentProfiles.find((profile) => profile.name === sceneAgent.name)
          if (!agent) return null

          return (
            <article className="content-card agent-profile-card" key={sceneAgent.id}>
              <div className="agent-face-frame">
                <img
                  src={toAppAssetSrc(sceneAgent.profileSrc)}
                  alt={`${sceneAgent.name}의 기존 공개 프로필 사진`}
                  width="92"
                  height="92"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div className="agent-profile-copy">
                <p className="card-kicker">{sceneAgent.roleLabel}</p>
                <h3>{sceneAgent.name}</h3>
                <p>{agent.summary}</p>
                <p className="agent-handoff">{agent.handoff}</p>
              </div>
            </article>
          )
        })}
      </section>

      <TeamPixelOfficePanel agents={teamPixelOfficeAgents} toAssetSrc={toAppAssetSrc} />
      <TeamWorkingPrinciplesPanel />
      <AutomationBoardPanel />
    </div>
  )
}

function toAppAssetSrc(path: string) {
  if (path.startsWith('http') || path.startsWith(import.meta.env.BASE_URL)) return path
  return path.startsWith('/') ? `${import.meta.env.BASE_URL}${path.slice(1)}` : path
}

function getTopResearchItemForCurrentWeek(items: ResearchBoardItem[]) {
  if (items.length === 0) return undefined

  const latestWeek = [...new Set(items.map((item) => item.isoWeek))].sort().at(-1)
  const weekItems = latestWeek ? items.filter((item) => item.isoWeek === latestWeek) : items

  return [...weekItems].sort((a, b) => {
    const scoreDelta = b.score - a.score
    if (scoreDelta !== 0) return scoreDelta
    const finalDelta = Number(b.status === 'friday_final_pick') - Number(a.status === 'friday_final_pick')
    if (finalDelta !== 0) return finalDelta
    const validationDelta = Number(b.validationStatus === 'GO') - Number(a.validationStatus === 'GO')
    if (validationDelta !== 0) return validationDelta
    return a.title.localeCompare(b.title)
  })[0]
}

function wrapVisualIndex(index: number, total: number) {
  if (total <= 0) return 0
  return ((index % total) + total) % total
}

function getVisualCarouselOffset(index: number, activeIndex: number, total: number) {
  if (total <= 0) return 0
  let offset = index - activeIndex
  if (offset > total / 2) offset -= total
  if (offset < -total / 2) offset += total
  return offset
}

function HomeVisualHeroPanel() {
  const [visualSet, setVisualSet] = useState<HomeVisualSet>(fallbackHomeVisualSet)
  const [activeIndex, setActiveIndex] = useState(0)
  const [marqueeBoost, setMarqueeBoost] = useState<'left' | 'right' | null>(null)
  const lastWheelAtRef = useRef(0)
  const dragStartRef = useRef<{ x: number; time: number } | null>(null)
  const marqueeBoostTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    let isMounted = true

    loadHomeVisualSet().then((loadedSet) => {
      if (!isMounted) return

      setVisualSet(loadedSet)
      setActiveIndex((currentIndex) => {
        if (loadedSet.items.length === 0) return 0
        return currentIndex > 0 && currentIndex < loadedSet.items.length ? currentIndex : loadedSet.items.length - 1
      })
    })

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    return () => {
      if (marqueeBoostTimeoutRef.current !== null) {
        window.clearTimeout(marqueeBoostTimeoutRef.current)
      }
    }
  }, [])

  const totalItems = visualSet.items.length
  const selectedIndex = totalItems > 0 ? wrapVisualIndex(activeIndex, totalItems) : -1
  const selectedItem = selectedIndex >= 0 ? visualSet.items[selectedIndex] : undefined
  const turntableCount = visualSet.items.filter((item) => item.videoSrc).length
  const firstDate = visualSet.items[0]?.dateKst ?? 'pending'
  const latestDate = visualSet.items.at(-1)?.dateKst ?? 'pending'
  const latestCount = visualSet.items.filter((item) => item.dateKst === latestDate).length

  const triggerMarqueeBoost = (direction: 'left' | 'right') => {
    setMarqueeBoost(direction)
    if (marqueeBoostTimeoutRef.current !== null) {
      window.clearTimeout(marqueeBoostTimeoutRef.current)
    }
    marqueeBoostTimeoutRef.current = window.setTimeout(() => {
      setMarqueeBoost(null)
      marqueeBoostTimeoutRef.current = null
    }, 900)
  }

  const moveCarousel = (delta: number, shouldBoost = false) => {
    if (totalItems < 2) return
    setActiveIndex((currentIndex) => wrapVisualIndex(currentIndex + delta, totalItems))
    if (shouldBoost) triggerMarqueeBoost(delta > 0 ? 'left' : 'right')
  }

  const handleFastMove = (delta: number) => {
    moveCarousel(delta, true)
  }

  const handleCarouselWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (totalItems < 2) return

    const dominantDelta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
    if (Math.abs(dominantDelta) < 20) return

    const now = Date.now()
    if (now - lastWheelAtRef.current < 260) return
    lastWheelAtRef.current = now
    const steps = Math.min(10, Math.max(3, Math.round(Math.abs(dominantDelta) / 42)))
    moveCarousel(dominantDelta > 0 ? steps : -steps, Math.abs(event.deltaX) >= Math.abs(event.deltaY))
  }

  const handleCarouselSwipeEnd = (clientX: number) => {
    if (!dragStartRef.current || totalItems < 2) return

    const deltaX = clientX - dragStartRef.current.x
    const elapsed = Math.max(Date.now() - dragStartRef.current.time, 1)
    dragStartRef.current = null
    if (Math.abs(deltaX) < 28) return

    const distanceSteps = Math.floor(Math.abs(deltaX) / 34)
    const velocity = Math.abs(deltaX) / elapsed
    const velocitySteps = velocity > 1.45 ? 6 : velocity > 0.9 ? 4 : 2
    const steps = Math.min(18, Math.max(4, distanceSteps + velocitySteps))
    moveCarousel(deltaX < 0 ? steps : -steps, true)
  }

  const handleCarouselDragMove = (clientX: number) => {
    if (!dragStartRef.current || totalItems < 2) return

    const deltaX = clientX - dragStartRef.current.x
    if (Math.abs(deltaX) < 72) return

    const steps = Math.min(12, Math.max(5, Math.round(Math.abs(deltaX) / 32)))
    moveCarousel(deltaX < 0 ? steps : -steps, true)
    dragStartRef.current = { x: clientX, time: Date.now() }
  }

  return (
    <div className="home-visual-grid" aria-label="Public-safe home visual carousel">
      <section className="content-card home-visual-carousel-system" aria-label="Viscose-inspired home visual carousel">
        <div className="home-visual-carousel-copy">
          <p className="card-kicker">Home visual flow</p>
          <h3>정면 visual cards 60개가 10px 간격으로 천천히 흐릅니다</h3>
          <p>
            모든 final visual이 회전 없이 정면 상태로 좌측 순환하고, 카드를 클릭하거나 화살표/터치 스크롤로 빠르게 넘기면 아래 turntable detail이 선택 카드에 맞춰 자동재생됩니다.
          </p>
          <div className="archive-stat-grid" aria-label="Home visual archive summary">
            <span><strong>{totalItems}</strong> approved stills</span>
            <span><strong>{turntableCount}</strong> turntables</span>
            <span><strong>{firstDate}</strong> first saved</span>
            <span><strong>{latestDate}</strong> latest final · {latestCount}</span>
          </div>
        </div>

        <div className="home-flow-shell">
          {selectedItem ? (
            <div className="home-flow-meta" aria-label="Selected visual flow metadata">
              <div>
                <span>{String(selectedIndex + 1).padStart(2, '0')}</span>
                <strong>{selectedItem.title}</strong>
                <small>{selectedItem.dateKst}</small>
              </div>
              <div>
                <span>{selectedItem.theme}</span>
                <strong>{selectedItem.mediaCapability}</strong>
              </div>
            </div>
          ) : null}
          <div
            className={`home-flow-stage${marqueeBoost ? ` boost-${marqueeBoost}` : ''}`}
            aria-label="Clean front-facing home visual flow"
            onWheel={handleCarouselWheel}
            onPointerDown={(event) => {
              dragStartRef.current = { x: event.clientX, time: Date.now() }
            }}
            onPointerMove={(event) => {
              handleCarouselDragMove(event.clientX)
            }}
            onPointerUp={(event) => {
              handleCarouselSwipeEnd(event.clientX)
            }}
            onPointerCancel={() => {
              dragStartRef.current = null
            }}
          >
            <div className="home-flow-track" aria-label="Continuous front-facing home visual card row">
              {[...visualSet.items, ...visualSet.items].map((item, loopIndex) => {
                const originalIndex = totalItems > 0 ? loopIndex % totalItems : 0
                const offset = getVisualCarouselOffset(originalIndex, selectedIndex, totalItems)
                const distance = Math.abs(offset)

                return (
                  <button
                    key={`${item.id}-${loopIndex}`}
                    type="button"
                    className={originalIndex === selectedIndex ? 'home-flow-card active' : 'home-flow-card'}
                    aria-pressed={originalIndex === selectedIndex}
                    onClick={() => setActiveIndex(originalIndex)}
                  >
                    <img src={toAppAssetSrc(item.imageSrc)} alt={`${item.title} public home still`} loading={distance <= 2 ? 'eager' : 'lazy'} />
                    <span className="home-flow-index">{String(originalIndex + 1).padStart(2, '0')}</span>
                    <strong>{item.title}</strong>
                  </button>
                )
              })}
            </div>
          </div>
          <div className="home-flow-controls" aria-label="Home visual flow controls">
            <button type="button" className="home-flow-arrow" onClick={() => handleFastMove(-8)} disabled={totalItems < 2} aria-label="홈 비주얼 이전으로 빠르게 이동">
              <span aria-hidden="true">←</span>
            </button>
            <span>{selectedIndex + 1 > 0 ? String(selectedIndex + 1).padStart(2, '0') : '00'} / {String(totalItems).padStart(2, '0')}</span>
            <button type="button" className="home-flow-arrow" onClick={() => handleFastMove(8)} disabled={totalItems < 2} aria-label="홈 비주얼 다음으로 빠르게 이동">
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </section>

      <section className="visual-filmstrip" aria-label="Chronological visual archive quick jump">
        {visualSet.items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={index === selectedIndex ? 'filmstrip-card active' : 'filmstrip-card'}
            aria-pressed={index === selectedIndex}
            onClick={() => setActiveIndex(index)}
          >
            <img src={toAppAssetSrc(item.imageSrc)} alt={`${item.title} thumbnail`} loading="lazy" />
            <span>{String(index + 1).padStart(2, '0')}</span>
          </button>
        ))}
      </section>

      {selectedItem ? <HomeVisualDetail item={selectedItem} selectedPosition={selectedIndex + 1} totalItems={totalItems} generatedAt={visualSet.generatedAt} policy={visualSet.sourcePolicy} /> : (
        <article className="content-card visual-detail-card">
          <p className="card-kicker">Manifest pending</p>
          <h3>home-visual-set.json을 기다리는 중</h3>
          <p>생성된 public-safe visual manifest가 없으면 UI는 비공개 source를 직접 읽지 않고 빈 fallback 상태로 멈춥니다.</p>
        </article>
      )}
    </div>
  )
}

function HomeVisualDetail({
  item,
  selectedPosition,
  totalItems,
  generatedAt,
  policy,
}: {
  item: HomeVisualItem
  selectedPosition: number
  totalItems: number
  generatedAt: string
  policy: string
}) {
  return (
    <article className="content-card visual-detail-card" aria-label="Selected public home visual detail">
      <div className="visual-detail-header">
        <div>
          <p className="card-kicker">Selected archive item · {selectedPosition}/{totalItems}</p>
          <h3>{item.title}</h3>
        </div>
        <span className="status-chip">{item.status}</span>
      </div>

      <div className="visual-detail-layout">
        <div className="visual-media-frame">
          {item.videoSrc ? (
            <video
              key={item.id}
              src={toAppAssetSrc(item.videoSrc)}
              poster={toAppAssetSrc(item.imageSrc)}
              autoPlay
              controls
              muted
              loop
              playsInline
              aria-label={`${item.title} turntable detail video`}
            />
          ) : (
            <img src={toAppAssetSrc(item.imageSrc)} alt={`${item.title} large static still`} />
          )}
        </div>
        <div className="visual-detail-copy">
          <p><strong>Metaphor</strong> {item.metaphor}</p>
          <p><strong>Dashboard display</strong> chronological static still</p>
          <p><strong>Detail media</strong> {item.detailMedia}</p>
          <p><strong>Media capability</strong> {item.mediaCapability}</p>
          <div className="metadata-grid" aria-label="Public-safe visual metadata">
            <span>Date: {item.metadata.dateKst}</span>
            <span>Source status: {item.metadata.sourceStatus}</span>
            <span>Display: {item.metadata.displayMode}</span>
            <span>Fallback: {item.metadata.detailFallback}</span>
            <span>Prompt: hidden by default</span>
          </div>
          <div className="why-list" aria-label="Public display rationale">
            {item.why.map((reason) => (
              <p key={reason}>{reason}</p>
            ))}
          </div>
        </div>
      </div>

      <p className="manifest-policy">{policy}</p>
      <p className="visual-generated-at">Generated: {generatedAt}</p>
      <div className="research-graph-trace visual-graph-trace" aria-label="Home visual graph breadcrumb">
        <span>HomeVisualGraphBridge</span>
        <ol>
          <li>Artifact</li>
          <li>{item.metadata.sourceStatus}</li>
          <li>Theme: {item.theme}</li>
          <li>HomeVisualHero</li>
          <li>Visual Archive</li>
        </ol>
      </div>
    </article>
  )
}

function ChrisArchivePanel() {
  const [archive, setArchive] = useState<ChrisArchiveManifest>(fallbackChrisArchive)
  const [selectedItem, setSelectedItem] = useState<ChrisArchiveItem | null>(null)
  const [isDesignSystemOpen, setIsDesignSystemOpen] = useState(false)
  const [designSystemText, setDesignSystemText] = useState('')
  const [designSystemError, setDesignSystemError] = useState('')
  const [isModalScrolling, setIsModalScrolling] = useState(false)
  const modalScrollTimerRef = useRef<number | null>(null)

  const handleModalScroll = () => {
    setIsModalScrolling(true)

    if (modalScrollTimerRef.current) {
      window.clearTimeout(modalScrollTimerRef.current)
    }

    modalScrollTimerRef.current = window.setTimeout(() => {
      setIsModalScrolling(false)
      modalScrollTimerRef.current = null
    }, 850)
  }

  const handleOpenDesignSystem = async () => {
    setIsDesignSystemOpen(true)

    if (designSystemText || designSystemError) return

    try {
      const response = await fetch(hermesDesignSystemDocHref, { cache: 'no-store' })
      if (!response.ok) throw new Error(`헤르메스디자인시스템 문서 로드 실패: ${response.status}`)
      setDesignSystemText(await response.text())
    } catch (error) {
      setDesignSystemError(error instanceof Error ? error.message : '헤르메스디자인시스템 문서를 불러오지 못했습니다.')
    }
  }

  useEffect(() => {
    let isMounted = true
    loadChrisArchive().then((loadedArchive) => {
      if (!isMounted) return
      setArchive(loadedArchive)
    })
    return () => {
      isMounted = false
      if (modalScrollTimerRef.current) {
        window.clearTimeout(modalScrollTimerRef.current)
      }
    }
  }, [])

  const totalItems = archive.items.length
  const latestDate = archive.items.at(-1)?.created ?? 'pending'
  const goyjPending = archive.items.filter((item) => item.status === 'goyj_review_needed').length

  return (
    <div className="chris-archive-shell" aria-label="Chris Archive thumbnail dashboard">
      <section className="content-card chris-archive-overview">
        <div>
          <p className="card-kicker">Chris Archive · design-system source material</p>
          <h3>수집한 이미지가 디자인 DNA 후보로 쌓이는 썸네일 대시보드</h3>
          <p>
            각 이미지는 원본과 Karina 1차 분석을 public-safe manifest로 복사해 보여줍니다. 썸네일을 클릭하면 컬러, 메타포, 디자인시스템 후보를 팝업으로 확인할 수 있습니다.
          </p>
        </div>
        <div className="chris-archive-stats" aria-label="Chris Archive stats">
          <span><strong>{totalItems}</strong> references</span>
          <span><strong>{goyjPending}</strong> GoYJ review queue</span>
          <span><strong>{latestDate}</strong> latest</span>
        </div>
        <div className="chris-design-system-actions" aria-label="Hermes design system actions">
          <button type="button" className="chris-design-system-button" onClick={handleOpenDesignSystem}>
            헤르메스디자인시스템 보기
          </button>
          <a className="chris-design-system-download" href={hermesDesignSystemDocHref} download="헤르메스디자인시스템.md">
            MD 다운로드
          </a>
        </div>
      </section>

      <section className="chris-archive-grid" aria-label="Chris Archive reference thumbnails">
        {archive.items.map((item, index) => (
          <button
            type="button"
            className="chris-archive-tile"
            key={item.id}
            onClick={() => setSelectedItem(item)}
            aria-label={`${item.title} 상세 분석 열기`}
          >
            <img src={toAppAssetSrc(item.imageSrc)} alt={`${item.title} thumbnail`} loading={index < 8 ? 'eager' : 'lazy'} decoding="async" />
            <span>{String(index + 1).padStart(2, '0')}</span>
            <strong>{item.title}</strong>
            <small>{item.created}</small>
          </button>
        ))}
      </section>

      {selectedItem ? (
        <div className="chris-archive-modal-backdrop" role="presentation" onClick={() => setSelectedItem(null)}>
          <article
            className={`chris-archive-modal${isModalScrolling ? ' is-scrolling' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="chris-archive-modal-title"
            onClick={(event) => event.stopPropagation()}
            onScroll={handleModalScroll}
          >
            <button type="button" className="chris-archive-modal-close" onClick={() => setSelectedItem(null)} aria-label="Chris Archive 상세 팝업 닫기">
              ×
            </button>
            <div className="chris-archive-modal-media">
              <img src={toAppAssetSrc(selectedItem.imageSrc)} alt={`${selectedItem.title} full reference`} />
            </div>
            <div className="chris-archive-modal-copy">
              <p className="card-kicker">{selectedItem.created} · {selectedItem.status}</p>
              <h3 id="chris-archive-modal-title">{selectedItem.title}</h3>
              <p>{selectedItem.summary}</p>
              <p>{selectedItem.interpretation}</p>
              <div className="chris-archive-chip-row" aria-label="Visual tags">
                {selectedItem.tags.slice(0, 8).map((tag) => <span key={tag}>{tag}</span>)}
              </div>
              <div className="chris-archive-candidate-list">
                <p className="card-kicker">Design-system extraction candidates</p>
                <ul>
                  {selectedItem.candidates.slice(0, 8).map((candidate) => <li key={candidate}>{candidate}</li>)}
                </ul>
              </div>
              <p className="manifest-policy">{archive.sourcePolicy}</p>
            </div>
          </article>
        </div>
      ) : null}

      {isDesignSystemOpen ? (
        <div className="chris-design-system-modal-backdrop" role="presentation" onClick={() => setIsDesignSystemOpen(false)}>
          <article
            className="chris-design-system-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hermes-design-system-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="chris-design-system-modal-header">
              <div>
                <p className="card-kicker">Chris Archive 60 references · Design DNA synthesis</p>
                <h3 id="hermes-design-system-title">헤르메스디자인시스템</h3>
              </div>
              <div className="chris-design-system-modal-controls">
                <a className="chris-design-system-download" href={hermesDesignSystemDocHref} download="헤르메스디자인시스템.md">
                  MD 다운로드
                </a>
                <button type="button" className="chris-archive-modal-close" onClick={() => setIsDesignSystemOpen(false)} aria-label="헤르메스디자인시스템 팝업 닫기">
                  ×
                </button>
              </div>
            </div>
            <pre className="chris-design-system-document">{designSystemError || designSystemText || '헤르메스디자인시스템.md를 불러오는 중입니다.'}</pre>
          </article>
        </div>
      ) : null}
    </div>
  )
}

function laneLabel(lane: ResearchBoardItem['lane']) {
  return lane === 'yuna' ? 'Yuna · AI / agent UX' : 'Go Youn-jung · UX / brand / design'
}

function researchGraphTrace(item: ResearchBoardItem) {
  const sourceNode = item.lane === 'yuna' ? 'Yuna ResearchItem' : 'Go Youn-jung ResearchItem'
  const insightNode = item.lane === 'yuna' ? 'AI/AX Insight' : 'UX·Design Insight'
  const validationNode = item.status === 'friday_final_pick' ? 'Muyeol final pick' : `${item.validationStatus} review queue`

  return [sourceNode, insightNode, 'Chris OBD relevance', validationNode, 'Research Board Artifact']
}

function boardLaneLabel(lane: ResearchBoardItem['lane'] | 'final') {
  return lane === 'final' ? 'Friday final picks · Muyeol validated' : laneLabel(lane)
}

function laneAgentFaces(lane: ResearchBoardItem['lane'] | 'final') {
  if (lane === 'yuna') return [{ name: 'Yuna', src: `${import.meta.env.BASE_URL}assets/team/yuna_profile.jpg` }]
  if (lane === 'goyounjung') return [{ name: 'Go Youn-jung', src: `${import.meta.env.BASE_URL}assets/team/goyounjung_profile.jpg` }]

  return [
    { name: 'Yuna', src: `${import.meta.env.BASE_URL}assets/team/yuna_profile.jpg` },
    { name: 'Go Youn-jung', src: `${import.meta.env.BASE_URL}assets/team/goyounjung_profile.jpg` },
    { name: 'Muyeol', src: `${import.meta.env.BASE_URL}assets/team/muyeol_profile.jpg` },
  ]
}

function primarySourceHref(sourceUrlOrId: string) {
  return sourceUrlOrId.match(/https?:\/\/[^\s;)]+/i)?.[0]
}

function sourceAccessLabel(item: ResearchBoardItem) {
  if (/full/i.test(item.sourceAccess)) return 'full read'
  if (/abstract|metadata/i.test(item.sourceAccess)) return 'abstract / metadata'
  if (/paywall|purchase|subscriber/i.test(item.sourceAccess)) return 'access limited'
  return 'source noted'
}

function ResearchKanbanPanel({ selectedResearchId }: { selectedResearchId?: string }) {
  const [board, setBoard] = useState<ResearchBoard>(fallbackResearchBoard)
  const [paperIdeaShortlist, setPaperIdeaShortlist] = useState<PaperIdeaShortlist>(fallbackPaperIdeaShortlist)
  const [selectedId, setSelectedId] = useState('')
  const [validatedStackOrder, setValidatedStackOrder] = useState<string[]>([])
  const [isValidatedMarqueePaused, setIsValidatedMarqueePaused] = useState(false)
  const [query, setQuery] = useState(getInitialResearchQuery)
  const [laneFilter, setLaneFilter] = useState<ResearchLaneFilter>(getInitialResearchLaneFilter)
  const [researchModalLane, setResearchModalLane] = useState<ResearchLaneFilter | null>(null)
  const [scrollingResearchLane, setScrollingResearchLane] = useState<ResearchBoardItem['lane'] | 'final' | null>(null)
  const researchDetailRef = useRef<HTMLDivElement | null>(null)
  const lastMonthlyScrollTargetRef = useRef('')
  const researchScrollTimers = useRef<Partial<Record<ResearchBoardItem['lane'] | 'final', number>>>({})

  const handleResearchLaneScroll = (lane: ResearchBoardItem['lane'] | 'final') => {
    setScrollingResearchLane(lane)

    if (researchScrollTimers.current[lane]) {
      window.clearTimeout(researchScrollTimers.current[lane])
    }

    researchScrollTimers.current[lane] = window.setTimeout(() => {
      setScrollingResearchLane((currentLane) => (currentLane === lane ? null : currentLane))
      delete researchScrollTimers.current[lane]
    }, 900)
  }

  useEffect(() => {
    let isMounted = true
    const scrollTimers = researchScrollTimers.current

    loadResearchBoard().then((loadedBoard) => {
      if (!isMounted) return

      setBoard(loadedBoard)
      setSelectedId((currentId) => {
        const currentStillExists = loadedBoard.items.some((item) => item.id === currentId)
        return currentStillExists ? currentId : getTopResearchItemForCurrentWeek(loadedBoard.items)?.id ?? ''
      })
    })
    loadPaperIdeaShortlist().then((loadedShortlist) => {
      if (isMounted) setPaperIdeaShortlist(loadedShortlist)
    })

    return () => {
      isMounted = false
      Object.values(scrollTimers).forEach((timer) => {
        if (timer) window.clearTimeout(timer)
      })
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const searchParams = new URLSearchParams(window.location.search)

    if (query.trim()) {
      searchParams.set('q', query.trim())
    } else {
      searchParams.delete('q')
    }

    if (laneFilter !== 'all') {
      searchParams.set('lane', laneFilter)
    } else {
      searchParams.delete('lane')
    }

    const nextSearch = searchParams.toString()
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`

    if (nextUrl !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(null, '', nextUrl)
    }
  }, [query, laneFilter])

  useEffect(() => {
    const validatedIds = board.items
      .filter((item) => item.status === 'friday_final_pick')
      .map((item) => item.id)

    setValidatedStackOrder((currentOrder) => {
      const keptIds = currentOrder.filter((id) => validatedIds.includes(id))
      const missingIds = validatedIds.filter((id) => !keptIds.includes(id))
      const nextOrder = [...keptIds, ...missingIds]

      return nextOrder.length === currentOrder.length && nextOrder.every((id, index) => id === currentOrder[index])
        ? currentOrder
        : nextOrder
    })
  }, [board.items])

  useEffect(() => {
    if (!selectedResearchId) return
    const targetItem = board.items.find((item) => item.id === selectedResearchId)
    if (!targetItem) return

    setQuery('')
    setLaneFilter('all')
    setSelectedId(targetItem.id)
  }, [board.items, selectedResearchId])

  const normalizedQuery = query.trim().toLowerCase()
  const filteredItems = board.items.filter((item) => {
    const laneMatches = laneFilter === 'all' || item.lane === laneFilter || (laneFilter === 'final' && item.status === 'friday_final_pick')
    const searchableText = [
      item.title,
      item.sourceVenue,
      item.sourceAccess,
      item.sourceUrlOrId,
      item.isoWeek,
      item.dateKst,
      item.summary,
      item.chrisRelevance,
      item.koreanSourceStatus,
      item.duplicateSignal,
      item.status,
      item.validationStatus,
      laneLabel(item.lane),
    ]
      .join(' ')
      .toLowerCase()

    return laneMatches && (!normalizedQuery || searchableText.includes(normalizedQuery))
  })
  const selectedItem = filteredItems.find((item) => item.id === selectedId) ?? getTopResearchItemForCurrentWeek(filteredItems)

  useEffect(() => {
    if (!selectedResearchId || selectedItem?.id !== selectedResearchId) return
    if (lastMonthlyScrollTargetRef.current === selectedResearchId) return

    lastMonthlyScrollTargetRef.current = selectedResearchId
    window.requestAnimationFrame(() => {
      const detailTop = researchDetailRef.current?.getBoundingClientRect().top ?? 0
      const targetY = Math.max(window.scrollY + detailTop - 96, 0)
      window.scrollTo({ top: targetY, left: 0, behavior: 'smooth' })
    })
  }, [selectedItem?.id, selectedResearchId])

  const validatedItemsById = new Map(filteredItems
    .filter((item) => item.status === 'friday_final_pick')
    .map((item) => [item.id, item]))
  const orderedValidatedItems = [
    ...validatedStackOrder.map((id) => validatedItemsById.get(id)).filter((item): item is ResearchBoardItem => Boolean(item)),
    ...filteredItems.filter((item) => item.status === 'friday_final_pick' && !validatedStackOrder.includes(item.id)),
  ]
  const validatedTotal = board.items.filter((item) => item.status === 'friday_final_pick').length
  const visibleValidatedTotal = orderedValidatedItems.length
  const modalItems = researchModalLane === 'all'
    ? filteredItems
    : researchModalLane === 'final'
      ? filteredItems.filter((item) => item.status === 'friday_final_pick')
      : researchModalLane
        ? filteredItems.filter((item) => item.lane === researchModalLane)
        : []
  const modalTitle = researchModalLane === 'yuna'
    ? 'Yuna 리서치 아이템 전체 보기'
    : researchModalLane === 'goyounjung'
      ? 'Go Youn-jung 리서치 아이템 전체 보기'
      : '현재 조건의 리서치 아이템 전체 보기'
  const lanes: Array<ResearchBoardItem['lane']> = ['yuna', 'goyounjung']
  const researchMetrics = {
    yuna: board.items.filter((item) => item.lane === 'yuna').length,
    goyounjung: board.items.filter((item) => item.lane === 'goyounjung').length,
    final: board.items.filter((item) => item.status === 'friday_final_pick').length,
    korean: board.items.filter((item) => /yes|korean|한국|KCI|Korea/i.test(item.koreanSourceStatus)).length,
    validated: board.items.filter((item) => item.validationStatus === 'GO').length,
    watch: board.items.filter((item) => item.validationStatus === 'WATCH').length,
    avgScore: board.items.length === 0 ? 0 : board.items.reduce((sum, item) => sum + item.score, 0) / board.items.length,
  }
  const validatedMarqueeRows = [
    orderedValidatedItems.slice(0, 6),
    orderedValidatedItems.slice(6, 12),
  ]
  const selectedWeekItems = selectedItem ? board.items.filter((item) => item.isoWeek === selectedItem.isoWeek) : []
  const selectedWeekTrend = selectedItem ? buildWeeklyResearchTrend(selectedItem, selectedWeekItems) : null

  return (
    <div className="research-board-grid" aria-label="Chronological research kanban board">
      <article className="content-card research-board-brief">
        <p className="card-kicker">Research loop archive</p>
        <h3>초창기 기록부터 시간순으로 보는 논문 칸반</h3>
        <p>
          `all-research-items.jsonl`에 쌓인 Yuna / Go Youn-jung 리서치 후보를 public-safe manifest로 정규화했습니다.
          대시보드에서는 작은 썸네일 카드로 빠르게 훑고, 클릭하면 상세 근거와 Chris relevance를 확인합니다.
        </p>
        <div className="status-row" aria-label="Research board status">
          <span className="status-chip">items {board.items.length}</span>
          <span className="status-chip">showing {filteredItems.length}</span>
          <span className="status-chip muted">oldest first</span>
          <span className="status-chip muted">public-safe metadata</span>
          <button type="button" className="research-more-button" onClick={() => setResearchModalLane('all')}>More</button>
        </div>
      </article>

      <figure className="content-card research-loop-image-card">
        <img
          src={publicAssetPath('/assets/research/research-loop-archive-pool.jpg')}
          alt="Dark threshold corridor landscape for research loop archive"
          width="1280"
          height="640"
          loading="eager"
          decoding="async"
        />
      </figure>

      <section className="content-card research-filter-card" aria-label="Research board search and lane filters">
        <label className="research-search-field">
          <span>Search papers, sources, weeks, relevance notes</span>
          <input
            type="search"
            value={query}
            placeholder="예: agent UX, KCI, 2026-W32, 브랜드, responsibility"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="research-filter-chips" aria-label="Research lane filter">
          {researchLaneFilters.map((lane) => (
            <button
              key={lane}
              type="button"
              className={laneFilter === lane ? 'filter-chip active' : 'filter-chip'}
              onClick={() => setLaneFilter(lane)}
            >
              {lane === 'all' ? 'All lanes' : boardLaneLabel(lane)}
            </button>
          ))}
          {(query || laneFilter !== 'all') ? (
            <button
              type="button"
              className="filter-chip quiet"
              onClick={() => {
                setQuery('')
                setLaneFilter('all')
              }}
            >
              Clear filters
            </button>
          ) : null}
        </div>
        <p className="research-filter-note">
          검색어와 lane 선택은 URL의 <code>q</code>, <code>lane</code> 파라미터로 조용히 보존됩니다. 특정 연구 묶음을 다시 열 때 같은 화면 상태로 복원됩니다.
        </p>
        <div className="research-context-strip" aria-label="Research board public-safe context metrics">
          <span>Yuna {researchMetrics.yuna}</span>
          <span>Go Youn-jung {researchMetrics.goyounjung}</span>
          <span>Friday picks {researchMetrics.final}</span>
          <span>Muyeol GO {researchMetrics.validated}</span>
          <span>WATCH {researchMetrics.watch}</span>
          <span>Korean signal {researchMetrics.korean}</span>
          <span>Avg {researchMetrics.avgScore.toFixed(1)}</span>
        </div>
      </section>

      <section className="content-card validated-paper-stack-card" aria-label="Muyeol validated key papers stack">
        <div className="validated-paper-stack-header">
          <div>
            <p className="card-kicker">Muyeol validated · key papers</p>
            <h3>검증이 끝난 주요 논문 {visibleValidatedTotal}개</h3>
            <p>
              Muyeol이 GO로 확인한 Friday final pick을 일반 후보와 분리했습니다. 현재 검색/필터 조건에 맞는 {visibleValidatedTotal}개를 보여주며, 전체 검증 논문은 {validatedTotal}개입니다.
              매주 월요일 새 리서치 루프가 시작되면 최신 주차의 1픽과 주간 흐름으로 자동 교체됩니다.
            </p>
          </div>
          <div className="validated-paper-header-actions" aria-label="Validated paper marquee controls">
            <button
              type="button"
              className="marquee-toggle-button"
              aria-label={isValidatedMarqueePaused ? '검증 논문 흐름 재생' : '검증 논문 흐름 정지'}
              aria-pressed={isValidatedMarqueePaused}
              title={isValidatedMarqueePaused ? '재생' : '정지'}
              onClick={() => setIsValidatedMarqueePaused((isPaused) => !isPaused)}
            >
              <span aria-hidden="true">{isValidatedMarqueePaused ? '▶' : 'Ⅱ'}</span>
            </button>
            <button type="button" className="research-more-button" onClick={() => setResearchModalLane('final')}>More</button>
          </div>
        </div>
        <div
          className={isValidatedMarqueePaused ? 'validated-paper-marquee is-marquee-paused' : 'validated-paper-marquee'}
          aria-label="Animated Muyeol validated paper marquee"
        >
          {validatedMarqueeRows.map((rowItems, rowIndex) => (
            <div
              className={rowIndex === 0 ? 'validated-paper-marquee-row left' : 'validated-paper-marquee-row right'}
              key={rowIndex === 0 ? 'left-row' : 'right-row'}
            >
              <div className="validated-paper-marquee-track">
                {[...rowItems, ...rowItems].map((item, index) => (
                  <button
                    key={`${rowIndex}-${item.id}-${index}`}
                    type="button"
                    className="validated-paper-card"
                    aria-label={`${(index % rowItems.length) + 1}번 검증 논문 카드: ${item.title}`}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <span className="validated-paper-rank">{String((index % rowItems.length) + 1 + rowIndex * 6).padStart(2, '0')}</span>
                    <span className="validated-paper-copy">
                      <strong><ResearchBilingualTitle item={item} /></strong>
                      <small>{laneLabel(item.lane)} · {item.dateKst} · {item.isoWeek}</small>
                      <span>{item.chrisRelevance || item.summary}</span>
                    </span>
                    <span className="validated-paper-badge">Muyeol GO</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div ref={researchDetailRef} className="research-detail-anchor">
        {selectedItem ? <ResearchDetailPanel item={selectedItem} generatedAt={board.generatedAt} policy={board.sourcePolicy} /> : (
          <article className="content-card research-detail-card">
            <p className="card-kicker">{board.items.length > 0 ? 'No matching result' : 'Manifest pending'}</p>
            <h3>{board.items.length > 0 ? '검색 조건에 맞는 카드가 없습니다' : 'research-board.json을 기다리는 중'}</h3>
            <p>
              {board.items.length > 0
                ? '검색어를 줄이거나 All lanes로 되돌리면 public-safe 리서치 후보를 다시 볼 수 있습니다.'
                : '생성된 public-safe research manifest가 없으면 원본 작업 로그를 직접 읽지 않고 fallback 상태로 멈춥니다.'}
            </p>
          </article>
        )}
      </div>

      <section className="research-kanban" aria-label="Yuna and Go Youn-jung research lanes">
        {lanes.map((lane) => {
          const faces = laneAgentFaces(lane)
          const laneItems = filteredItems.filter((item) => item.lane === lane)
          const laneTotal = board.items.filter((item) => item.lane === lane).length
          const laneCountLabel = laneItems.length === laneTotal
            ? `${laneItems.length} items`
            : `${laneItems.length} / ${laneTotal} shown`

          return (
            <article className={`research-lane ${lane}`} key={lane}>
              <div className="research-lane-header">
                <div className="research-lane-title-row">
                  <div className="research-agent-face-stack" aria-label={`${boardLaneLabel(lane)} agents`}>
                    {faces.map((face) => (
                      <img className="research-agent-face" src={face.src} alt={face.name} key={face.name} />
                    ))}
                  </div>
                  <div>
                    <p className="card-kicker">{boardLaneLabel(lane)}</p>
                    <strong>{laneCountLabel}</strong>
                  </div>
                </div>
                {lane === 'yuna' || lane === 'goyounjung' ? (
                  <button type="button" className="research-more-button lane-more" onClick={() => setResearchModalLane(lane)}>
                    More
                  </button>
                ) : null}
              </div>
              <div
                className={scrollingResearchLane === lane ? 'research-card-list is-scrolling' : 'research-card-list'}
                onScroll={() => handleResearchLaneScroll(lane)}
              >
                {laneItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={item.id === selectedItem?.id ? 'research-card active' : 'research-card'}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <span className="research-thumb">
                      <span>{item.thumbnailLabel}</span>
                    </span>
                    <span className="research-card-copy">
                      <strong><ResearchBilingualTitle item={item} /></strong>
                      <small>{item.dateKst} · {item.isoWeek}</small>
                      <span className="research-card-meta">
                        <em>{item.validationStatus}</em>
                        {item.curationStatus === 'chris_direct_weekly_pick' ? <em>Chris 이번 주 1픽 · 검증 전</em> : null}
                        <em>{sourceAccessLabel(item)}</em>
                        {item.status === 'friday_final_pick' ? <em>final pick</em> : null}
                      </span>
                      <span className="research-card-venue">{item.sourceVenue}</span>
                      <span>{item.summary}</span>
                    </span>
                  </button>
                ))}
              </div>
            </article>
          )
        })}
      </section>


      {researchModalLane ? (
        <div className="research-modal-backdrop" role="dialog" aria-modal="true" aria-label="All visible research items">
          <section className="research-modal-panel">
            <div className="research-modal-header">
              <div>
                <p className="card-kicker">Research popup · {modalItems.length} visible</p>
                <h3>{modalTitle}</h3>
              </div>
              <button type="button" className="research-modal-close" aria-label="Close research popup" onClick={() => setResearchModalLane(null)}>×</button>
            </div>
            <div className="research-modal-list">
              {modalItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={item.id === selectedItem?.id ? 'research-modal-item active' : 'research-modal-item'}
                  onClick={() => {
                    setSelectedId(item.id)
                    setResearchModalLane(null)
                  }}
                >
                  <span>{item.thumbnailLabel}</span>
                  <div>
                    <strong><ResearchBilingualTitle item={item} /></strong>
                    <small>{laneLabel(item.lane)} · {item.dateKst} · {item.isoWeek} · {item.validationStatus}</small>
                    <p>{item.summary}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {selectedWeekTrend ? <WeeklyResearchTrendPanel trend={selectedWeekTrend} /> : null}

      <section className="content-card paper-idea-shortlist-card" aria-label="Dissertation idea priority paper shortlist">
        <div className="paper-idea-shortlist-header">
          <div>
            <p className="card-kicker">Paper idea priority shortlist</p>
            <h3>교육자의 판단권과 학습자의 통제권을 위한 검증 논문</h3>
            <p>두 논문 아이디어에 직접 관련된 공개 안전 shortlist입니다. 관련성 {paperIdeaShortlist.selection.directRelevanceThreshold}/100 이상, 검증 GO인 항목만 최대 {paperIdeaShortlist.selection.maximumVisible}편까지 보입니다.</p>
          </div>
          <span className="paper-idea-count">{paperIdeaShortlist.items.length} / {paperIdeaShortlist.selection.maximumVisible} 공개</span>
        </div>
        <p className="paper-idea-rule">{paperIdeaShortlist.items.length < paperIdeaShortlist.selection.maximumVisible ? '강한 관련성이 부족하면 네 번째 항목을 억지로 채우지 않습니다.' : '네 항목 모두 직접 관련성 기준과 공개 검증 상태를 충족합니다.'}</p>
        <div className="paper-idea-shortlist-grid">
          {paperIdeaShortlist.items.map((item: PaperIdeaShortlistItem) => (
            <article className="paper-idea-shortlist-item" key={item.id}>
              <div className="paper-idea-badges"><span>{item.idea === 'educator-judgment' ? 'A · 교육자 판단권' : 'B · 학습자 통제권'}</span><strong>{item.directRelevance}/100</strong></div>
              <h4><a className="paper-idea-title-link" href={item.url} target="_blank" rel="noreferrer" aria-label={`${item.title} 논문 원문 열기`}>{item.title}<span aria-hidden="true"> ↗</span></a></h4><p className="paper-idea-title-ko">{item.titleKo}</p><p>{item.summary}</p><p className="paper-idea-fit">{item.fit}</p>
              <footer><span>{item.authors} · {item.venue} · {item.year}</span><span>{item.evidenceLevel} · {item.validationStatus}</span></footer>
              <a className="paper-idea-doi-link" href={item.url} target="_blank" rel="noreferrer">논문 원문 / DOI 열기 <span aria-hidden="true">↗</span></a>
            </article>
          ))}
        </div>
        <p className="paper-idea-validation-note">검증이 HOLD이거나 공개 안전 계약을 통과하지 못하면 새 항목을 발행하지 않고 이전 검증본을 유지합니다.</p>
      </section>

    </div>
  )
}

function buildWeeklyResearchTrend(selectedItem: ResearchBoardItem, weekItems: ResearchBoardItem[]) {
  const finalCount = weekItems.filter((item) => item.status === 'friday_final_pick').length
  const goCount = weekItems.filter((item) => item.validationStatus === 'GO').length
  const watchCount = weekItems.filter((item) => item.validationStatus === 'WATCH').length
  const weekLabel = selectedItem.isoWeek.match(/W\d+$/)?.[0] ?? selectedItem.isoWeek
  const topTitles = [...weekItems]
    .sort((left, right) => right.score - left.score || left.title.localeCompare(right.title))
    .slice(0, 3)
    .map((item) => item.title)

  if (weekItems.length === 0) {
    return {
      weekLabel,
      isoWeek: selectedItem.isoWeek,
      segments: [
        { text: `${selectedItem.isoWeek}에는 이 논문을 중심으로 한 공개 가능한 주간 트렌드 데이터가 아직 충분하지 않습니다. 현재는 ` },
        { text: '선택한 논문 자체의 요약과 Chris relevance', emphasis: true },
        { text: '를 먼저 보고, 이후 같은 주차 데이터가 쌓이면 한 주의 흐름을 다시 묶어 볼 수 있습니다.' },
      ],
    }
  }

  return {
    weekLabel,
    isoWeek: selectedItem.isoWeek,
    segments: [
      { text: `${weekLabel}의 핵심 인사이트는 AI 경험을 단순한 기능 목록이 아니라 ` },
      { text: '“기억하고, 맥락을 이해하고, 사람이 판단하기 쉽게 다시 정리해주는 시스템”', emphasis: true },
      { text: `으로 봐야 한다는 점입니다. 이번 주에 검토된 ${weekItems.length}개 논문 중 ${finalCount}개가 final pick으로 좁혀졌고, Muyeol 기준으로 GO ${goCount}개와 WATCH ${watchCount}개 신호가 남았습니다. 특히 ${topTitles.join(' · ')} 같은 논문들은 ` },
      { text: 'agent memory, AI UX, 디자인 의사결정, 한국어/로컬 맥락', emphasis: true },
      { text: '이 따로 떨어진 주제가 아니라 하나의 운영 루프로 연결된다는 점을 보여줍니다. 그래서 이 주의 결론은 ' },
      { text: '“좋은 AI UX는 더 많은 답을 보여주는 화면이 아니라, 사용자의 과거 맥락과 현재 목표를 묶어 다음 선택을 더 선명하게 만들어주는 구조”', emphasis: true },
      { text: '라는 쪽에 가깝습니다. 여기서 중요한 것은 AI가 똑똑해 보이는가보다, 사용자가 지금 무엇을 판단해야 하는지 덜 헤매게 만드는가입니다. 기억 관련 논문은 과거 대화와 작업 맥락을 어떻게 보존해야 하는지 알려주고, UX/디자인 의사결정 관련 논문은 그 기억이 화면에서 어떤 우선순위와 설명 구조로 나타나야 하는지 보여줍니다. 한국어/로컬 맥락 논문은 글로벌 AI 패턴을 그대로 가져오는 것이 아니라 Chris의 언어, 한국 사용자, 삼성·LG에서 익힌 제품 현실감에 맞게 다시 번역해야 한다는 신호를 줍니다. Chris에게는 이 흐름이 OBD 루프를 설계할 때 중요한 기준이 됩니다. 논문을 많이 읽었다는 사실보다, 어떤 정보를 기억해야 하고, 어떤 근거를 남겨야 하며, 어떤 순간에 화면이 판단을 도와야 하는지까지 제품 언어로 바꿔볼 수 있는 주간이기 때문입니다. 결국 ' },
      { text: `${weekLabel}의 논문들은 AI UX를 “답변 생성”이 아니라 “맥락을 축적하고, 의미를 압축하고, 다음 행동을 선택하게 돕는 운영 구조”로 보게 만듭니다.`, emphasis: true },
      { text: ' 이 관점은 Research 탭의 논문 카드, OBD Map의 루프, 그리고 앞으로의 One UI 탐구가 서로 따로 노는 것이 아니라 하나의 판단 시스템으로 이어져야 한다는 방향을 강화합니다.' },
    ],
  }
}

function renderTextSegments(segments: TextSegment[]) {
  return segments.map((segment, index) => (
    segment.emphasis ? <strong key={`${segment.text}-${index}`}>{segment.text}</strong> : <span key={`${segment.text}-${index}`}>{segment.text}</span>
  ))
}

function buildResearchDetailParagraphs(item: ResearchBoardItem): TextSegment[][] {
  const ownerName = laneLabel(item.lane)
  const validationCopy = item.status === 'friday_final_pick'
    ? `Muyeol이 ${item.validationStatus}로 확인한 Friday final pick이며, ${item.isoWeek} 안에서 score ${item.score.toFixed(1)}로 선별된 핵심 후보입니다.`
    : `${item.isoWeek}의 daily candidate이며, 현재 ${item.validationStatus} 검증 상태로 추적 중인 후보입니다.`

  return [
    [
      { text: `${item.title}은 ${ownerName}가 수집한 리서치 흐름에서 ` },
      { text: item.summary, emphasis: true },
      { text: ` ${validationCopy}` },
    ],
    [
      { text: 'Chris 관점에서는 ' },
      { text: item.chrisRelevance, emphasis: true },
      { text: '로 읽힙니다.' },
    ],
    [
      { text: `출처는 ${item.sourceVenue}이며 접근 조건은 ${item.sourceAccess}입니다. ` },
      { text: `한국어/로컬 근거 상태는 ${item.koreanSourceStatus}`, emphasis: true },
      { text: `이고, 중복 검토 메모는 ${item.duplicateSignal}입니다.` },
    ],
    [
      { text: '따라서 이 항목은 단순 카드 요약이 아니라 ' },
      { text: '“핵심 주장 → Chris relevance → 검증 상태 → 출처/접근성 → 중복·로컬 맥락”', emphasis: true },
      { text: '까지 한 번에 판단하기 위한 상세 내용으로 다룹니다.' },
    ],
  ]
}

function renderTextSegmentParagraphs(paragraphs: TextSegment[][]) {
  return paragraphs.map((paragraph, index) => (
    <p className="research-detail-segments" key={`research-detail-paragraph-${index}`}>
      {renderTextSegments(paragraph)}
    </p>
  ))
}

function buildValidatedPaperSynthesis(item: ResearchBoardItem) {
  const summarySegments: TextSegment[] = [
    { text: `${item.title}은 ` },
    { text: 'Muyeol이 GO로 확인한 Friday final pick', emphasis: true },
    { text: '입니다. 핵심 주장은 ' },
    { text: item.summary, emphasis: true },
    { text: '입니다.' },
  ]
  const detailParagraphs = buildResearchDetailParagraphs(item)

  return { summarySegments, detailParagraphs }
}

function ResearchBilingualTitle({ item }: { item: ResearchBoardItem }) {
  return (
    <>
      <span className="research-title-en">{item.title}</span>
      {item.titleKo ? <span className="research-title-ko">{item.titleKo}</span> : null}
    </>
  )
}

function ResearchDetailPanel({ item, generatedAt, policy }: { item: ResearchBoardItem; generatedAt: string; policy: string }) {
  const primaryHref = primarySourceHref(item.sourceUrlOrId)
  const validatedSynthesis = item.status === 'friday_final_pick' ? buildValidatedPaperSynthesis(item) : null

  return (
    <article className="content-card research-detail-card" aria-label="Selected research item detail">
      <div className="research-detail-header">
        <div>
          <p className="card-kicker">{laneLabel(item.lane)}</p>
          <h3><ResearchBilingualTitle item={item} /></h3>
        </div>
        <span className="status-chip">score {item.score.toFixed(1)}</span>
      </div>

      <div className="research-detail-layout">
        <div className={`research-detail-thumb ${item.lane}`} aria-hidden="true">
          <span>{item.thumbnailLabel}</span>
          <small>{item.dateKst}</small>
        </div>
        <div className="research-detail-copy">
          {validatedSynthesis ? (
            <section className="validated-detail-synthesis" aria-label="Validated paper synthesis">
              <div>
                <strong>상세 내용</strong>
                <div className="research-detail-paragraphs">{renderTextSegmentParagraphs(validatedSynthesis.detailParagraphs)}</div>
              </div>
              <div>
                <strong>핵심 요약</strong>
                <p className="research-detail-segments">{renderTextSegments(validatedSynthesis.summarySegments)}</p>
              </div>
            </section>
          ) : (
            <section className="validated-detail-synthesis" aria-label="Research detail synthesis">
              <div>
                <strong>상세 내용</strong>
                <div className="research-detail-paragraphs">{renderTextSegmentParagraphs(buildResearchDetailParagraphs(item))}</div>
              </div>
            </section>
          )}
          <p><strong>Chris relevance</strong>{item.chrisRelevance}</p>
          <div className="metadata-grid" aria-label="Research metadata">
            <span>Week: {item.isoWeek}</span>
            <span>Status: {item.status}</span>
            <span>Muyeol: {item.validationStatus}</span>
            <span>Publication: {item.publicationDate}</span>
            <span>Access: {item.sourceAccess}</span>
            <span>Korean source: {item.koreanSourceStatus}</span>
          </div>
          <div className="research-source-row">
            <p><strong>Source / ID</strong>{item.sourceUrlOrId}</p>
            {primaryHref ? (
              <a className="research-source-link" href={primaryHref} target="_blank" rel="noreferrer">
                안전한 공개 소스 열기
              </a>
            ) : null}
          </div>
          <p><strong>Venue</strong>{item.sourceVenue}</p>
          <p><strong>De-dup note</strong>{item.duplicateSignal}</p>
          <div className="research-graph-trace" aria-label="Research item graph breadcrumb">
            <span>Graph trace</span>
            <ol>
              {researchGraphTrace(item).map((node) => (
                <li key={node}>{node}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <p className="manifest-policy">{policy}</p>
      <p className="visual-generated-at">Generated: {generatedAt}</p>
    </article>
  )
}

function WeeklyResearchTrendPanel({ trend }: { trend: ReturnType<typeof buildWeeklyResearchTrend> }) {
  return (
    <section className="content-card weekly-research-trend" aria-label="Weekly research trend summary">
      <div className="weekly-research-trend-header">
        <p className="card-kicker">한주 논문 요약 트렌드</p>
        <h3><span>{trend.weekLabel}</span> 리서치 흐름</h3>
        <small>{trend.isoWeek} · Monday loop refresh</small>
      </div>
      <p>
        {trend.segments.map((segment, index) => (
          segment.emphasis ? <strong key={`${segment.text}-${index}`}>{segment.text}</strong> : <span key={`${segment.text}-${index}`}>{segment.text}</span>
        ))}
      </p>
    </section>
  )
}

function PlaceholderPanel({ tab }: { tab: Tab }) {
  return (
    <div className="dashboard-grid">
      <article className="content-card hero-card">
        <div>
          <p className="card-kicker">Next build target</p>
          <h3>{tab.title}</h3>
          <p>{tab.description}</p>
        </div>
        <div className="status-row" aria-label="Visual placeholder statuses">
          <span className="status-chip">Local only</span>
          <span className="status-chip muted">No live data</span>
        </div>
      </article>

      <MetricStrip />

      <article className="content-card list-card">
        <p className="card-kicker">Future list surface</p>
        <h3>Calm operating queue</h3>
        <div className="list-stack" aria-label="List placeholders">
          {listPlaceholders.map((label) => (
            <div className="list-item" key={label}>
              <span className="list-dot" />
              <div>
                <strong>{label}</strong>
                <p>Reserved layout row; real content is intentionally deferred.</p>
              </div>
            </div>
          ))}
        </div>
      </article>
    </div>
  )
}

function ArchitectureColumn({ title, branches }: { title: string; branches: ArchitectureBranch[] }) {
  return (
    <article className="content-card architecture-column">
      <div className="architecture-column-header">
        <p className="card-kicker">Hierarchy</p>
        <h3>{title}</h3>
      </div>

      <div className="architecture-tree">
        {branches.map((branch) => (
          <section className="architecture-node" key={branch.title}>
            <div className="node-heading">
              <strong>{branch.title}</strong>
              <span>{branch.intent}</span>
            </div>
            <ul>
              {branch.children.map((child) => (
                <li key={child}>{child}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  )
}

function DevArchitecturePanel() {
  return (
    <div className="architecture-grid" aria-label="Development hierarchy architecture">
      <article className="content-card architecture-summary">
        <p className="card-kicker">Dev whole map</p>
        <h3>2장으로 읽는 운영 화면과 데이터 계약</h3>
        <p>
          첫 장은 Chris → Karina → Agent Team → Muyeol → Chris로 돌아오는 실제 운영 루프,
          두 번째 장은 그 루프가 화면에 올라오기 전에 통과해야 하는 public-safe data contract입니다.
          이미지 다이어그램이 아니라 dashboard 안에서 바로 검토하는 구성으로 잡았습니다.
        </p>
        <div className="status-row">
          <span className="status-chip">No credentials</span>
          <span className="status-chip muted">Markdown-first</span>
          <span className="status-chip muted">Two screens</span>
        </div>
      </article>

      <ArchitectureSpreadPanel />

      <ArchitectureColumn title="Product IA" branches={productBranches} />
      <ArchitectureColumn title="Local Data Layer" branches={dataBranches} />
    </div>
  )
}


function DesignDnaPanel() {
  const coreClusters = designDnaCompressedClusters.filter((cluster) => cluster.group === 'Core DNA')
  const expressionClusters = designDnaCompressedClusters.filter((cluster) => cluster.group === 'Expression Layer')
  const [dnaArchive, setDnaArchive] = useState<DnaArchiveManifest>(fallbackDnaArchive)
  const [midjourneyDnaArchive, setMidjourneyDnaArchive] = useState<DnaArchiveManifest>(fallbackDnaArchive)
  const [brandMockupAssets, setBrandMockupAssets] = useState<BrandMockupManifest>(fallbackBrandMockupAssets)
  const [selectedDnaAsset, setSelectedDnaAsset] = useState<DnaArchiveItem | null>(null)
  const [selectedBrandAsset, setSelectedBrandAsset] = useState<BrandAssetSelection | null>(null)
  const [activeDesignDnaSection, setActiveDesignDnaSection] = useState<'system' | 'dashboard' | 'brandAsset'>('system')
  const [activeDnaDashboardSource, setActiveDnaDashboardSource] = useState<'gpt' | 'midjourney'>('gpt')
  const [activeBrandAssetLane, setActiveBrandAssetLane] = useState<'brandMockup' | 'midjourneyMockup'>('brandMockup')
  const [activeBrandAssetSource, setActiveBrandAssetSource] = useState<string>('coffee-mockup-assets')
  const [activeMidjourneyMockupSource, setActiveMidjourneyMockupSource] = useState<string>('coffee')
  const brandMockupSubtabNavRef = useRef<HTMLDivElement | null>(null)
  const midjourneyMockupSubtabNavRef = useRef<HTMLDivElement | null>(null)
  const [isDnaPrinciplesOpen, setIsDnaPrinciplesOpen] = useState(false)
  const [dnaPrinciplesText, setDnaPrinciplesText] = useState('')
  const [dnaPrinciplesError, setDnaPrinciplesError] = useState('')
  const [copiedDnaPromptId, setCopiedDnaPromptId] = useState<string | null>(null)

  const handleCopyDnaPrompt = async (assetId: string, promptText: string) => {
    try {
      await navigator.clipboard.writeText(promptText)
      setCopiedDnaPromptId(assetId)
      window.setTimeout(() => setCopiedDnaPromptId((current) => (current === assetId ? null : current)), 1600)
    } catch {
      setCopiedDnaPromptId(null)
    }
  }

  const handleOpenDnaPrinciples = async () => {
    setIsDnaPrinciplesOpen(true)

    if (dnaPrinciplesText || dnaPrinciplesError) return

    try {
      const response = await fetch(designDnaSystemPrinciplesDocHref, { cache: 'no-store' })
      if (!response.ok) throw new Error(`Design DNA 원칙 문서 로드 실패: ${response.status}`)
      setDnaPrinciplesText(await response.text())
    } catch (error) {
      setDnaPrinciplesError(error instanceof Error ? error.message : 'Design DNA 원칙 문서를 불러오지 못했습니다.')
    }
  }

  useEffect(() => {
    let isMounted = true
    Promise.all([loadDnaArchive(), loadMidjourneyDnaArchive(), loadBrandMockupAssets()]).then(([loadedArchive, loadedMidjourneyArchive, loadedBrandMockupAssets]) => {
      if (!isMounted) return
      setDnaArchive(loadedArchive)
      setMidjourneyDnaArchive(loadedMidjourneyArchive)
      setBrandMockupAssets(loadedBrandMockupAssets)
    })
    return () => {
      isMounted = false
    }
  }, [])

  const brandMockupCollections = brandMockupAssets.collections

  useEffect(() => {
    const nav = brandMockupSubtabNavRef.current
    if (!nav || activeBrandAssetLane !== 'brandMockup') return

    const updateBrandMockupIndicator = () => {
      const activeButton = nav.querySelector<HTMLButtonElement>('.brand-mockup-subtab.active')
      if (!activeButton) {
        nav.style.setProperty('--brand-mockup-subtab-indicator-opacity', '0')
        return
      }

      const navBox = nav.getBoundingClientRect()
      const buttonBox = activeButton.getBoundingClientRect()
      nav.style.setProperty('--brand-mockup-subtab-indicator-left', `${buttonBox.left - navBox.left + nav.scrollLeft}px`)
      nav.style.setProperty('--brand-mockup-subtab-indicator-width', `${buttonBox.width}px`)
      nav.style.setProperty('--brand-mockup-subtab-indicator-opacity', '1')
    }

    updateBrandMockupIndicator()
    const animationFrame = window.requestAnimationFrame(updateBrandMockupIndicator)
    window.addEventListener('resize', updateBrandMockupIndicator)
    nav.addEventListener('scroll', updateBrandMockupIndicator, { passive: true })

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', updateBrandMockupIndicator)
      nav.removeEventListener('scroll', updateBrandMockupIndicator)
    }
  }, [activeDesignDnaSection, activeBrandAssetLane, activeBrandAssetSource, brandMockupCollections.length])

  useEffect(() => {
    const nav = midjourneyMockupSubtabNavRef.current
    if (!nav || activeBrandAssetLane !== 'midjourneyMockup') return

    const updateMidjourneyMockupIndicator = () => {
      const activeButton = nav.querySelector<HTMLButtonElement>('.brand-mockup-subtab.active')
      if (!activeButton) {
        nav.style.setProperty('--brand-mockup-subtab-indicator-opacity', '0')
        return
      }

      const navBox = nav.getBoundingClientRect()
      const buttonBox = activeButton.getBoundingClientRect()
      nav.style.setProperty('--brand-mockup-subtab-indicator-left', `${buttonBox.left - navBox.left + nav.scrollLeft}px`)
      nav.style.setProperty('--brand-mockup-subtab-indicator-width', `${buttonBox.width}px`)
      nav.style.setProperty('--brand-mockup-subtab-indicator-opacity', '1')
    }

    updateMidjourneyMockupIndicator()
    const animationFrame = window.requestAnimationFrame(updateMidjourneyMockupIndicator)
    window.addEventListener('resize', updateMidjourneyMockupIndicator)
    nav.addEventListener('scroll', updateMidjourneyMockupIndicator, { passive: true })

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', updateMidjourneyMockupIndicator)
      nav.removeEventListener('scroll', updateMidjourneyMockupIndicator)
    }
  }, [activeDesignDnaSection, activeBrandAssetLane, activeMidjourneyMockupSource, brandMockupAssets.examples?.length])

  const dnaTotalItems = dnaArchive.items.length
  const midjourneyDnaTotalItems = midjourneyDnaArchive.items.length
  const activeDnaDashboardArchive = activeDnaDashboardSource === 'gpt' ? dnaArchive : midjourneyDnaArchive
  const activeDnaDashboardItems = activeDnaDashboardArchive.items
  const latestDnaDate = activeDnaDashboardItems.at(-1)?.created ?? 'pending'
  const activeDnaDashboardLabel = activeDnaDashboardSource === 'gpt' ? 'GPT Image 2.5 loop' : 'Midjourney manual'
  const activeDnaDashboardCopy = activeDnaDashboardSource === 'gpt'
    ? 'GoYJ 루프에서 GPT Image 2.5로 만든 후보 중 Chris가 저장한 그래픽 재료입니다. 앞으로도 월/수/금 루프는 이 레일에 계속 쌓입니다.'
    : 'Chris가 Midjourney에 수동 입력해 만든 결과만 따로 저장하는 레일입니다. 같은 프롬프트 계열의 Midjourney 해석을 GPT 레일과 분리해서 비교할 수 있습니다.'
  const activeBrandMockupCollection = brandMockupCollections.find((collection) => collection.id === activeBrandAssetSource) ?? brandMockupCollections[0]
  const allBrandAssetExamples = brandMockupAssets.examples ?? []
  const midjourneyMockupGroups = [
    {
      id: 'coffee',
      title: 'Coffee Mockup',
      examples: allBrandAssetExamples.filter((example) => !example.tabId || example.tabId === 'coffee'),
    },
    {
      id: 'outdoor-mockup',
      title: 'Outdoor Mockup',
      examples: allBrandAssetExamples.filter((example) => example.tabId === 'outdoor-mockup'),
    },
    {
      id: 'package-mockup',
      title: 'Package Mockup',
      examples: allBrandAssetExamples.filter((example) => example.tabId === 'package-mockup'),
    },
  ]
  const activeMidjourneyMockupGroup = midjourneyMockupGroups.find((group) => group.id === activeMidjourneyMockupSource) ?? midjourneyMockupGroups[0]
  const selectedDnaAssetDownloadSrc = selectedDnaAsset?.highResDownloadSrc ?? selectedDnaAsset?.highResImageSrc
  const selectedDnaAssetDownloadHref = selectedDnaAssetDownloadSrc
    ? selectedDnaAssetDownloadSrc.startsWith('http')
      ? selectedDnaAssetDownloadSrc
      : toAppAssetSrc(selectedDnaAssetDownloadSrc)
    : undefined

  return (
    <div className="design-dna-shell design-dna-single-page">
      <nav className="design-dna-section-tabs" aria-label="Design DNA sections">
        <button
          type="button"
          className={activeDesignDnaSection === 'system' ? 'design-dna-section-tab active' : 'design-dna-section-tab'}
          aria-pressed={activeDesignDnaSection === 'system'}
          onClick={() => setActiveDesignDnaSection('system')}
        >
          <span>Design DNA</span>
          <small>principles / prompt packages</small>
        </button>
        <button
          type="button"
          className={activeDesignDnaSection === 'dashboard' ? 'design-dna-section-tab active' : 'design-dna-section-tab'}
          aria-pressed={activeDesignDnaSection === 'dashboard'}
          onClick={() => setActiveDesignDnaSection('dashboard')}
        >
          <span>DNA Dashboard</span>
          <small>{dnaTotalItems} GPT · {midjourneyDnaTotalItems} Midjourney</small>
        </button>
        <button
          type="button"
          className={activeDesignDnaSection === 'brandAsset' ? 'design-dna-section-tab active' : 'design-dna-section-tab'}
          aria-pressed={activeDesignDnaSection === 'brandAsset'}
          onClick={() => setActiveDesignDnaSection('brandAsset')}
        >
          <span>DNA Brand Asset</span>
          <small>moodboard / mockup</small>
        </button>
      </nav>

      {activeDesignDnaSection === 'system' ? (
        <>
      <section className="content-card design-dna-unified-hero" aria-label="Hermes Design DNA declaration">
        <div>
          <p className="card-kicker">Hermes Design DNA · GoYJ Review Applied</p>
          <h3>헤르메스는 사람의 상황과 의도를 읽고, 더 나은 디자인 판단으로 이어지게 돕습니다.</h3>
          <p>
            Chris Archive의 60개 이미지는 마음에 든 스타일을 모아둔 자료가 아니라, Chris가 좋은 경험과 좋은 브랜드에서 반복해서 감지한 기준입니다.
            GoYJ 리뷰를 거쳐 그 기준을 디자인 언어로 정리하고, 앞으로 만들 브랜드 에셋이 어떤 태도와 질감을 가져야 하는지 한 흐름으로 묶었습니다.
          </p>
          <div className="chris-design-system-actions design-dna-principles-actions" aria-label="Design DNA system principles actions">
            <button type="button" className="chris-design-system-button" onClick={handleOpenDnaPrinciples}>
              Design DNA 시스템 원칙 보기
            </button>
            <a className="chris-design-system-download" href={designDnaSystemPrinciplesDocHref} download="design-dna-system-principles.md">
              MD 다운로드
            </a>
          </div>
        </div>
        <figure className="design-dna-hero-image">
          <img
            src={publicAssetPath('/assets/design-dna/section-heroes/2026-11-14/human-context-paper-fold-19x10-2026-11-14.jpg')}
            alt="따뜻한 종이 접힘과 깊은 navy 표면이 만나는 Hermes의 사람 맥락과 디자인 판단 hero graphic"
            loading="eager"
            decoding="async"
          />
        </figure>
      </section>

      <section className="content-card design-dna-archive-brief">
        <p className="card-kicker">Chris Archive Evidence</p>
        <h3>Archive에서 얻은 것은 이미지 스타일이 아니라 판단의 반복 구조입니다.</h3>
        <p>
          60개 reference에서 Karina와 GoYJ가 얻은 것은 특정 포스터, 로고, 문구, 색 비율이 아닙니다.
          남긴 것은 보호되는 맥락, 따뜻한 시스템 지성, 조용한 신호 리듬, 촉각적 물성, editorial evidence 같은 반복 원리입니다.
        </p>
        <div className="design-dna-value-grid" aria-label="What Chris Archive gave Hermes Design DNA">
          {chrisArchiveExtractionCards.map((item) => (
            <article className="design-dna-value-card inline" key={item.title}>
              <p className="card-kicker">Archive learning</p>
              <h4>{item.title}</h4>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="content-card design-dna-generation-method" aria-label="GoYJ visual style generation method">
        <div className="design-dna-method-copy">
          <p className="card-kicker">GoYJ Visual Style Method · 2026-09-28</p>
          <h3>후보를 만들기 전에 서로 다른 archive axis를 먼저 배치합니다.</h3>
          <p>
            오늘 확정한 생성 방식은 하나의 예쁜 스타일을 반복하는 것이 아니라, Chris Archive 안의 서로 다른 미감 축을 먼저 고르고
            각 후보가 다른 조형 문법을 갖도록 만드는 방식입니다. capsule, circle, contour line 같은 익숙한 기본값에 수렴하지 않도록
            후보 간 거리를 먼저 설계합니다.
          </p>
          <div className="chris-design-system-actions design-dna-principles-actions" aria-label="Visual style generation method actions">
            <a
              className="chris-design-system-download"
              href={designDnaVisualStyleMethodDocHref}
              download="design-dna-visual-style-generation-method-2026-09-28.md"
            >
              생성방식 MD 다운로드
            </a>
          </div>
        </div>
        <div className="design-dna-method-axis-grid" aria-label="2026-09-28 visual style axes">
          {designDnaVisualStyleAxes.map((axis) => (
            <article className="design-dna-method-axis" key={axis.label}>
              <span>{axis.label}</span>
              <strong>{axis.title}</strong>
              <small>{axis.role}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="design-dna-infographic-section core-map" aria-label="Compressed Design DNA core axes infographic">
        <div className="section-heading compact">
          <p className="card-kicker">Core DNA</p>
          <h3>먼저 느껴져야 하는 3개의 중심축</h3>
        </div>
        <div className="content-card design-dna-axis-map">
          <figure className="design-dna-section-hero-image">
            <img
              src={publicAssetPath('/assets/design-dna/section-heroes/2026-11-14/core-axes-paper-stripes-19x10-2026-11-14.jpg')}
              alt="navy, warm white, coral, pale blue의 종이 표면이 나란히 놓인 Core DNA 3개 중심축 hero graphic"
              loading="eager"
              decoding="async"
            />
          </figure>
          <div className="axis-map-cards">
            {coreClusters.map((cluster, index) => (
              <article className={`axis-map-card axis-${index + 1}`} key={cluster.title}>
                <span className="axis-map-number">0{index + 1}</span>
                <div className="axis-map-copy">
                  <h4>{cluster.title.replace(/^\d+\.\s*/, '')}</h4>
                  <p>{cluster.summary}</p>
                </div>
                <div className="design-dna-dimension-cloud compact" aria-label={`${cluster.title} signals`}>
                  {cluster.signals.map((signal) => <span key={signal}>{signal}</span>)}
                </div>
                <p className="cluster-use"><strong>Asset use:</strong> {cluster.assetUse}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="design-dna-infographic-section expression-map" aria-label="Expression layer infographic">
        <div className="section-heading compact">
          <p className="card-kicker">Expression Layer</p>
          <h3>브랜드 표면을 만드는 2개의 표현축</h3>
        </div>
        <div className="content-card expression-layer-map">
          <figure className="design-dna-section-hero-image">
            <img
              src={publicAssetPath('/assets/design-dna/section-heroes/2026-11-14/expression-axes-paper-arcs-19x10-2026-11-14.jpg')}
              alt="deep blue와 vermilion 종이 아치가 겹치는 Expression Layer 2개 표현축 hero graphic"
              loading="eager"
              decoding="async"
            />
          </figure>
          <div className="expression-layer-list">
            {expressionClusters.map((cluster, index) => (
              <article className={`expression-layer-card layer-${index + 1}`} key={cluster.title}>
                <span className="expression-layer-index">0{index + 4}</span>
                <div className="expression-layer-copy">
                  <h4>{cluster.title.replace(/^\d+\.\s*/, '')}</h4>
                  <p>{cluster.summary}</p>
                </div>
                <div className="design-dna-dimension-cloud compact" aria-label={`${cluster.title} signals`}>
                  {cluster.signals.map((signal) => <span key={signal}>{signal}</span>)}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="content-card package-system-card" aria-label="First asset direction">
        <p className="card-kicker">First Asset Direction</p>
        <h3>첫 생성은 App Icon보다 넓은 개념의 Hermes Presence Mark가 좋습니다.</h3>
        <p>
          GoYJ 리뷰 기준으로, 바로 패키지 라벨이나 복잡한 dashboard로 가기보다 Hermes의 조용한 존재감을 가장 작고 강하게 검증할 수 있는
          Presence Mark부터 시작하는 것이 안전합니다. 성공하면 archive cover, AI dashboard card, OBD signal, package seal로 확장할 수 있습니다.
        </p>
        <div className="design-dna-equation" aria-label="Presence mark equation">
          <span>Protected Human Context</span>
          <strong>×</strong>
          <span>Warm-Cool Intelligence</span>
          <strong>×</strong>
          <span>Quiet Signal Rhythm</span>
          <strong>×</strong>
          <span>Soft Object</span>
        </div>
      </section>

      <section className="design-dna-prompt-grid" aria-label="Hermes brand asset prompt package">
        {designDnaPromptPackage.map((item, index) => (
          <article className={index === 0 ? 'content-card design-dna-prompt-card recommended' : 'content-card design-dna-prompt-card'} key={item.name}>
            <p className="card-kicker">{index === 0 ? 'Recommended first' : 'Prompt package'}</p>
            <h4>{item.name}</h4>
            <p>{item.prompt}</p>
            <div className="prompt-negative">
              <strong>Negative / guardrail</strong>
              <span>{item.negative}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="content-card design-dna-never-card" aria-label="What Hermes should never become">
        <p className="card-kicker">What Hermes should never become</p>
        <h3>기술 설명보다 감각적 존재감이 먼저 와야 합니다.</h3>
        <ul>
          <li>generic AI startup neon / sparkle / blob aesthetic</li>
          <li>robot, brain, mascot, surveillance dashboard metaphor</li>
          <li>감정·건강·업무 데이터를 단정하거나 평가하는 tone</li>
          <li>KPI 압박감이 강한 enterprise dashboard</li>
          <li>제3자 브랜드명, 문구, 로고, 포스터 레이아웃 복제</li>
          <li>과한 chrome, liquid metal, rainbow gradient를 핵심 문법으로 쓰는 것</li>
        </ul>
      </section>
        </>
      ) : activeDesignDnaSection === 'dashboard' ? (
        <section className="dna-dashboard-panel" aria-label="GoYJ selected DNA dashboard">
          <div className="content-card dna-dashboard-overview">
            <div>
              <p className="card-kicker">DNA Dashboard · {activeDnaDashboardLabel}</p>
              <h3>GPT Image 2.5 루프와 Midjourney 수동 결과를 분리해서 쌓습니다.</h3>
              <p>{activeDnaDashboardCopy}</p>
              <p className="manifest-policy">이 화면은 빠른 탐색을 위한 미리보기를 우선 제공합니다. 4K/HQ 원본이 연결된 작품은 상세의 <strong>고화질 다운로드</strong>에서 받을 수 있습니다.</p>
              <div className="dna-dashboard-source-tabs" aria-label="DNA Dashboard source split">
                <button
                  type="button"
                  className={activeDnaDashboardSource === 'gpt' ? 'dna-dashboard-source-tab active' : 'dna-dashboard-source-tab'}
                  aria-pressed={activeDnaDashboardSource === 'gpt'}
                  onClick={() => setActiveDnaDashboardSource('gpt')}
                >
                  <span>GPT Image 2.5</span>
                  <small>{dnaTotalItems} loop assets</small>
                </button>
                <button
                  type="button"
                  className={activeDnaDashboardSource === 'midjourney' ? 'dna-dashboard-source-tab active' : 'dna-dashboard-source-tab'}
                  aria-pressed={activeDnaDashboardSource === 'midjourney'}
                  onClick={() => setActiveDnaDashboardSource('midjourney')}
                >
                  <span>Midjourney</span>
                  <small>{midjourneyDnaTotalItems} manual assets</small>
                </button>
              </div>
              <div className="chris-design-system-actions design-dna-principles-actions" aria-label="Design DNA system principles actions">
                <button type="button" className="chris-design-system-button" onClick={handleOpenDnaPrinciples}>
                  Design DNA 시스템 원칙 보기
                </button>
                <a className="chris-design-system-download" href={designDnaSystemPrinciplesDocHref} download="design-dna-system-principles.md">
                  MD 다운로드
                </a>
              </div>
            </div>
            <div className="chris-archive-stats" aria-label="DNA Dashboard stats">
              <span><strong>{activeDnaDashboardItems.length}</strong> saved assets</span>
              <span><strong>{latestDnaDate}</strong> latest</span>
            </div>
          </div>

          <div className="dna-generated-grid" aria-label={`Saved ${activeDnaDashboardLabel} DNA assets`}>
            {activeDnaDashboardItems.map((item, index) => (
              <button type="button" className="dna-generated-tile" key={item.id} onClick={() => setSelectedDnaAsset(item)}>
                <span className="dna-generated-tile-media" aria-hidden="true">
                  <img src={toAppAssetSrc(item.imageSrc)} alt="" loading={index < 8 ? 'eager' : 'lazy'} decoding="async" />
                </span>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{item.title}</strong>
                <small>{item.created}</small>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <section className="dna-brand-asset-panel" aria-label="DNA Brand Asset moodboard">
          <div className="content-card dna-brand-asset-overview">
            <div>
              <p className="card-kicker">DNA Brand Asset · Moodboard</p>
              <h3>Design DNA를 실제 브랜드 에셋과 목업으로 확장하는 공간입니다.</h3>
              <p>
                Coffee, Outdoor, Package mockup reference는 Brand Mockup Assets 아래에서 컬렉션별로 관리하고, Midjourney+Mockup 결과는 별도 탭에서 관리합니다. Chris Archive와 DNA Dashboard에서 고른 모티프를 실제 브랜드 표면으로 검증합니다.
              </p>
              <div className="dna-dashboard-source-tabs" aria-label="DNA Brand Asset source split">
                <button
                  type="button"
                  className={activeBrandAssetLane === 'brandMockup' ? 'dna-dashboard-source-tab active' : 'dna-dashboard-source-tab'}
                  aria-pressed={activeBrandAssetLane === 'brandMockup'}
                  onClick={() => setActiveBrandAssetLane('brandMockup')}
                >
                  <span>Brand Mockup Assets</span>
                  <small>{brandMockupCollections.length} collections</small>
                </button>
                <button
                  type="button"
                  className={activeBrandAssetLane === 'midjourneyMockup' ? 'dna-dashboard-source-tab active' : 'dna-dashboard-source-tab'}
                  aria-pressed={activeBrandAssetLane === 'midjourneyMockup'}
                  onClick={() => setActiveBrandAssetLane('midjourneyMockup')}
                >
                  <span>Midjourney + Mockup</span>
                  <small>manual synthesis</small>
                </button>
              </div>
            </div>
          </div>
          {activeBrandAssetLane === 'brandMockup' && brandMockupCollections.length > 0 ? (
            <>
              <div
                className="dna-dashboard-source-tabs brand-mockup-subtabs"
                aria-label="Brand Mockup Assets collections"
                ref={brandMockupSubtabNavRef}
              >
                {brandMockupCollections.map((collection) => (
                  <button
                    type="button"
                    className={activeBrandAssetSource === collection.id ? 'dna-dashboard-source-tab brand-mockup-subtab active' : 'dna-dashboard-source-tab brand-mockup-subtab'}
                    aria-pressed={activeBrandAssetSource === collection.id}
                    onClick={() => setActiveBrandAssetSource(collection.id)}
                    key={collection.id}
                  >
                    <span>{collection.title}</span>
                    <small>{collection.items.length} assets</small>
                  </button>
                ))}
                <span className="brand-mockup-subtab-indicator" aria-hidden="true" />
              </div>
              {activeBrandMockupCollection ? (
                <section className="content-card dna-brand-mockup-collection" aria-label={`${activeBrandMockupCollection.title} moodboard`}>
                  <div className="dna-brand-mockup-header">
                    <div>
                      <p className="card-kicker">Brand Mockup Assets</p>
                      <h4>{activeBrandMockupCollection.title}</h4>
                      <p>{activeBrandMockupCollection.description}</p>
                    </div>
                    <span>{activeBrandMockupCollection.items.length} assets</span>
                  </div>
                  <div className="dna-brand-mockup-grid" aria-label={`${activeBrandMockupCollection.title} moodboard`}>
                    {activeBrandMockupCollection.items.map((item) => (
                      <button
                        type="button"
                        className="dna-brand-mockup-tile"
                        key={item.id}
                        onClick={() => setSelectedBrandAsset({ item, collection: activeBrandMockupCollection, lane: 'Mockup' })}
                      >
                        <img src={toAppAssetSrc(item.previewImageSrc ?? item.imageSrc)} alt={item.title} loading="lazy" decoding="async" />
                        <span className="dna-brand-mockup-caption">
                          <strong>{item.title}</strong>
                          <span>{item.description}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}
            </>
          ) : activeBrandAssetLane === 'midjourneyMockup' && allBrandAssetExamples.length > 0 ? (
            <>
              <div
                className="dna-dashboard-source-tabs brand-mockup-subtabs midjourney-mockup-subtabs"
                aria-label="Midjourney + Mockup collections"
                ref={midjourneyMockupSubtabNavRef}
              >
                {midjourneyMockupGroups.map((group) => {
                  const itemCount = group.examples.reduce((sum, example) => sum + example.items.length, 0)
                  return (
                    <button
                      type="button"
                      className={activeMidjourneyMockupSource === group.id ? 'dna-dashboard-source-tab brand-mockup-subtab active' : 'dna-dashboard-source-tab brand-mockup-subtab'}
                      aria-pressed={activeMidjourneyMockupSource === group.id}
                      onClick={() => setActiveMidjourneyMockupSource(group.id)}
                      key={group.id}
                    >
                      <span>{group.title}</span>
                      <small>{itemCount} assets</small>
                    </button>
                  )
                })}
                <span className="brand-mockup-subtab-indicator" aria-hidden="true" />
              </div>
              {activeMidjourneyMockupGroup.examples.length > 0 ? (
                <div className="dna-brand-example-stack" aria-label={`${activeMidjourneyMockupGroup.title} examples`}>
                  {activeMidjourneyMockupGroup.examples.map((brandAssetExample) => (
                    <section className="content-card dna-brand-mockup-collection" aria-label={`${brandAssetExample.title} moodboard`} key={brandAssetExample.id}>
                      <div className="dna-brand-mockup-header">
                        <div>
                          <p className="card-kicker">Midjourney + Mockup · {activeMidjourneyMockupGroup.title}</p>
                          <h4>{brandAssetExample.title}</h4>
                          <p>{brandAssetExample.description}</p>
                        </div>
                        <span>{brandAssetExample.items.length} assets{brandAssetExample.logoText ? ` · ${brandAssetExample.logoText}` : ''}</span>
                      </div>
                      <div className="dna-brand-mockup-grid" aria-label={`${brandAssetExample.title} moodboard`}>
                        {brandAssetExample.items.map((item) => (
                          <button
                            type="button"
                            className="dna-brand-mockup-tile"
                            key={item.id}
                            onClick={() => setSelectedBrandAsset({ item, collection: brandAssetExample, lane: 'Midjourney + Mockup' })}
                          >
                            <img src={toAppAssetSrc(item.previewImageSrc ?? item.imageSrc)} alt={item.title} loading="lazy" decoding="async" />
                            <span className="dna-brand-mockup-caption">
                              <strong>{item.title}</strong>
                              <span>{item.description}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <div className="content-card dna-brand-asset-empty-state" aria-label={`${activeMidjourneyMockupGroup.title} 준비 상태`}>
                  <p>준비중입니다</p>
                </div>
              )}
            </>
          ) : (
            <div className="content-card dna-brand-asset-empty-state" aria-label={`${activeBrandAssetLane === 'brandMockup' ? 'Brand Mockup Assets' : 'Midjourney plus mockup'} 준비 상태`}>
              <p>준비중입니다</p>
            </div>
          )}
        </section>
      )}

      {selectedDnaAsset ? (
        <div className="dna-generated-modal-backdrop" role="presentation" onClick={() => setSelectedDnaAsset(null)}>
          <article className="dna-generated-modal" role="dialog" aria-modal="true" aria-labelledby="dna-generated-modal-title" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="chris-archive-modal-close" onClick={() => setSelectedDnaAsset(null)} aria-label="DNA Dashboard 상세 팝업 닫기">
              ×
            </button>
            <div className="dna-generated-modal-media">
              <img src={toAppAssetSrc(selectedDnaAsset.imageSrc)} alt={`${selectedDnaAsset.title} generated full asset`} />
            </div>
            <div className="dna-generated-modal-copy">
              <p className="card-kicker">{selectedDnaAsset.created} · {selectedDnaAsset.sourceTool ?? activeDnaDashboardLabel} · {selectedDnaAsset.status}</p>
              <h3 id="dna-generated-modal-title">{selectedDnaAsset.title}</h3>
              <p>{selectedDnaAsset.analysis}</p>
              {selectedDnaAssetDownloadSrc && selectedDnaAssetDownloadHref ? (
                <div className="dna-high-res-download-row" aria-label="4K high-resolution download">
                  <a
                    className="chris-design-system-download dna-high-res-download"
                    href={selectedDnaAssetDownloadHref}
                    download={`${selectedDnaAsset.title.replace(/[^a-zA-Z0-9가-힣_-]+/g, '-').replace(/^-|-$/g, '') || 'dna-asset'}-4k${selectedDnaAssetDownloadSrc.toLowerCase().endsWith('.jpg') || selectedDnaAssetDownloadSrc.toLowerCase().endsWith('.jpeg') ? '.jpg' : '.png'}`}
                  >
                    {selectedDnaAsset.highResDownloadLabel ?? '4K 고화질 PNG 다운로드'}
                  </a>
                  <span>{selectedDnaAsset.highResWidth && selectedDnaAsset.highResHeight ? `${selectedDnaAsset.highResWidth} × ${selectedDnaAsset.highResHeight}` : (selectedDnaAsset.highResDownloadLabel ?? 'Kling 4K remaster')}</span>
                </div>
              ) : null}
              <div className="chris-archive-chip-row" aria-label="DNA clusters">
                {selectedDnaAsset.dnaClusters.map((cluster) => <span key={cluster}>{cluster}</span>)}
              </div>
              {selectedDnaAsset.midjourneyPrompt ? (
                <div className="prompt-negative midjourney-prompt-block">
                  <div className="dna-prompt-heading-row">
                    <strong>Midjourney prompt</strong>
                    <button
                      type="button"
                      className="dna-copy-prompt-button"
                      onClick={() => handleCopyDnaPrompt(selectedDnaAsset.id, selectedDnaAsset.midjourneyPrompt ?? '')}
                    >
                      {copiedDnaPromptId === selectedDnaAsset.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <code>{selectedDnaAsset.midjourneyPrompt}</code>
                </div>
              ) : null}
              <div className="prompt-negative">
                <strong>Generation prompt</strong>
                <span>{selectedDnaAsset.prompt}</span>
              </div>
              <p className="manifest-policy">{selectedDnaAsset.sourceTool === 'Midjourney' ? midjourneyDnaArchive.sourcePolicy : dnaArchive.sourcePolicy}</p>
            </div>
          </article>
        </div>
      ) : null}

      {selectedBrandAsset ? (
        <div className="dna-generated-modal-backdrop" role="presentation" onClick={() => setSelectedBrandAsset(null)}>
          <article className="dna-generated-modal dna-brand-asset-modal" role="dialog" aria-modal="true" aria-labelledby="dna-brand-asset-modal-title" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="chris-archive-modal-close" onClick={() => setSelectedBrandAsset(null)} aria-label="DNA Brand Asset 상세 팝업 닫기">
              ×
            </button>
            <div className="dna-generated-modal-media dna-brand-asset-modal-media">
              <img src={toAppAssetSrc(selectedBrandAsset.item.imageSrc)} alt={`${selectedBrandAsset.item.title} enlarged brand asset`} />
            </div>
            <div className="dna-generated-modal-copy dna-brand-asset-modal-copy">
              <p className="card-kicker">{selectedBrandAsset.lane} · {selectedBrandAsset.collection.created} · {selectedBrandAsset.collection.status}</p>
              <h3 id="dna-brand-asset-modal-title">{selectedBrandAsset.item.title}</h3>
              <p>{selectedBrandAsset.item.description}</p>
              {selectedBrandAsset.item.downloadSrc ? (
                <div className="dna-high-res-download-row" aria-label="Brand mockup download">
                  <a
                    className="chris-design-system-download dna-high-res-download"
                    href={toAppAssetSrc(selectedBrandAsset.item.downloadSrc)}
                    download={`${selectedBrandAsset.item.title.replace(/[^a-zA-Z0-9가-힣_-]+/g, '-').replace(/^-|-$/g, '') || 'brand-mockup'}-final.png`}
                  >
                    {selectedBrandAsset.item.downloadLabel ?? '목업 완성본 다운로드'}
                  </a>
                  <span>{selectedBrandAsset.item.width} × {selectedBrandAsset.item.height}</span>
                </div>
              ) : null}
              <div className="chris-archive-chip-row" aria-label="Brand asset metadata">
                <span>{selectedBrandAsset.collection.title}</span>
                <span>{selectedBrandAsset.item.width} × {selectedBrandAsset.item.height}</span>
                <span>{selectedBrandAsset.collection.items.length} assets</span>
                {selectedBrandAsset.collection.logoText ? <span>{selectedBrandAsset.collection.logoText}</span> : null}
              </div>
              <div className="prompt-negative brand-asset-detail-block">
                <strong>Collection note</strong>
                <span>{selectedBrandAsset.collection.description}</span>
              </div>
              {selectedBrandAsset.collection.synthesisTool || selectedBrandAsset.collection.sourceGraphic || selectedBrandAsset.collection.logoFont ? (
                <div className="brand-asset-detail-grid" aria-label="Synthesis details">
                  {selectedBrandAsset.collection.synthesisTool ? (
                    <div>
                      <strong>Synthesis tool</strong>
                      <span>{selectedBrandAsset.collection.synthesisTool}</span>
                    </div>
                  ) : null}
                  {selectedBrandAsset.collection.sourceGraphic ? (
                    <div>
                      <strong>Source graphic</strong>
                      <span>{selectedBrandAsset.collection.sourceGraphic}</span>
                    </div>
                  ) : null}
                  {selectedBrandAsset.collection.logoFont ? (
                    <div>
                      <strong>Logo treatment</strong>
                      <span>{selectedBrandAsset.collection.logoFont}</span>
                    </div>
                  ) : null}
                  <div>
                    <strong>Asset ID</strong>
                    <span>{selectedBrandAsset.item.id}</span>
                  </div>
                </div>
              ) : (
                <div className="brand-asset-detail-grid" aria-label="Mockup details">
                  <div>
                    <strong>Asset ID</strong>
                    <span>{selectedBrandAsset.item.id}</span>
                  </div>
                  <div>
                    <strong>Asset role</strong>
                    <span>Brand surface reference for applying Design DNA motifs.</span>
                  </div>
                </div>
              )}
              <p className="manifest-policy">{brandMockupAssets.sourcePolicy}</p>
            </div>
          </article>
        </div>
      ) : null}

      {isDnaPrinciplesOpen ? (
        <div className="chris-design-system-modal-backdrop" role="presentation" onClick={() => setIsDnaPrinciplesOpen(false)}>
          <article
            className="chris-design-system-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="design-dna-principles-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="chris-design-system-modal-header">
              <div>
                <p className="card-kicker">Design DNA · graphic motif system principles</p>
                <h3 id="design-dna-principles-title">Design DNA 시스템 원칙</h3>
              </div>
              <div className="chris-design-system-modal-controls">
                <a className="chris-design-system-download" href={designDnaSystemPrinciplesDocHref} download="design-dna-system-principles.md">
                  MD 다운로드
                </a>
                <button type="button" className="chris-archive-modal-close" onClick={() => setIsDnaPrinciplesOpen(false)} aria-label="Design DNA 시스템 원칙 팝업 닫기">
                  ×
                </button>
              </div>
            </div>
            <pre className="chris-design-system-document">{dnaPrinciplesError || dnaPrinciplesText || 'Design DNA 시스템 원칙 문서를 불러오는 중입니다.'}</pre>
          </article>
        </div>
      ) : null}
    </div>
  )
}

function ObdKnowledgeLoopPanel() {
  const [activeObdSubTab, setActiveObdSubTab] = useState<ObdSubTabId>(() => (
    window.location.hash === '#architecture' ? 'graph' : 'about'
  ))
  const currentSubTab = obdSubTabs.find((subTab) => subTab.id === activeObdSubTab) ?? obdSubTabs[0]

  function selectObdSubTab(subTab: ObdSubTabId) {
    setActiveObdSubTab(subTab)
    window.history.replaceState(null, '', subTab === 'about' ? '#about' : '#obd')
  }

  return (
    <div className="obd-knowledge-shell">
      <nav className="obd-subtab-nav" aria-label="OBD knowledge loop sections">
        {obdSubTabs.map((subTab) => (
          <button
            key={subTab.id}
            type="button"
            className={subTab.id === activeObdSubTab ? 'obd-subtab-button active' : 'obd-subtab-button'}
            aria-pressed={subTab.id === activeObdSubTab}
            onClick={() => selectObdSubTab(subTab.id)}
          >
            <span>{subTab.label}</span>
            <small>{subTab.eyebrow}</small>
          </button>
        ))}
      </nav>

      <section className="obd-subtab-intro" aria-live="polite">
        <p className="card-kicker">{currentSubTab.eyebrow}</p>
        <h3>{currentSubTab.label}</h3>
        <p>{currentSubTab.description}</p>
      </section>

      {activeObdSubTab === 'growth' ? (
        <ObdGrowthTimelinePanel />
      ) : activeObdSubTab === 'about' ? (
        <ChrisIntroPanel />
      ) : (
        <>
          <GraphRelationshipPanel />
          <DevArchitecturePanel />
        </>
      )}
    </div>
  )
}

const dissertationSubTabs: { id: DissertationSubTabId; label: string }[] = [
  { id: 'dissertation-idea-1', label: 'Dissertation Idea 01' },
  { id: 'dissertation-idea-2', label: 'Dissertation Idea 02' },
  { id: 'dissertation-idea-3', label: 'Dissertation Idea 03' },
  { id: 'publication-strategy', label: '투고 전략' },
  { id: 'references', label: 'References' },
]

function getInitialDissertationSubTab(): DissertationSubTabId {
  if (window.location.hash === '#dissertation-publication-strategy') return 'publication-strategy'
  if (window.location.hash === '#dissertation-idea-2') return 'dissertation-idea-2'
  if (window.location.hash === '#dissertation-idea-3') return 'dissertation-idea-3'
  if (window.location.hash === '#references') return 'references'
  return 'dissertation-idea-1'
}

function getDissertationSubTabHash(subTab: DissertationSubTabId) {
  return subTab === 'publication-strategy' ? '#dissertation-publication-strategy' : `#${subTab}`
}

function DissertationPanel() {
  const [activeSubTab, setActiveSubTab] = useState<DissertationSubTabId>(getInitialDissertationSubTab)

  function selectDissertationSubTab(subTab: DissertationSubTabId) {
    setActiveSubTab(subTab)
    window.history.replaceState(null, '', getDissertationSubTabHash(subTab))
  }

  return (
    <div className="dissertation-shell">
      <nav className="personal-ax-report-tabs dissertation-subtab-nav" aria-label="Dissertation sections">
        {dissertationSubTabs.map((subTab) => (
          <button
            key={subTab.id}
            type="button"
            className={subTab.id === activeSubTab ? 'active' : ''}
            aria-pressed={subTab.id === activeSubTab}
            onClick={() => selectDissertationSubTab(subTab.id)}
          >
            {subTab.label}
          </button>
        ))}
      </nav>

      {activeSubTab === 'dissertation-idea-1' ? (
        <PersonalAxReportPanel reportId="dissertation" />
      ) : activeSubTab === 'dissertation-idea-2' ? (
        <PersonalAxReportPanel reportId="dissertation-idea-2" />
      ) : activeSubTab === 'dissertation-idea-3' ? (
        <PersonalAxReportPanel reportId="dissertation-idea-3" />
      ) : activeSubTab === 'publication-strategy' ? (
        <DissertationPublicationStrategyPanel />
      ) : (
        <DissertationReferencesPanel />
      )}
    </div>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>(() => {
    const normalizedHash = window.location.hash === '#intro' || window.location.hash === '#about'
      ? '#obd'
      : window.location.hash === '#architecture'
        ? '#obd'
        : window.location.hash === '#team'
          ? '#home'
          : window.location.hash === '#dissertation' || window.location.hash === '#dissertation-idea-1' || window.location.hash === '#dissertation-idea-2' || window.location.hash === '#dissertation-idea-3' || window.location.hash === '#dissertation-publication-strategy' || window.location.hash === '#references'
            ? '#dissertation'
            : window.location.hash
    const hashTab = tabs.find((tab) => `#${tab.id}` === normalizedHash)
    return hashTab ?? tabs[0]
  })
  const [themeMode, setThemeMode] = useState<ThemeMode>(getInitialThemeMode)
  const [isMenuOpen, setIsMenuOpen] = useState(getInitialMenuOpen)
  const [selectedResearchIdFromMonthly, setSelectedResearchIdFromMonthly] = useState('')
  const workspaceTabNavRef = useRef<HTMLElement | null>(null)
  const activeTabGroup = getTabGroupForTab(activeTab.id)
  const bodyTabs = activeTabGroup.id === 'personal-ax' || activeTabGroup.id === 'corporate-ax'
    ? getTabsForGroup(activeTabGroup)
    : []
  const bodyGroupIntro = activeTabGroup.id === 'personal-ax'
    ? {
        eyebrow: 'Personal AX',
        title: 'Chris의 개인 지식과 감각을 정리하는 AX 공간',
        description: 'OBD Map, Research, Visual Archive, Report, Career를 통해 Chris가 모은 신호와 질문, 시각적 레퍼런스를 개인 운영체계처럼 연결해 보는 영역입니다.',
      }
    : activeTabGroup.id === 'corporate-ax'
      ? {
          eyebrow: 'Corporate AX',
          title: '브랜드 자산과 디자인 DNA를 구축하는 AX 공간',
          description: 'Chris Archive와 Design DNA, Design Radar를 중심으로 수집된 이미지, 미감, 언어, 구조와 외부 디자인 학습 기준을 장기적인 브랜드 시스템으로 정리합니다.',
        }
      : null
  const isDarkMode = themeMode === 'dark'

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode
    document.documentElement.style.colorScheme = themeMode
    window.localStorage.setItem('august-dashboard-theme', themeMode)
  }, [themeMode])

  useEffect(() => {
    const nav = workspaceTabNavRef.current
    if (!nav) return

    const updateWorkspaceIndicator = () => {
      const activeButton = nav.querySelector<HTMLButtonElement>('.workspace-tab-button.active')
      if (!activeButton) {
        nav.style.setProperty('--workspace-tab-indicator-opacity', '0')
        return
      }

      const navBox = nav.getBoundingClientRect()
      const buttonBox = activeButton.getBoundingClientRect()
      nav.style.setProperty('--workspace-tab-indicator-left', `${buttonBox.left - navBox.left + nav.scrollLeft}px`)
      nav.style.setProperty('--workspace-tab-indicator-top', `${buttonBox.bottom - navBox.top + nav.scrollTop - 2}px`)
      nav.style.setProperty('--workspace-tab-indicator-width', `${buttonBox.width}px`)
      nav.style.setProperty('--workspace-tab-indicator-opacity', '1')
    }

    updateWorkspaceIndicator()
    const animationFrame = window.requestAnimationFrame(updateWorkspaceIndicator)
    window.addEventListener('resize', updateWorkspaceIndicator)
    nav.addEventListener('scroll', updateWorkspaceIndicator, { passive: true })

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', updateWorkspaceIndicator)
      nav.removeEventListener('scroll', updateWorkspaceIndicator)
    }
  }, [activeTab.id, bodyTabs.length])

  function selectTab(tab: Tab, options: { closeMobileMenu?: boolean } = {}) {
    const { closeMobileMenu = true } = options
    setSelectedResearchIdFromMonthly('')
    setActiveTab(tab)
    if (closeMobileMenu && window.matchMedia('(max-width: 560px)').matches) {
      setIsMenuOpen(false)
    }
    window.history.replaceState(null, '', `#${tab.id}`)
  }

  function selectTabGroup(group: TabGroup) {
    const preferredTab = group.tabIds.includes(activeTab.id) ? activeTab : getTabsForGroup(group)[0]
    if (!preferredTab) return
    setSelectedResearchIdFromMonthly('')
    setActiveTab(preferredTab)
    window.history.replaceState(null, '', `#${preferredTab.id}`)
  }

  function openResearchItemFromWeekly(itemId: string) {
    const researchTab = tabs.find((tab) => tab.id === 'research')
    if (!researchTab) return
    setSelectedResearchIdFromMonthly(itemId)
    setActiveTab(researchTab)
    window.history.replaceState(null, '', '#research')
  }


  function toggleThemeMode() {
    setThemeMode((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
  }

  function toggleMenuOpen() {
    const currentScrollY = window.scrollY
    setIsMenuOpen((open) => !open)
    window.requestAnimationFrame(() => {
      const maxScrollY = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0)
      window.scrollTo({ top: Math.min(currentScrollY, maxScrollY), left: 0 })
    })
  }

  // This intentionally undocumented render mode is used only by the build-time
  // Chromium job. It keeps the generated, downloadable PDF limited to the
  // selected report instead of printing dashboard navigation and chrome.
  const pdfReportId = new URLSearchParams(window.location.search).get('pdfReport')
  if (pdfReportId === 'designer-ai-exposure') {
    return (
      <main className="personal-ax-pdf-render">
        <PersonalAxReportPanel reportId="designer-ai-exposure" />
      </main>
    )
  }

  return (
    <main className="app-shell">
      <header className="topbar" aria-label="Dashboard navigation">
        <div className="brand-block">
          <button type="button" className="brand-home-button" onClick={() => selectTab(tabs[0])}>
            Hermes Project Webapp
          </button>
        </div>

        <button
          type="button"
          className="theme-icon-button"
          aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-pressed={isDarkMode}
          onClick={toggleThemeMode}
        >
          {isDarkMode ? (
            <svg className="theme-icon" aria-hidden="true" viewBox="0 0 24 24" focusable="false">
              <path d="M12 2.75v2.5M12 18.75v2.5M4.5 4.5l1.8 1.8M17.7 17.7l1.8 1.8M2.75 12h2.5M18.75 12h2.5M4.5 19.5l1.8-1.8M17.7 6.3l1.8-1.8" />
              <circle cx="12" cy="12" r="4.25" />
            </svg>
          ) : (
            <svg className="theme-icon" aria-hidden="true" viewBox="0 0 24 24" focusable="false">
              <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.7 6.7 0 0 0 9.8 9.8Z" />
            </svg>
          )}
        </button>

        <button
          type="button"
          className="hamburger-button"
          aria-label={isMenuOpen ? 'Close section menu' : 'Open section menu'}
          aria-expanded={isMenuOpen}
          onClick={toggleMenuOpen}
        >
          <svg className="menu-icon" aria-hidden="true" viewBox="0 0 24 24" focusable="false">
            <path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>

        <nav className={isMenuOpen ? 'tab-menu open' : 'tab-menu'} aria-label="Sections">
          <div className="tab-group-nav" aria-label="Section groups">
            {tabGroups.map((group) => (
              <button
                key={group.id}
                type="button"
                className={group.id === activeTabGroup.id ? 'tab-group-button active' : 'tab-group-button'}
                aria-pressed={group.id === activeTabGroup.id}
                onClick={() => selectTabGroup(group)}
              >
                <span>{group.label}</span>
              </button>
            ))}
          </div>
        </nav>
      </header>

      <section className={`workspace ${activeTab.id}-workspace`} aria-live="polite">
        {bodyGroupIntro ? (
          <div className="workspace-group-intro">
            <p className="eyebrow">{bodyGroupIntro.eyebrow}</p>
            <h2>{bodyGroupIntro.title}</h2>
            <p>{bodyGroupIntro.description}</p>
          </div>
        ) : null}

        {bodyTabs.length > 0 ? (
          <nav ref={workspaceTabNavRef} className="workspace-tab-nav" aria-label={`${activeTabGroup.label} section tabs`}>
            {bodyTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={tab.id === activeTab.id ? 'workspace-tab-button active' : 'workspace-tab-button'}
                aria-pressed={tab.id === activeTab.id}
                onClick={() => selectTab(tab, { closeMobileMenu: false })}
              >
                <span>{tab.label}</span>
              </button>
            ))}
            <span className="workspace-tab-indicator" aria-hidden="true" />
          </nav>
        ) : null}

        <div className="workspace-header">
          <p className="eyebrow">{activeTab.eyebrow}</p>
          <h2>{activeTab.title}</h2>
          <p>{activeTab.description}</p>
        </div>

        {activeTab.id === 'home' ? (
          <TeamPanel />
        ) : activeTab.id === 'visuals' ? (
          <>
            <figure className="content-card visual-archive-image-card">
              <img
                src={publicAssetPath('/assets/visuals/visual-archive-camera-object.jpg')}
                alt="Pink beach umbrella on soft sand dunes for Visual Archive"
                width="1280"
                height="640"
                loading="eager"
                decoding="async"
              />
            </figure>
            <HomeVisualHeroPanel />
          </>
        ) : activeTab.id === 'chrisArchive' ? (
          <ChrisArchivePanel />
        ) : activeTab.id === 'obd' ? (
          <ObdKnowledgeLoopPanel />
        ) : activeTab.id === 'design-dna' ? (
          <DesignDnaPanel />
        ) : activeTab.id === 'design-company-radar' ? (
          <DesignCompanyRadarPanel />
        ) : activeTab.id === 'research' ? (
          <ResearchKanbanPanel selectedResearchId={selectedResearchIdFromMonthly} />
        ) : activeTab.id === 'report' ? (
          <PersonalAxReportPanel />
        ) : activeTab.id === 'ax-cases' ? (
          <AxCaseWeeklyReportPanel />
        ) : activeTab.id === 'dissertation' ? (
          <DissertationPanel />
        ) : activeTab.id === 'career' ? (
          <CareerPanel />
        ) : activeTab.id === 'weekly' ? (
          <>
            <WeeklyTeamPrinciplesPanel />
            <MonthlyResearchSynthesisPanel onSelectResearchItem={openResearchItemFromWeekly} />
          </>
        ) : (
          <PlaceholderPanel tab={activeTab} />
        )}
      </section>
    </main>
  )
}

export default App
