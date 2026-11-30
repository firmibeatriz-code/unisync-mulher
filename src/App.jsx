
import { useState, useEffect } from 'react'
import './App.css'

// ==========================================
// FUNÇÕES DE DATA
// ==========================================

function parseDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function dateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function addDays(date, days) {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

function formatDate(date) {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long'
  })
}

function getPhase(date, lastPeriod, cycleLength, periodLength) {
  if (!lastPeriod) {
    return { name: 'Sem previsão', className: 'phase-none' }
  }

  const start = parseDate(lastPeriod)
  const difference = Math.round((date - start) / 86400000)

  if (difference < 0) {
    return { name: 'Sem previsão', className: 'phase-none' }
  }

  const cycleDay = (difference % cycleLength) + 1
  const ovulationDay = cycleLength - 14
  const fertileStart = ovulationDay - 5

  if (cycleDay <= periodLength) {
    return {
      name: 'Menstruação',
      className: 'phase-menstruation'
    }
  }

  if (cycleDay === ovulationDay) {
    return {
      name: 'Ovulação estimada',
      className: 'phase-ovulation'
    }
  }

  if (cycleDay >= fertileStart && cycleDay < ovulationDay) {
    return {
      name: 'Janela fértil estimada',
      className: 'phase-fertile'
    }
  }

  if (cycleDay < fertileStart) {
    return {
      name: 'Fase folicular',
      className: 'phase-follicular'
    }
  }

  return {
    name: 'Fase lútea',
    className: 'phase-luteal'
  }
}

// ==========================================
// CONTEÚDOS EDUCATIVOS
// ==========================================

const healthTopics = {
  higiene: {
    icon: '🌸',
    title: 'Higiene íntima',
    introduction:
      'A higiene íntima faz parte do cuidado com o corpo. Conhecer a região íntima ajuda a desenvolver hábitos saudáveis.',
    sections: [
      {
        title: 'Cuidados cotidianos',
        items: [
          'Higienize a parte externa da região íntima (vulva) com água e, se necessário, sabonete suave.',
          'Evite duchas vaginais e produtos perfumados na região íntima.',
          'Prefira roupas confortáveis e evite permanecer muito tempo com peças úmidas.',
          'Durante a menstruação, troque os produtos menstruais conforme as orientações de uso.'
        ]
      },
      {
        title: 'Você sabia?',
        text:
          'A vagina possui um equilíbrio natural de microrganismos. Não é necessário realizar limpeza interna.'
      }
    ]
  },

  ginecologia: {
    icon: '🩺',
    title: 'Saúde ginecológica',
    introduction:
      'O acompanhamento ginecológico permite conversar sobre saúde menstrual, reprodutiva e esclarecer dúvidas.',
    sections: [
      {
        title: 'O que conversar durante uma consulta?',
        items: [
          'Alterações no ciclo menstrual.',
          'Dores ou desconfortos frequentes.',
          'Métodos contraceptivos, quando aplicável.',
          'Vacinação e exames preventivos indicados.'
        ]
      },
      {
        title: 'Importante',
        text:
          'Os exames e a frequência das consultas devem considerar idade, histórico e necessidades individuais.'
      }
    ]
  },

  alteracoes: {
    icon: '💗',
    title: 'Conhecendo as alterações',
    introduction:
      'O corpo feminino passa por mudanças ao longo do ciclo. Conhecer essas variações ajuda a identificar quando algo merece atenção.',
    sections: [
      {
        title: 'Alterações que podem acontecer',
        items: [
          'Variações na intensidade do fluxo menstrual.',
          'Cólicas e sensibilidade nas mamas.',
          'Alterações na quantidade e consistência do corrimento vaginal.',
          'Mudanças de humor e disposição.'
        ]
      },
      {
        title: 'Quando procurar atendimento?',
        text:
          'Procure avaliação se houver dor intensa, febre, odor forte, coceira persistente, sangramento muito intenso ou alterações que preocupem você.'
      }
    ]
  },

  mitos: {
    icon: '📚',
    title: 'Mitos e verdades',
    introduction:
      'Informação de qualidade ajuda a combater preconceitos e conhecer melhor o próprio corpo.',
    sections: [
      {
        title: 'MITO — A vagina precisa ser lavada internamente.',
        text:
          'Não. A limpeza interna não é necessária e pode prejudicar o equilíbrio natural da região.'
      },
      {
        title: 'VERDADE — O ciclo menstrual pode variar.',
        text:
          'Sim. Estresse, alterações hormonais e outros fatores podem influenciar o ciclo.'
      },
      {
        title: 'MITO — Toda mulher tem ciclo de 28 dias.',
        text:
          'Não. A duração varia de pessoa para pessoa e também pode mudar ao longo da vida.'
      },
      {
        title: 'VERDADE — Conhecer o próprio corpo é importante.',
        text:
          'Observar mudanças e buscar orientação quando necessário são atitudes importantes de autocuidado.'
      }
    ]
  }
}

const healthSections = [
  {
    id: 'prevencao',
    tag: 'INFORMAÇÃO E PREVENÇÃO',
    title: 'Cuidar hoje também é prevenir.',
    description:
      'Conhecer os cuidados preventivos ajuda você a tomar decisões conscientes sobre sua saúde.',
    cards: [
      {
        icon: '💉',
        title: 'Vacinação',
        text: 'Conheça vacinas importantes para a saúde da mulher, como HPV, hepatite B e outras indicadas pelo SUS.'
      },
      {
        icon: '🩺',
        title: 'Exames preventivos',
        text: 'Entenda a importância do rastreamento do câncer do colo do útero e dos cuidados preventivos.'
      },
      {
        icon: '🏥',
        title: 'Encontre uma UBS',
        text: 'Saiba onde buscar atendimento, orientação e acompanhamento pelo SUS.'
      },
      {
        icon: '📅',
        title: 'Minha rotina de saúde',
        text: 'Organize consultas, exames e lembretes importantes para seu acompanhamento.'
      }
    ]
  },
  {
    id: 'autocuidado',
    tag: 'BEM-ESTAR E QUALIDADE DE VIDA',
    title: 'Seu bem-estar importa.',
    description:
      'Pequenos cuidados também fazem parte de uma vida saudável. Conheça formas de acolher seu corpo e sua mente.',
    cards: [
      {
        icon: '🌙',
        title: 'Sono e descanso',
        text: 'Entenda a importância do sono para a saúde, a disposição e o equilíbrio do organismo.'
      },
      {
        icon: '🥗',
        title: 'Alimentação e corpo',
        text: 'Conheça a importância de uma alimentação equilibrada e de uma relação saudável com o corpo.'
      },
      {
        icon: '🧠',
        title: 'Saúde emocional',
        text: 'Reconheça suas emoções, respeite seus limites e saiba quando procurar apoio.'
      },
      {
        icon: '🌷',
        title: 'Feminilidade e identidade',
        text: 'Um espaço para valorizar a individualidade, a beleza de ser mulher e o respeito ao próprio corpo.'
      }
    ]
  },
  {
    id: 'seguranca',
    tag: 'PROTEÇÃO, DIREITOS E ACOLHIMENTO',
    title: 'Você tem direito à segurança.',
    description:
      'Informação também é proteção. Conheça seus direitos, saiba identificar situações de violência e encontre caminhos para buscar apoio.',
    cards: [
      {
        icon: '🛡️',
        title: 'Conheça seus direitos',
        text: 'Conheça a Lei Maria da Penha e os direitos garantidos às mulheres no Brasil.'
      },
      {
        icon: '💜',
        title: 'Relacionamentos saudáveis',
        text: 'Reconheça sinais de controle, ameaças, violência psicológica e outras formas de abuso.'
      },
      {
        icon: '📞',
        title: 'Canais de apoio',
        text: 'Ligue 180 para orientação e atendimento à mulher. Em situações de emergência, ligue 190.'
      },
      {
        icon: '🤝',
        title: 'Rede de acolhimento',
        text: 'Saiba onde encontrar apoio psicológico, assistência social e orientação jurídica.'
      }
    ]
  }
]

const symptomOptions = [
  'Cólicas',
  'Dor de cabeça',
  'Inchaço',
  'Cansaço',
  'Acne',
  'Sensibilidade nos seios',
  'Alteração de apetite',
  'Nenhum sintoma'
]

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

function App() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [activeHealthTopic, setActiveHealthTopic] = useState(null)

  const [lastPeriod, setLastPeriod] = useState(
    () => localStorage.getItem('unisync-last-period') || ''
  )

  const [cycleLength, setCycleLength] = useState(
    () => Number(localStorage.getItem('unisync-cycle-length')) || 28
  )

  const [periodLength, setPeriodLength] = useState(
    () => Number(localStorage.getItem('unisync-period-length')) || 5
  )

  const [calendarMonth, setCalendarMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  )

  const [selectedDate, setSelectedDate] = useState(today)
  const [symptoms, setSymptoms] = useState([])
  const [mood, setMood] = useState('')
  const [notes, setNotes] = useState('')

  const [savedLogs, setSavedLogs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('unisync-logs')) || {}
    } catch {
      return {}
    }
  })

  const selectedKey = dateKey(selectedDate)

  // SALVAMENTO AUTOMÁTICO
  useEffect(() => {
    localStorage.setItem('unisync-last-period', lastPeriod)
    localStorage.setItem('unisync-cycle-length', cycleLength)
    localStorage.setItem('unisync-period-length', periodLength)
    localStorage.setItem('unisync-logs', JSON.stringify(savedLogs))
  }, [lastPeriod, cycleLength, periodLength, savedLogs])

  // CARREGAR REGISTRO DO DIA SELECIONADO
  useEffect(() => {
    const log = savedLogs[selectedKey] || {}

    setSymptoms(log.symptoms || [])
    setMood(log.mood || '')
    setNotes(log.notes || '')
  }, [selectedKey])

  // CÁLCULOS DO CICLO
  let cycleDay = null
  let nextPeriod = null
  let ovulation = null
  let fertileStart = null
  let fertileEnd = null
  let daysUntilPeriod = null
  let error = ''

  if (lastPeriod) {
    const start = parseDate(lastPeriod)
    const difference = Math.floor((today - start) / 86400000)

    if (difference < 0) {
      error = 'A data da última menstruação não pode estar no futuro.'
    } else if (difference > 365) {
      error = 'Confira a data informada. Ela parece muito antiga.'
    } else {
      cycleDay = (difference % cycleLength) + 1

      const cyclesPassed = Math.floor(difference / cycleLength)

      nextPeriod = addDays(
        start,
        (cyclesPassed + 1) * cycleLength
      )

      ovulation = addDays(nextPeriod, -14)
      fertileStart = addDays(ovulation, -5)
      fertileEnd = ovulation

      daysUntilPeriod = Math.ceil(
        (nextPeriod - today) / 86400000
      )
    }
  }

  const selectedPhase = getPhase(
    selectedDate,
    lastPeriod,
    cycleLength,
    periodLength
  )

  // CALENDÁRIO
  function changeMonth(amount) {
    setCalendarMonth(previous =>
      new Date(
        previous.getFullYear(),
        previous.getMonth() + amount,
        1
      )
    )
  }

  const firstDay = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1
  )

  const daysInMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0
  ).getDate()

  const startingWeekday = (firstDay.getDay() + 6) % 7

  const calendarCells = [
    ...Array(startingWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) =>
      new Date(
        calendarMonth.getFullYear(),
        calendarMonth.getMonth(),
        index + 1
      )
    )
  ]

  while (calendarCells.length % 7 !== 0) {
    calendarCells.push(null)
  }

  // REGISTROS DIÁRIOS
  function toggleSymptom(symptom) {
    setSymptoms(previous =>
      previous.includes(symptom)
        ? previous.filter(item => item !== symptom)
        : symptom === 'Nenhum sintoma'
          ? ['Nenhum sintoma']
          : [...previous.filter(item => item !== 'Nenhum sintoma'), symptom]
    )
  }

  function saveLog() {
    setSavedLogs(previous => ({
      ...previous,
      [selectedKey]: {
        symptoms,
        mood,
        notes
      }
    }))

    alert('Seu registro foi salvo com sucesso! 💙')
  }

  function selectDay(date) {
    setSelectedDate(date)
  }

  // ==========================================
  // TELA
  // ==========================================

  return (
    <div className="app">

      {/* CABEÇALHO */}

      <header className="header">
        <div className="logo">
          <span className="logo-icon">✿</span>
          <span>UniSync <strong>Mulher</strong></span>
        </div>

        <nav>
          <a href="#inicio">Início</a>
          <a href="#ciclo">Meu ciclo</a>
          <a href="#calendario">Calendário</a>
          <a href="#prevencao">Saúde</a>
        </nav>

        <div className="profile">B</div>
      </header>

      <main>

        {/* APRESENTAÇÃO */}

        <section className="welcome" id="inicio">
          <div>
            <span className="tag">SEU ESPAÇO DE CUIDADO</span>

            <h1>
              Conheça seu ciclo.<br />
              <span>Cuide de você.</span>
            </h1>

            <p>
              Acompanhe seu ciclo menstrual, compreenda seu corpo
              e tenha informações para cuidar da sua saúde.
            </p>

            <a className="primary-button" href="#ciclo">
              Acompanhar meu ciclo →
            </a>
          </div>

          <div className="hero-illustration">
            <div className="hero-placeholder">
              🌷
              <h3>Seu espaço, sua essência.</h3>
              <p>Conhecimento, cuidado e feminilidade.</p>
            </div>
          </div>
        </section>

        {/* ACOMPANHAMENTO DO CICLO */}

        <section className="section" id="ciclo">

          <div className="section-heading">
            <div>
              <span className="tag">ACOMPANHAMENTO</span>
              <h2>Seu ciclo menstrual</h2>
            </div>

            <span className="cycle-status">
              {lastPeriod && !error
                ? 'Ciclo acompanhado'
                : 'Novo acompanhamento'}
            </span>
          </div>

          <div className="tracker">
            <h3>Vamos conhecer seu ciclo?</h3>
            <p>Informe alguns dados para gerar suas estimativas.</p>

            <div className="form-grid">

              <label>
                Data da última menstruação

                <input
                  type="date"
                  value={lastPeriod}
                  max={dateKey(today)}
                  onChange={e => {
                    setLastPeriod(e.target.value)

                    if (e.target.value) {
                      const date = parseDate(e.target.value)

                      setCalendarMonth(
                        new Date(date.getFullYear(), date.getMonth(), 1)
                      )

                      setSelectedDate(date)
                    }
                  }}
                />
              </label>

              <label>
                Duração média do ciclo

                <select
                  value={cycleLength}
                  onChange={e => setCycleLength(Number(e.target.value))}
                >
                  {Array.from({ length: 21 }, (_, i) => i + 21).map(day => (
                    <option key={day} value={day}>
                      {day} dias
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Duração da menstruação

                <select
                  value={periodLength}
                  onChange={e => setPeriodLength(Number(e.target.value))}
                >
                  {Array.from({ length: 9 }, (_, i) => i + 2).map(day => (
                    <option key={day} value={day}>
                      {day} dias
                    </option>
                  ))}
                </select>
              </label>

            </div>

            {error && <p className="error">{error}</p>}

            {lastPeriod && !error && (

              <div className="results">

                <h3>Seu resumo menstrual</h3>

                <div className="cards">

                  <article className="card blue-card">
                    <span>💙</span>
                    <h3>Dia do ciclo</h3>
                    <strong>{cycleDay}º dia</strong>
                    <p>Seu ciclo atual</p>
                  </article>

                  <article className="card pink-card">
                    <span>🌸</span>
                    <h3>Próxima menstruação</h3>
                    <strong>{formatDate(nextPeriod)}</strong>
                    <p>
                      {daysUntilPeriod === 0
                        ? 'Previsão para hoje'
                        : `Em aproximadamente ${daysUntilPeriod} dias`}
                    </p>
                  </article>

                  <article className="card lilac-card">
                    <span>🌷</span>
                    <h3>Ovulação estimada</h3>
                    <strong>{formatDate(ovulation)}</strong>
                    <p>Data aproximada</p>
                  </article>

                  <article className="card lilac-card">
                    <span>✨</span>
                    <h3>Janela fértil estimada</h3>
                    <strong>
                      {formatDate(fertileStart)} – {formatDate(fertileEnd)}
                    </strong>
                    <p>Estimativa de período fértil</p>
                  </article>

                </div>

                <div className="cycle-info">
                  <strong>Sobre seu acompanhamento</strong>
                  <p>
                    As datas são estimativas baseadas na duração média
                    informada. A ovulação e o período fértil não podem
                    ser confirmados apenas pelo calendário. Não utilize
                    essas previsões como método contraceptivo.
                  </p>
                </div>

              </div>
            )}

          </div>
        </section>

        {/* CALENDÁRIO MENSTRUAL */}

        {lastPeriod && !error && (

          <section className="section calendar-section" id="calendario">

            <div className="section-heading">
              <div>
                <span className="tag">VISÃO MENSAL</span>
                <h2>Calendário do seu ciclo</h2>
                <p>
                  Selecione um dia para conhecer sua fase e registrar
                  como está se sentindo.
                </p>
              </div>
            </div>

            <div className="calendar-box">

              <div className="calendar-top">
                <button onClick={() => changeMonth(-1)}>←</button>

                <h3>
                  {calendarMonth.toLocaleDateString('pt-BR', {
                    month: 'long',
                    year: 'numeric'
                  })}
                </h3>

                <button onClick={() => changeMonth(1)}>→</button>
              </div>

              <div className="calendar-grid">

                {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(day => (
                  <div className="weekday" key={day}>{day}</div>
                ))}

                {calendarCells.map((date, index) => {

                  if (!date) {
                    return (
                      <div
                        className="calendar-empty"
                        key={`empty-${index}`}
                      />
                    )
                  }

                  const phase = getPhase(
                    date,
                    lastPeriod,
                    cycleLength,
                    periodLength
                  )

                  const isSelected = dateKey(date) === selectedKey
                  const isToday = dateKey(date) === dateKey(today)

                  return (
                    <button
                      key={dateKey(date)}
                      className={`calendar-day ${phase.className} ${isSelected ? 'selected-day' : ''} ${isToday ? 'today-day' : ''}`}
                      onClick={() => selectDay(date)}
                      title={phase.name}
                    >
                      {date.getDate()}

                      {savedLogs[dateKey(date)] && (
                        <span className="log-dot">•</span>
                      )}
                    </button>
                  )
                })}

              </div>

              <div className="calendar-legend">
                <span><i className="legend-menstruation" /> Menstruação</span>
                <span><i className="legend-fertile" /> Janela fértil</span>
                <span><i className="legend-ovulation" /> Ovulação</span>
                <span><i className="legend-follicular" /> Folicular</span>
                <span><i className="legend-luteal" /> Fase lútea</span>
              </div>

            </div>

            {/* DETALHES DO DIA */}

            <div className="day-details">

              <span className="tag">SEU DIA SELECIONADO</span>

              <h3>{formatDate(selectedDate)}</h3>

              <div className={`phase-label ${selectedPhase.className}`}>
                {selectedPhase.name}
              </div>

              <p>
                {selectedPhase.name === 'Menstruação'
                  ? 'Período estimado de menstruação. Observe o fluxo e como você está se sentindo.'
                  : selectedPhase.name === 'Janela fértil estimada'
                    ? 'Período estimado de maior possibilidade de gravidez. A previsão não confirma fertilidade.'
                    : selectedPhase.name === 'Ovulação estimada'
                      ? 'Data estimada da ovulação. O calendário não consegue confirmar se ela ocorreu.'
                      : selectedPhase.name === 'Fase folicular'
                        ? 'Fase que antecede a ovulação. As experiências e sensações podem variar.'
                        : selectedPhase.name === 'Fase lútea'
                          ? 'Fase após a ovulação estimada e antes da próxima menstruação.'
                          : 'Informe a data da última menstruação para visualizar as estimativas.'}
              </p>

              {/* DIÁRIO FEMININO */}

              <div className="log-panel">

                <h3>Como você está hoje?</h3>

                <label>Como está seu humor?</label>

                <select
                  value={mood}
                  onChange={e => setMood(e.target.value)}
                >
                  <option value="">Selecione seu humor</option>
                  <option value="Muito bem">😊 Muito bem</option>
                  <option value="Bem">🙂 Bem</option>
                  <option value="Normal">😐 Normal</option>
                  <option value="Sensível">🥺 Sensível</option>
                  <option value="Ansiosa">💭 Ansiosa</option>
                  <option value="Irritada">😣 Irritada</option>
                  <option value="Cansada">😴 Cansada</option>
                </select>

                <label>Sintomas ou sensações</label>

                <div className="symptom-options">

                  {symptomOptions.map(symptom => (
                    <button
                      type="button"
                      key={symptom}
                      className={
                        symptoms.includes(symptom) ? 'symptom-active' : ''
                      }
                      onClick={() => toggleSymptom(symptom)}
                    >
                      {symptom}
                    </button>
                  ))}

                </div>

                <label>Observações</label>

                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Escreva como foi seu dia, suas sensações ou qualquer observação..."
                  rows="4"
                />

                <button
                  className="primary-button save-button"
                  onClick={saveLog}
                >
                  Salvar registro →
                </button>

              </div>
            </div>

          </section>
        )}

        {/* CONHECIMENTO E AUTONOMIA */}

        <section className="section" id="saude-intima">

          <span className="tag">CONHECIMENTO E AUTONOMIA</span>

          <h2>Conheça seu corpo.</h2>

          <p>
            Entender o próprio corpo é uma forma de cuidado.
            Explore os conteúdos e descubra mais sobre sua saúde.
          </p>

          {!activeHealthTopic ? (

            <div className="health-grid">

              {Object.entries(healthTopics).map(([key, topic]) => (
                <article className="health-card" key={key}>
                  <span>{topic.icon}</span>
                  <h3>{topic.title}</h3>
                  <p>{topic.introduction}</p>

                  <button
                    className="health-link"
                    onClick={() => setActiveHealthTopic(key)}
                  >
                    Conhecer mais →
                  </button>
                </article>
              ))}

            </div>

          ) : (

            <div className="health-detail">

              <button
                className="health-back"
                onClick={() => setActiveHealthTopic(null)}
              >
                ← Voltar aos conteúdos
              </button>

              <h3>
                {healthTopics[activeHealthTopic].icon}{' '}
                {healthTopics[activeHealthTopic].title}
              </h3>

              <p>
                {healthTopics[activeHealthTopic].introduction}
              </p>

              {healthTopics[activeHealthTopic].sections.map((section, index) => (
                <div key={index}>
                  <h4>{section.title}</h4>

                  {section.items && (
                    <ul>
                      {section.items.map((item, itemIndex) => (
                        <li key={itemIndex}>{item}</li>
                      ))}
                    </ul>
                  )}

                  {section.text && <p>{section.text}</p>}
                </div>
              ))}

              <div className="cycle-info">
                <strong>Um lembrete importante 💙</strong>
                <p>
                  Este conteúdo é educativo e não substitui avaliação
                  ou orientação de profissionais de saúde.
                </p>
              </div>

            </div>
          )}

        </section>

        {/* PREVENÇÃO, AUTOCUIDADO E SEGURANÇA */}

        {healthSections.map(section => (

          <section
            className="section"
            id={section.id}
            key={section.id}
          >

            <span className="tag">{section.tag}</span>

            <h2>{section.title}</h2>

            <p>{section.description}</p>

            <div className="health-grid">

              {section.cards.map((card, index) => (

                <article className="health-card" key={index}>
                  <span>{card.icon}</span>
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                </article>

              ))}

            </div>

          </section>

        ))}

      </main>

      {/* RODAPÉ */}

      <footer>
        UniSync Mulher · Uma experiência integrada à UniSync.
      </footer>

    </div>
  )
}

export default App








