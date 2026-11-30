import { useEffect, useMemo, useState } from 'react'

type RadarScope = 'Korea' | 'Global'
type RadarFilter = 'all' | RadarScope

type DesignCompanyRadarItem = {
  id: string
  priorityRank: number
  name: string
  scope: RadarScope
  country: string
  companyTypeKo: string
  designFocusKo: string
  whyNowKo: string
  rankRationaleKo: string
  officialUrl: string
  evidenceUrl: string
  tags: string[]
}

type DesignCompanyRadarData = {
  sourcePolicy: string
  items: DesignCompanyRadarItem[]
}

const radarFilters: { id: RadarFilter; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'Korea', label: '한국' },
  { id: 'Global', label: '글로벌' },
]

function isRadarItem(value: unknown): value is DesignCompanyRadarItem {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<DesignCompanyRadarItem>
  return typeof item.id === 'string'
    && typeof item.priorityRank === 'number'
    && typeof item.name === 'string'
    && (item.scope === 'Korea' || item.scope === 'Global')
    && typeof item.country === 'string'
    && typeof item.companyTypeKo === 'string'
    && typeof item.designFocusKo === 'string'
    && typeof item.whyNowKo === 'string'
    && typeof item.rankRationaleKo === 'string'
    && typeof item.officialUrl === 'string'
    && typeof item.evidenceUrl === 'string'
    && Array.isArray(item.tags)
    && item.tags.every((tag) => typeof tag === 'string')
}

function isRadarData(value: unknown): value is DesignCompanyRadarData {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<DesignCompanyRadarData>
  return typeof data.sourcePolicy === 'string' && Array.isArray(data.items) && data.items.every(isRadarItem)
}

function RadarList({ items, label }: { items: DesignCompanyRadarItem[]; label: string }) {
  return (
    <ol className="design-company-radar-list" aria-label={label}>
      {items.map((item) => (
        <li className="design-company-radar-card" key={item.id}>
          <div className="design-company-radar-rank" aria-label={`학습 우선순위 ${item.priorityRank}위`}>
            <span>Priority</span>
            <strong>{String(item.priorityRank).padStart(2, '0')}</strong>
          </div>
          <div className="design-company-radar-main">
            <div className="design-company-radar-title-row">
              <h4>{item.name}</h4>
              <span className={`design-company-radar-scope ${item.scope === 'Korea' ? 'is-korea' : ''}`}>{item.scope === 'Korea' ? '한국' : '글로벌'}</span>
            </div>
            <p className="design-company-radar-meta">{item.companyTypeKo} <span aria-hidden="true">·</span> {item.country}</p>
            <p className="design-company-radar-focus">{item.designFocusKo}</p>
            <dl className="design-company-radar-reasons">
              <div>
                <dt>왜 지금</dt>
                <dd>{item.whyNowKo}</dd>
              </div>
              <div>
                <dt>순위 근거</dt>
                <dd>{item.rankRationaleKo}</dd>
              </div>
            </dl>
            <ul className="design-company-radar-tags" aria-label={`${item.name} 태그`}>
              {item.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          </div>
          <div className="design-company-radar-links" aria-label={`${item.name} 외부 링크`}>
            <a href={item.officialUrl} target="_blank" rel="noreferrer">공식 사이트 <span aria-hidden="true">↗</span></a>
            <a href={item.evidenceUrl} target="_blank" rel="noreferrer">디자인 근거 <span aria-hidden="true">↗</span></a>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function DesignCompanyRadarPanel() {
  const [data, setData] = useState<DesignCompanyRadarData | null>(null)
  const [filter, setFilter] = useState<RadarFilter>('all')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const dataUrl = `${import.meta.env.BASE_URL}data/design-company-radar.json`

    async function loadRadar() {
      try {
        setError('')
        const response = await fetch(dataUrl, { signal: controller.signal })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const parsed: unknown = await response.json()
        if (!isRadarData(parsed)) throw new Error('invalid radar data')
        setData({ ...parsed, items: [...parsed.items].sort((a, b) => a.priorityRank - b.priorityRank) })
      } catch (loadError) {
        if (loadError instanceof DOMException && loadError.name === 'AbortError') return
        setError('디자인 회사 레이더 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.')
      }
    }

    void loadRadar()
    return () => controller.abort()
  }, [])

  const visibleItems = useMemo(() => (
    data?.items.filter((item) => filter === 'all' || item.scope === filter) ?? []
  ), [data, filter])
  const koreaItems = useMemo(() => data?.items.filter((item) => item.scope === 'Korea') ?? [], [data])
  const globalItems = useMemo(() => data?.items.filter((item) => item.scope === 'Global') ?? [], [data])

  return (
    <section className="design-company-radar" aria-labelledby="design-company-radar-heading">
      <header className="design-company-radar-intro">
        <p className="card-kicker">Design learning watchlist</p>
        <h3 id="design-company-radar-heading">Design Company Radar</h3>
        <p>디자인사·문화적 영향력, 국제적 동료·업계 인정, 대표 작업의 범위와 질, 현재의 영향력을 기준으로 큐레이션한 디자인 회사 관찰 목록입니다.</p>
        <p className="design-company-radar-boundary"><strong>사실 경계:</strong> 이 순위는 기업의 매출·성장·시장가치·사업 성과 순위가 아니라, 보편적 디자인 명성에 관한 편집적 큐레이션 판단입니다.</p>
      </header>

      {data ? (
        <>
          <div className="design-company-radar-mobile-view">
            <div className="design-company-radar-toolbar">
              <div className="design-company-radar-filter" role="group" aria-label="회사 범위 필터">
                {radarFilters.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={filter === option.id ? 'active' : ''}
                    aria-pressed={filter === option.id}
                    onClick={() => setFilter(option.id)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p aria-live="polite">{visibleItems.length}개 회사</p>
            </div>

            {visibleItems.length > 0 ? (
              <RadarList items={visibleItems} label="디자인 회사 학습 우선순위 목록" />
            ) : (
              <p className="design-company-radar-state">선택한 범위에 해당하는 회사가 없습니다.</p>
            )}
          </div>

          <div className="design-company-radar-desktop-view">
            <section className="design-company-radar-scope-column" aria-labelledby="design-company-radar-korea-heading">
              <header>
                <p className="card-kicker">Korea</p>
                <h4 id="design-company-radar-korea-heading">한국 <span>{koreaItems.length}</span></h4>
              </header>
              <RadarList items={koreaItems} label="한국 디자인 회사 학습 우선순위 목록" />
            </section>
            <section className="design-company-radar-scope-column" aria-labelledby="design-company-radar-global-heading">
              <header>
                <p className="card-kicker">Global</p>
                <h4 id="design-company-radar-global-heading">글로벌 <span>{globalItems.length}</span></h4>
              </header>
              <RadarList items={globalItems} label="글로벌 디자인 회사 학습 우선순위 목록" />
            </section>
          </div>
          <p className="design-company-radar-policy">{data.sourcePolicy}</p>
        </>
      ) : error ? (
        <p className="design-company-radar-state" role="alert">{error}</p>
      ) : (
        <p className="design-company-radar-state" role="status">디자인 회사 레이더를 불러오는 중입니다.</p>
      )}
    </section>
  )
}
