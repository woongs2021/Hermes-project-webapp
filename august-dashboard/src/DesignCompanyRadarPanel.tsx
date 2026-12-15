import { useEffect, useMemo, useState } from 'react'
import './design-radar-report.css'

type RadarScope = 'Korea' | 'Global'
type RadarFilter = 'all' | RadarScope
type View = 'report' | 'radar'
type Item = { id:string; priorityRank:number; name:string; scope:RadarScope; country:string; companyTypeKo:string; designFocusKo:string; whyNowKo:string; rankRationaleKo:string; officialUrl:string; evidenceUrl:string; tags:string[] }
type Data = { sourcePolicy:string; items:Item[] }

const filters: { id:RadarFilter; label:string }[] = [{ id:'all', label:'전체' }, { id:'Korea', label:'한국' }, { id:'Global', label:'글로벌' }]
const official = (href:string, text:string) => <a href={href} target="_blank" rel="noreferrer">{text} <span aria-hidden="true">↗</span></a>

function isData(value:unknown): value is Data {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<Data>
  return typeof data.sourcePolicy === 'string' && Array.isArray(data.items) && data.items.every((item) => item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.officialUrl === 'string' && typeof item.evidenceUrl === 'string')
}

function RadarList({ items, label }: { items:Item[]; label:string }) {
  return <ol className="design-company-radar-list" aria-label={label}>{items.map((item) => <li className="design-company-radar-card" key={item.id}>
    <div className="design-company-radar-rank"><span>Priority</span><strong>{String(item.priorityRank).padStart(2, '0')}</strong></div>
    <div className="design-company-radar-main"><div className="design-company-radar-title-row"><h4>{item.name}</h4><span className={`design-company-radar-scope ${item.scope === 'Korea' ? 'is-korea' : ''}`}>{item.scope === 'Korea' ? '한국' : '글로벌'}</span></div><p className="design-company-radar-meta">{item.companyTypeKo} <span aria-hidden="true">·</span> {item.country}</p><p className="design-company-radar-focus">{item.designFocusKo}</p><dl className="design-company-radar-reasons"><div><dt>왜 지금</dt><dd>{item.whyNowKo}</dd></div><div><dt>순위 근거</dt><dd>{item.rankRationaleKo}</dd></div></dl><ul className="design-company-radar-tags">{item.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul></div>
    <div className="design-company-radar-links">{official(item.officialUrl, '공식 사이트')}{official(item.evidenceUrl, '디자인 근거')}</div>
  </li>)}</ol>
}

const sections = [
  ['브랜드는 로고보다 ‘운영 가능한 경험 체계’로 제시된다', <> <strong>독립 스튜디오/에이전시</strong>의 공식 Work는 전략·아이덴티티·경험을 함께 배치한다. {official('https://www.jkrglobal.com/work', 'JKR')}, {official('https://landor.com/', 'Landor')}, {official('https://www.wolffolins.com/work/', 'Wolff Olins')}의 분류가 그 예다. <strong>인하우스/제품 조직</strong>에서는 {official('https://worldwide.kia.com/int/company/design', 'Kia Design')}의 CMF·차량·EV 노출과 {official('https://toss.im/career', 'Toss Design')}의 서비스·채용 콘텐츠가 다른 스케일의 단서를 준다.</>, '이는 사이트의 서비스·포트폴리오 구성에 대한 관찰이며, 모든 브랜드의 실제 운영 방식을 일반화하지 않는다.'],
  ['AI는 단독 ‘스타일’보다 제작·협업·물리 경험의 문맥으로 들어온다', <>{official('https://www.figma.com/', 'Figma')}는 디자인·코드·AI의 캔버스, 프롬프트→코드, 미디어 워크플로와 개발 전달을 함께 제시한다. {official('https://www.frog.co/', 'frog')}은 physical AI와 agentic commerce를, {official('https://www.akqa.com/', 'AKQA')}는 디자인·혁신·AI를 전면에 둔다.</>, '도구·컨설팅 조직에서 특히 선명한 공식 신호다. 독립 브랜딩 스튜디오 전체의 AI 활용률이나 결과를 뜻하지 않는다.'],
  ['독립 스튜디오의 표현 범위는 정지 그래픽에서 모션·사운드·코드·공간으로 확장된다', <>{official('https://studiodumbar.com/work', 'Studio Dumbar/DEPT®')}는 visual·motion·sound·creative coding을, {official('https://everyday-practice.com/', 'Everyday Practice(일상의실천)')}는 웹·그래픽 아이덴티티·모션·공간의 2026 목록을 노출한다. {official('https://spin.co.uk/about', 'SPIN')}은 디지털·물리적 결과물의 통합을 설명한다. 한국의 독립 실천에서는 {official('https://paperpress.kr/', 'Paper Press')}의 그래픽 시스템과 {official('https://labotory.com/', 'LABOTORY')}의 공간 맥락이 서로 다른 번역 방식을 보인다.</>, ''],
  ['문화·공공·교육·스포츠는 상업 브랜드 포트폴리오와 같은 무게로 보인다', <>{official('https://www.pentagram.com/', 'Pentagram')}의 Arts & Culture·Civic & Public·Education 필터, {official('https://www.jkrglobal.com/work', 'JKR')}의 New York Philharmonic, {official('https://www.wolffolins.com/', 'Wolff Olins')}의 문화·스포츠 사례, {official('https://studiodumbar.com/work', 'Studio Dumbar/DEPT®')}의 페스티벌·스포츠·테크 작업이 한 화면에 놓인다.</>, '이 표본의 공개 포트폴리오에서 문화기관·공공성·스포츠가 브랜드 시스템 실험의 장으로 보인다는 뜻이지, 의뢰 비중의 통계는 아니다.'],
  ['한국의 공식 신호는 ‘대형 플랫폼의 제품 운영’과 ‘문화·물성의 세밀한 그래픽’이 병존한다', <><strong>인하우스/제품</strong>의 축에서는 {official('https://toss.im/career', 'Toss')}, {official('https://worldwide.kia.com/int/company/design', 'Kia')}, {official('https://www.hyundai.com/worldwide/en', 'Hyundai')}가 제품·서비스·모빌리티의 스케일을 드러낸다. <strong>독립 스튜디오</strong>의 축에서는 {official('https://everyday-practice.com/', 'Everyday Practice')}, {official('https://www.sulki-min.com/wp/', 'Sulki and Min')}, {official('https://www.zeroperzero.com/about', 'ZERO PER ZERO')}, {official('https://ynldesign.com/', 'YNL Design')}이 문화·출판·지도·뷰티/웰니스의 서로 다른 실천을 보인다.</>, 'NAVER Design·Samsung Design 등 일부 핵심 조직은 본문 검증이 제한됐다. 이 표본을 ‘한국 디자인 전체’의 결론으로 확대하지 않는다.'],
  ['가치 언어는 선언보다 프로젝트·분류와 결합될 때만 관찰 가능한 신호가 된다', <>{official('https://www.dminusone.com/work', 'D-1')}은 권리·형평·접근성·지속가능성을 캠페인 목적과 연결하고, {official('https://www.kesselskramer.com/belief', 'KesselsKramer')}는 community·dissent를 원칙으로 공개한다. {official('https://www.pentagram.com/', 'Pentagram')}의 Climate & Sustainability 분류와 {official('https://www.hyundai.com/worldwide/en', 'Hyundai')}의 환경 프로젝트 노출도 같은 경계 안에서 읽었다.</>, '이는 조직이 공개한 가치·분류의 존재만 말한다. 환경·사회 성과나 ‘목적 지향 디자인의 대세’를 검증하거나 판정하지 않는다.'],
] as const

function Report({ items }: { items:Item[] }) {
  const korea = items.filter((item) => item.scope === 'Korea').length
  return <article className="personal-ax-report-article design-radar-report" aria-labelledby="design-radar-report-title">
    <header>
      <p className="card-kicker">Design Radar · Official-source field report · 2026.12.15</p>
      <h3 id="design-radar-report-title">디자인 레이더 2026</h3>
      <p className="personal-ax-report-dek">47개 조직의 공식 웹사이트에서만 읽은, 지금 디자인 실천이 넓어지는 여섯 가지 방향</p>
      <p className="personal-ax-report-byline">이 보고서는 독립 스튜디오·에이전시, 인하우스 제품 조직, 한국 기반 실천의 공식 포트폴리오와 지정 페이지를 같은 기준으로 읽은 현장 메모야. 브랜드가 어떤 언어와 결과물로 자신을 설명하는지 살피되, 공개 페이지 밖의 운영이나 성과를 추정하지 않았어.</p>
      <p className="personal-ax-report-note"><strong>조사 범위</strong> 공식 URL과 동일 조직의 Work·Journal·채용 페이지 · <strong>접근일</strong> 2026-12-15 · 한국 기반 {korea}개를 포함한 {items.length}개 조직. ‘현재’는 해당일 공개 페이지에서 확인된 항목만 뜻해.</p>
    </header>

    {sections.map(([title, body, reading], i) => <section className="personal-ax-report-section design-radar-report-section" id={`design-radar-section-${i + 1}`} key={title}>
      <p className="card-kicker">Observation {String(i + 1).padStart(2, '0')}</p>
      <h4>{title}</h4>
      <p>{body}</p>
      {reading ? <details className="personal-ax-report-more" open><summary>해석의 경계</summary><p>{reading}</p></details> : null}
    </section>)}

    <section className="personal-ax-report-section design-radar-report-limitations">
      <p className="card-kicker">Scope & limitations</p><h4>확인하지 않은 것까지 결론으로 만들지 않는다</h4>
      <p>연결 오류: IDEO, Airbnb Design, NAVER Design, Ahn Graphics, DesignStudio, fnt, Workroom, SWNA, Uncommon. 접근 제한(403): MMMG, Motto, Sandoll 법인 사이트. Hyundai의 지정 Design Journal 경로는 404였다. Samsung Design, Workbyworks, Plus X, DixonBaxi, Anagrama, SPIN은 동적·시각 중심 페이지로 텍스트 검증이 제한됐다.</p>
      <details className="personal-ax-report-more"><summary>이 보고서가 다루지 않는 것</summary><p>접근 불가·본문 제한은 작업의 부재가 아니다. 로그인·우회, 외부 기사·수상·SNS, 이미지 미학의 주관적 판정, 성과·매출·시장 점유율·환경 성과 검증은 이 범위 밖이다.</p></details>
    </section>

    <section className="personal-ax-report-sources design-radar-report-sources">
      <p className="card-kicker">Cited official sources</p><h4>공식 출처와 확인 범위</h4>
      <p>본문 링크는 각 관찰에 직접 연결된 공식 페이지다. 전체 표본과 레이더 분류는 아래 부록에서 확인할 수 있어.</p>
      <details className="design-radar-ledger" id="design-radar-ledger"><summary>부록 열기 · {items.length}개 조직의 공식 출처 장부</summary><ol>{items.map((item) => <li key={item.id}><b>{item.name}</b><span>{item.scope === 'Korea' ? '한국' : '글로벌'} · {item.companyTypeKo} · {official(item.officialUrl, '공식 페이지')} {item.evidenceUrl !== item.officialUrl ? official(item.evidenceUrl, '지정 근거') : null}</span></li>)}</ol><p className="design-radar-ledger-count">총 {items.length}개 조직 · 한국 기반 {korea}개</p></details>
    </section>
  </article>
}

export function DesignCompanyRadarPanel() {
  const [data, setData] = useState<Data | null>(null); const [filter, setFilter] = useState<RadarFilter>('all'); const [view, setView] = useState<View>('radar'); const [error, setError] = useState('')
  useEffect(() => { const controller = new AbortController(); void (async () => { try { const response = await fetch(`${import.meta.env.BASE_URL}data/design-company-radar.json`, { signal:controller.signal }); if (!response.ok) throw new Error(); const parsed:unknown = await response.json(); if (!isData(parsed)) throw new Error(); setData({ ...parsed, items:[...parsed.items].sort((a,b) => a.priorityRank-b.priorityRank) }) } catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) setError('디자인 회사 레이더 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.') } })(); return () => controller.abort() }, [])
  const visible = useMemo(() => data?.items.filter((item) => filter === 'all' || item.scope === filter) ?? [], [data,filter])
  return <section className="design-company-radar" aria-labelledby="design-company-radar-heading"><header className="design-company-radar-intro"><p className="card-kicker">Design learning watchlist</p><h3 id="design-company-radar-heading">Design Company Radar</h3><p>공식 웹사이트 전수 관찰 보고서와 학습 우선순위 목록을 함께 제공합니다.</p><div className="design-company-radar-view-toggle" role="group" aria-label="Design Radar 보기 선택"><button type="button" className={view === 'radar' ? 'active' : ''} aria-pressed={view === 'radar'} onClick={() => setView('radar')}>학습 레이더</button><button type="button" className={view === 'report' ? 'active' : ''} aria-pressed={view === 'report'} onClick={() => setView('report')}>공식 출처 보고서</button></div><p className="design-company-radar-boundary"><strong>사실 경계:</strong> 순위는 사업 성과가 아닌 편집적 학습 큐레이션이며, 보고서는 공식 페이지에서 확인한 신호만 기록합니다.</p></header>{data ? view === 'report' ? <Report items={data.items} /> : <><div className="design-company-radar-toolbar"><div className="design-company-radar-filter" role="group" aria-label="회사 범위 필터">{filters.map((option) => <button key={option.id} type="button" className={filter === option.id ? 'active' : ''} aria-pressed={filter === option.id} onClick={() => setFilter(option.id)}>{option.label}</button>)}</div><p aria-live="polite">{visible.length}개 회사</p></div><RadarList items={visible} label="디자인 회사 학습 우선순위 목록" /><p className="design-company-radar-policy">{data.sourcePolicy}</p></> : error ? <p className="design-company-radar-state" role="alert">{error}</p> : <p className="design-company-radar-state" role="status">디자인 회사 레이더를 불러오는 중입니다.</p>}</section>
}
