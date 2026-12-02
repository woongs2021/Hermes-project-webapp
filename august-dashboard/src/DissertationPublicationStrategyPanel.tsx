import './dissertation-publication-strategy.css'

type StrategyComparison = {
  idea: string
  title: string
  reason: string
  risk: string
  strengthening: string
}

const comparisons: StrategyComparison[] = [
  {
    idea: 'Idea 01',
    title: '교육자 AI 조교',
    reason: '교육자 업무 맥락 → AI 협업 상호작용 → 디자인 원칙으로 이어지는 구조가 국내 디자인 저널에 가장 잘 맞습니다.',
    risk: '사용자 접근 또는 프로토타입이 약하거나, 교육 효과를 과도하게 주장할 위험이 있습니다.',
    strengthening: '성인 교육자·강사 8–15명을 대상으로 수업 자료, 질문 분류, 피드백 초안 등 구체적 업무 과업을 확보합니다. 로그·화면과 인터뷰를 함께 수집하고, 명확한 디자인 원칙을 산출합니다.',
  },
  {
    idea: 'Idea 03',
    title: 'AI 포트폴리오 투명성',
    reason: '연구자가 제작한 A/B 아티팩트로 가장 빠르고 통제 가능하게 실행할 수 있습니다. 다만 선호도 조사가 되어서는 안 됩니다.',
    risk: '검토 표본이 작거나 A/B 차이가 너무 자명하고, 결과가 주관성에 머무를 위험이 있습니다.',
    strengthening: '투명성 UX 프레임워크(표시 시점, AI/인간 역할, 의사결정 이력, 책임·불확실성)를 먼저 정의합니다. 구조화된 검토 기준과 근거 기반 코멘트를 사용하고, 가능하면 2단계 전문가 검토를 설계합니다.',
  },
  {
    idea: 'Idea 02',
    title: '학습자 에이전트',
    reason: '장기적으로 Dissertation 확장성은 가장 크지만, 세 아이디어 중 운영 부담도 가장 높습니다.',
    risk: '개인화 조건의 교란, 데이터·윤리·리크루팅 문제, 그리고 작은 표본으로 학습 효과를 주장하기 어려운 점이 핵심 위험입니다.',
    strengthening: '기능·모델·콘텐츠는 동일하게 두고 개인화 규칙만 바꿉니다. 학습 효과 검증보다 경험 탐색으로 프레이밍하고, 우선 성인·대학생을 모집합니다. 성적 대신 신뢰·통제감·부담·수정 행동을 관찰합니다.',
  },
]

export function DissertationPublicationStrategyPanel() {
  return (
    <section className="publication-strategy" aria-labelledby="publication-strategy-title">
      <header className="publication-strategy-intro">
        <p className="publication-strategy-kicker">Current working recommendation · 국내 디자인 저널 투고 전략</p>
        <h2 id="publication-strategy-title">첫 논문은 Idea 01, 빠른 파일럿은 Idea 03</h2>
        <p className="publication-strategy-lead">이는 게재를 보장하는 판단이 아니라, 현재 조건에서의 실행 가능성과 심사 설득력을 함께 본 작업 권고입니다.</p>
      </header>

      <p className="publication-strategy-priority" aria-label="현재 우선순위">
        <strong>1순위 · Idea 01 교육자 AI 조교</strong>
        <span>조건부 2순위 · Idea 03 AI 포트폴리오 투명성</span>
        <span>장기 축 · Idea 02 학습자 에이전트</span>
      </p>

      <div className="publication-strategy-comparisons" aria-label="아이디어별 투고 판단">
        {comparisons.map((comparison) => (
          <article className="publication-strategy-comparison" key={comparison.idea}>
            <header>
              <p>{comparison.idea}</p>
              <h3>{comparison.title}</h3>
            </header>
            <dl>
              <div>
                <dt>저널 적합성·실행 근거</dt>
                <dd>{comparison.reason}</dd>
              </div>
              <div>
                <dt>주요 위험</dt>
                <dd>{comparison.risk}</dd>
              </div>
              <div>
                <dt>최소 보강 조건</dt>
                <dd>{comparison.strengthening}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>

      <footer className="publication-strategy-route">
        <p>Decision route</p>
        <ul>
          <li>교육자 접근과 과업 기반 사용 장면 확보 가능 → Idea 01</li>
          <li>짧은 시간 내 투고용 파일럿 필요 → Idea 03을 프레임워크·2단계 검토로 보강</li>
          <li>Idea 02는 앞선 결과를 축적한 뒤 확장</li>
        </ul>
      </footer>

      <p className="publication-strategy-note"><strong>보수적 결론.</strong> Idea 01이 가장 좋은 균형점입니다. Idea 01의 접근 또는 프로토타입이 실현 불가능할 때에만, 엄격한 프레임워크와 검토 설계를 적용한 Idea 03을 첫 논문으로 고려합니다.</p>
    </section>
  )
}
