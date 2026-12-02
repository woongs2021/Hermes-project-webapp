import './dissertation-publication-strategy.css'

type Venue = {
  name: string
  type: string
  href: string
  note: string
  acceptance: string
  acceptanceBasis: string
}

type StrategyComparison = {
  idea: string
  title: string
  why: string
  claim: string
  avoid: string
  minimum: string
  venues: Venue[]
}

const comparisons: StrategyComparison[] = [
  {
    idea: 'Idea 01',
    title: '교육자 AI 조교',
    why: '교육자 업무의 맥락, AI 협업 상호작용, 인터페이스의 신뢰·통제·책임 문제를 하나의 디자인 문제로 묶을 수 있어 국내 디자인 저널 설득력이 가장 높습니다. 성인 교육자·강사를 우선하면 미성년자 연구의 절차 부담은 낮아지지만, 참여 동의와 수업 자료·로그의 개인정보 보호는 여전히 설계해야 합니다.',
    claim: '교육 효과나 AI의 교사 대체를 증명하는 대신, 구체적 업무 사용 장면에서 교사 주도 협업을 가능하게 하는 인터페이스 설계 요구를 도출한다.',
    avoid: '제품 홍보처럼 보이는 서술, 일반적 만족도 설문, 작은 질적 표본을 학습 성과로 일반화하는 주장은 피합니다.',
    minimum: '성인 교육자·강사 8–15명과 수업안·자료 변환·질문 분류·피드백 초안 중 2–4개 과업을 확보합니다. 과업 기반 프로토타입 세션에서 화면·로그·산출물 흔적과 인터뷰를 함께 수집하고, 수정·거절·불신 행동까지 분석해 4–6개의 디자인 원칙으로 정리합니다.',
    venues: [
      { name: 'Archives of Design Research (ADR)', type: '디자인 저널', href: 'https://www.aodr.org/', note: '교육자 AI 조교를 교사 업무 흐름, 신뢰·통제, 책임 있는 상호작용의 디자인 원칙으로 제시할 때 가장 자연스럽습니다.', acceptance: '3위 · 스트레치', acceptanceBasis: '디자인 지식 기여와 질적 증거의 밀도가 충분할 때 도전합니다.' },
      { name: 'HCI Korea', type: 'HCI 학술행사', href: 'https://hcikorea.org/', note: '교사–생성형 AI 상호작용, 과업 기반 사용성, 현장 사용자 연구가 핵심일 때 적합합니다.', acceptance: '1위 · 상대적 우선', acceptanceBasis: '실제 과업·사용자 연구를 명료한 HCI 질문으로 좁힐 수 있어 첫 제출 경로로 가장 현실적입니다.' },
      { name: '한국교육공학회 · 교육공학연구', type: '교육공학 저널·학회', href: 'https://www.kset.or.kr/', note: '수업 설계 지원과 교육 현장 적용 근거가 디자인 결과만큼 중심일 때 검토합니다.', acceptance: '2위 · 조건부 우선', acceptanceBasis: '교육 적용과 연구방법의 근거가 디자인 제안과 동등하게 갖춰질 때 순위가 올라갑니다.' },
    ],
  },
  {
    idea: 'Idea 03',
    title: 'AI 포트폴리오 투명성',
    why: '연구자 제작 A/B 아티팩트는 일정과 자원을 가장 빠르게 통제할 수 있고, 외부 포트폴리오의 권리·NDA 위험도 피합니다. 따라서 가장 빠른 완성 경로이지만, Idea 01의 참여자 접근 또는 프로토타입이 성립하지 않을 때에만 첫 논문이 됩니다.',
    claim: 'AI 저작 여부를 판별하는 것이 아니라, 과정 증거가 기여·품질·권리 위험·불확실성에 관한 검토자의 질문과 판단을 더 구체화하는지 살핀다.',
    avoid: '“A는 나쁘고 B는 좋다”는 이분법, 결과물 품질 차이, 단순 선호도 집계, 평가 기준을 선언하지 않은 혼합 검토자 역할은 피합니다. 실제 업무 성과·채용 결과·AI 사용의 진정성으로 일반화하지 않습니다.',
    minimum: '연구자 제작 AX 프로젝트 시나리오 4개를 만듭니다. 결과물·브리프·기본 AI 공개는 같게, 과정 증거만 다르게 두고 이해 가능성·보정된 신뢰·책임/위험 인식·질문 구체성·불확실성으로 구조화해 검토합니다. 10명 이상은 탐색적 질적 검토로 한정하고, 가능하면 1단계 비평 후 개선, 2단계에서 별도 검토자 비교를 수행합니다.',
    venues: [
      { name: 'HCI Korea', type: 'HCI 학술행사', href: 'https://hcikorea.org/', note: '과정 공개 방식의 A/B 비교가 검토자 판단, 신뢰 보정, 위험 인식에 미치는 상호작용 연구로 가장 잘 맞습니다.', acceptance: '1위 · 상대적 우선', acceptanceBasis: '통제된 A/B 자극물과 검토자 판단이라는 현재 설계가 HCI 연구 질문으로 가장 짧게 연결됩니다.' },
      { name: 'Archives of Design Research (ADR)', type: '디자인 저널', href: 'https://www.aodr.org/', note: 'AI 보조 포트폴리오의 투명성·책임성 제시 방식과 디자인 지침을 핵심 기여로 둘 때 적합합니다.', acceptance: '4위 · 스트레치', acceptanceBasis: '실험 결과를 넘어 재사용 가능한 디자인 지식·지침으로 끌어올릴 때만 우선합니다.' },
      { name: '한국감성과학회', type: 'UX·감성 연구 학회', href: 'https://www.koses.or.kr/', note: '보정된 신뢰, 인지부하, 수용성, 사용자 경험 반응을 구조적으로 측정할 때 검토합니다.', acceptance: '3위 · 조건부', acceptanceBasis: '신뢰·부담 등 측정 구성과 표본 설계가 선명할 때 현실성이 생깁니다.' },
      { name: '한국디자인문화학회지', type: '디자인 저널·학회', href: 'https://dcs.or.kr/', note: '생성형 AI 시대의 창작성, 포트폴리오 문화, 평가 규범으로 논의를 확장할 때 적합합니다.', acceptance: '2위 · 조건부 우선', acceptanceBasis: '평가 실험을 창작성·저작·포트폴리오 문화의 논점으로 설득력 있게 확장할 때 유리합니다.' },
    ],
  },
  {
    idea: 'Idea 02',
    title: '학습자 에이전트',
    why: '개인화 UX와 자기조절학습의 연결은 Dissertation 확장 축으로 매력적이지만, 세 아이디어 중 조건 통제가 가장 어렵습니다. 개인화 규칙, 개인정보 거버넌스, 운영 프로토콜이 준비되기 전에는 시작하지 않습니다.',
    claim: '어떤 에이전트가 점수를 높이는가가 아니라, 어떤 개인화 조건과 패턴이 학습자의 주체성·신뢰·설명 이해·피드백 활용을 지원하거나 부담시키는지 밝힌다.',
    avoid: '기능·콘텐츠·말투 차이를 개인화 효과와 혼동하는 설계, 검정력이 낮은 학습효과 주장, 개인정보 범위가 불명확한 수집은 피합니다.',
    minimum: '모델·기능·콘텐츠·사용 시간은 동일하게 두고 정의된 규칙만 개인화합니다. 성인·대학생부터 모집해 사전 설문, 상호작용 흔적, 인터뷰를 결합하고 성적만이 아니라 통제감·부담·신뢰·자기설명·수정 행동을 결과로 봅니다.',
    venues: [
      { name: 'HCI Korea', type: 'HCI 학술행사', href: 'https://hcikorea.org/', note: '개인화 에이전트의 신뢰, 주도권·통제, 프라이버시와 상호작용 UX를 중심에 둘 때 1순위 후보입니다.', acceptance: '1위 · 상대적 우선', acceptanceBasis: '학습 효과를 과장하지 않고 개인화 UX·주도권·신뢰로 기여를 제한할 수 있을 때 가장 현실적입니다.' },
      { name: '한국교육공학회 · 교육공학연구', type: '교육공학 저널·학회', href: 'https://www.kset.or.kr/', note: '학습설계와 자기조절학습의 근거가 탄탄하고 교육적 적용이 중심일 때 적합합니다.', acceptance: '2위 · 조건부 우선', acceptanceBasis: '개인화 규칙과 자기조절학습의 근거, 교육적 효과의 연구 설계가 충분할 때 우선합니다.' },
      { name: '한국감성과학회', type: 'UX·감성 연구 학회', href: 'https://www.koses.or.kr/', note: '개인화가 만드는 신뢰·부담·수용성·정서 반응을 주요 결과로 다룰 때 검토합니다.', acceptance: '3위 · 조건부', acceptanceBasis: '신뢰·부담·수용성 측정이 주 결과이고 표본·척도 설계가 안정적일 때 검토합니다.' },
      { name: 'Archives of Design Research (ADR)', type: '디자인 저널', href: 'https://www.aodr.org/', note: '학습 효과 비교보다 책임 있는 개인화 상호작용 프레임워크를 핵심 기여로 삼을 때 적합합니다.', acceptance: '4위 · 스트레치', acceptanceBasis: '개인화 로직을 넘어 디자인 프레임워크와 충분한 현장 증거를 제시해야 합니다.' },
    ],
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

      <section className="publication-strategy-criteria" aria-labelledby="publication-strategy-criteria-title">
        <h3 id="publication-strategy-criteria-title">판단 기준</h3>
        <p>순위는 참여자 접근·윤리·프로토타입·데이터 운영·일정의 <strong>실행 부담</strong>, 맥락적 사용자·디자인 문제와 상호작용·디자인 지식으로 이어지는 <strong>국내 디자인 저널 적합성</strong>, 그리고 연구 범위와 증거가 맞물려 과장 없이 방어되는 <strong>심사 방어력</strong>을 함께 저울질한 결과입니다.</p>
      </section>

      <div className="publication-strategy-comparisons" aria-label="아이디어별 투고 판단">
        {comparisons.map((comparison) => (
          <article className="publication-strategy-comparison" key={comparison.idea}>
            <header>
              <p>{comparison.idea}</p>
              <h3>{comparison.title}</h3>
            </header>
            <dl>
              <div>
                <dt>왜 이 순위인가</dt>
                <dd>{comparison.why}</dd>
              </div>
              <div>
                <dt>심사에서 강한 주장</dt>
                <dd>{comparison.claim}</dd>
              </div>
              <div>
                <dt>피해야 할 주장 또는 약점</dt>
                <dd>{comparison.avoid}</dd>
              </div>
              <div>
                <dt>최소 연구 구성</dt>
                <dd>{comparison.minimum}</dd>
              </div>
            </dl>
            <section className="publication-strategy-venues" aria-label={`${comparison.title} 투고 후보`}>
              <p>국내 투고 후보 · 적합성 순위</p>
              <ol>
                {comparison.venues.map((venue) => (
                  <li key={venue.href}>
                    <a href={venue.href} target="_blank" rel="noreferrer">{venue.name}</a>
                    <span>{venue.type}</span>
                    <strong className="publication-strategy-acceptance">예상 채택 가능성 · {venue.acceptance}</strong>
                    <small>{venue.note}</small>
                    <small className="publication-strategy-acceptance-basis">{venue.acceptanceBasis}</small>
                  </li>
                ))}
              </ol>
            </section>
          </article>
        ))}
      </div>

      <p className="publication-strategy-venue-note">위 순위는 현재 연구 주제와 방법의 <strong>적합성</strong>에 대한 추천이며 채택 가능성을 보장하지 않습니다. <strong>예상 채택 가능성</strong>은 공개된 통일 채택률을 뜻하지 않고, 현재 설계가 각 심사 맥락에 맞게 보완된다는 전제에서의 상대적 실행 판단입니다. 투고 직전에는 각 공식 사이트에서 최신 마감, 심사 규정, 원고 양식과 색인 정보를 다시 확인합니다.</p>

      <section className="publication-strategy-positioning" aria-labelledby="publication-strategy-positioning-title">
        <div>
          <p className="publication-strategy-label">Idea 01</p>
          <h3 id="publication-strategy-positioning-title">추천 논문 포지셔닝</h3>
        </div>
        <div className="publication-strategy-positioning-content">
          <ul aria-label="논문 제목 예시">
            <li>교육자 업무 맥락에서의 생성형 AI 협업 인터페이스 디자인 요구사항 도출</li>
            <li>수업 자료 및 피드백 업무에서 교사 주도 AI 협업의 신뢰·통제 경험에 관한 탐색</li>
          </ul>
          <p><strong>중심 주장.</strong> 교육자와 생성형 AI의 구체적 업무 협업에서 나타나는 확인·수정·거절의 행태를 분석하여, 교사 주도성과 책임 있는 통제를 지원하는 인터페이스 디자인 원칙을 제안한다.</p>
        </div>
      </section>

      <section className="publication-strategy-checklist" aria-labelledby="publication-strategy-checklist-title">
        <div>
          <p className="publication-strategy-label">Go / no-go</p>
          <h3 id="publication-strategy-checklist-title">결정 전 확인할 네 가지</h3>
        </div>
        <div>
          <ul>
            <li>실제 참여자 접근: 성인 교육자·강사 8–15명과 구체적 업무 과업을 확보할 수 있는가</li>
            <li>프로토타입 준비도: 과업 기반 세션에 쓸 수 있는 사용 가능한 화면·흐름이 있는가</li>
            <li>가용 연구 기간: 모집·세션·분석·수정까지의 일정이 현실적인가</li>
            <li>목표 저널/심사 기준: 디자인 지식 기여와 증거 수준을 사전에 맞출 수 있는가</li>
          </ul>
          <p>네 가지가 모두 안정적이면 <strong>Idea 01</strong>을 선택합니다. 첫 두 조건이 불안정하고 시간이 제한되면, 프레임워크와 2단계 검토를 갖춘 <strong>Idea 03</strong>으로 전환합니다. <strong>Idea 02</strong>는 개인화 규칙·데이터 거버넌스·운영 프로토콜이 준비되기 전에는 시작하지 않습니다.</p>
        </div>
      </section>

      <footer className="publication-strategy-route">
        <p>Decision route</p>
        <ul>
          <li>교육자 접근, 사용 가능한 프로토타입, 구체적 과업 장면이 확보되면 → Idea 01</li>
          <li>Idea 01의 접근 또는 프로토타입이 실현 불가능하고 일정이 짧으면 → Idea 03을 프레임워크·2단계 검토로 보강</li>
          <li>개인화 규칙과 데이터 운영 조건이 갖춰진 뒤 → Idea 02를 Dissertation 확장 축으로 전개</li>
        </ul>
      </footer>

      <p className="publication-strategy-note"><strong>보수적 결론.</strong> 가장 빨리 완성할 수 있는 것은 Idea 03이지만, 국내 디자인 저널 심사를 가장 설득하기 쉬운 선택은 교육자 접근·프로토타입·구체적 업무 과업이 가능한 경우의 Idea 01입니다.</p>
    </section>
  )
}
