import { useState, useEffect, useRef } from 'react'
import './App.css'

// ==========================================
// FUNÇÕES AUXILIARES
// ==========================================

function parseDate(value) {
  if (!value) return null

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) return null

  return date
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

function differenceInDays(first, second) {
  const a = Date.UTC(first.getFullYear(), first.getMonth(), first.getDate())
  const b = Date.UTC(second.getFullYear(), second.getMonth(), second.getDate())
  return Math.round((b - a) / 86400000)
}

function formatDate(date) {
  if (!date) return 'Não disponível'
  return date.toLocaleDateString('pt-BR')
}

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function readTextStorage(key, fallback = '') {
  try {
    return localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

function getCycleInfo(date, lastPeriod, cycleLength, periodLength) {
  if (!date || !lastPeriod || date < lastPeriod) {
    return {
      name: 'Sem previsão',
      className: 'unknown',
      description: 'Registre uma menstruação para acompanhar seu ciclo.',
      day: null
    }
  }

  const difference = differenceInDays(lastPeriod, date)
  const day = (difference % cycleLength) + 1
  const ovulationDay = Math.max(1, cycleLength - 14)
  const fertileStart = Math.max(1, ovulationDay - 5)

  if (day <= periodLength) {
    return {
      name: 'Menstruação',
      className: 'menstrual',
      description: 'Período menstrual estimado.',
      day
    }
  }

  if (day === ovulationDay) {
    return {
      name: 'Ovulação',
      className: 'ovulation',
      description: 'Dia estimado da ovulação.',
      day
    }
  }

  if (day >= fertileStart && day < ovulationDay) {
    return {
      name: 'Período fértil',
      className: 'fertile',
      description: 'Janela fértil estimada.',
      day
    }
  }

  if (day < fertileStart) {
    return {
      name: 'Fase folicular',
      className: 'follicular',
      description: 'Fase anterior à ovulação.',
      day
    }
  }

  return {
    name: 'Fase lútea',
    className: 'luteal',
    description: 'Fase após a ovulação.',
    day
  }
}

// ==========================================
// DADOS DO PROJETO
// ==========================================

const symptomOptions = [
  'Cólicas',
  'Dor de cabeça',
  'Inchaço',
  'Cansaço',
  'Acne',
  'Sensibilidade nos seios',
  'Alteração de apetite',
  'Sem sintomas'
]

const moodOptions = [
  '😊 Bem',
  '😌 Tranquila',
  '🥰 Feliz',
  '😢 Sensível',
  '😣 Ansiosa',
  '😴 Cansada',
  '😤 Irritada'
]

const healthTopics = [
  {
    title: 'Conheça seu corpo',
    category: 'AUTOCONHECIMENTO',
    text: 'Conhecer o próprio corpo é um caminho de autonomia. Observar mudanças, entender o ciclo menstrual e reconhecer seus limites são atitudes importantes de autocuidado.',
    tips: [
      'Observe as mudanças do seu ciclo.',
      'Registre sintomas e alterações.',
      'Respeite seus limites e necessidades.'
    ]
  },
  {
    title: 'Saúde preventiva',
    category: 'PREVENÇÃO',
    text: 'O cuidado preventivo envolve acompanhamento profissional, vacinação e exames indicados de acordo com a idade, histórico e necessidades de cada pessoa.',
    tips: [
      'Mantenha suas vacinas atualizadas.',
      'Converse com profissionais de saúde.',
      'Procure uma UBS quando precisar de atendimento.'
    ]
  },
  {
    title: 'Bem-estar emocional',
    category: 'AUTOCUIDADO',
    text: 'Saúde também é bem-estar emocional. Descanso, sono, vínculos saudáveis e acolhimento fazem parte de uma rotina de cuidado.',
    tips: [
      'Respeite seus momentos de descanso.',
      'Procure pessoas de confiança.',
      'Peça ajuda quando sentir necessidade.'
    ]
  },
  {
    title: 'Higiene íntima',
    category: 'SAÚDE ÍNTIMA',
    text: 'A higiene íntima deve ser delicada. A região vaginal possui mecanismos naturais de proteção e não precisa de duchas internas ou produtos perfumados.',
    tips: [
      'Evite duchas vaginais.',
      'Prefira produtos suaves na higiene externa.',
      'Procure atendimento diante de sintomas persistentes.'
    ]
  },
  {
    title: 'Ciclo menstrual',
    category: 'CONHECIMENTO',
    text: 'O ciclo menstrual envolve alterações hormonais e físicas. Sua duração pode variar entre pessoas e também de um mês para outro.',
    tips: [
      'Registre o primeiro dia da menstruação.',
      'Observe alterações no fluxo.',
      'Procure orientação se houver mudanças importantes.'
    ]
  },
  {
    title: 'Alimentação e rotina',
    category: 'BEM-ESTAR',
    text: 'Uma rotina equilibrada envolve alimentação variada, hidratação, sono e movimento respeitando as possibilidades de cada pessoa.',
    tips: [
      'Mantenha uma boa hidratação.',
      'Busque variedade alimentar.',
      'Respeite seu ritmo e suas necessidades.'
    ]
  },
  {
    title: 'Relacionamentos saudáveis',
    category: 'SEGURANÇA',
    text: 'Relações saudáveis são construídas com respeito, liberdade, confiança e consentimento. Controle, ameaça e violência não são demonstrações de cuidado.',
    tips: [
      'Seus limites devem ser respeitados.',
      'Você tem direito de dizer não.',
      'Procure apoio diante de situações de violência.'
    ]
  },
  {
    title: 'Direitos e rede de apoio',
    category: 'PROTEÇÃO',
    text: 'Conhecer seus direitos e saber onde buscar ajuda pode fazer diferença. UBS, serviços sociais e canais especializados podem oferecer orientação e acolhimento.',
    tips: [
      'Identifique pessoas de confiança.',
      'Conheça os serviços públicos disponíveis.',
      'Em emergência, procure ajuda imediatamente.'
    ]
  }
]
const intimateTopics = [
  {
    title: 'Higiene íntima',
    text: 'A higiene deve ser feita na parte externa da região genital, com água e, se desejar, sabonete suave. A vagina possui mecanismos próprios de limpeza.',
    tips: [
      'Não faça duchas vaginais.',
      'Evite desodorantes íntimos e produtos perfumados.',
      'Prefira roupas confortáveis e evite permanecer muito tempo com roupas úmidas.'
    ]
  },
  {
    title: 'Corrimento e alterações',
    text: 'O corrimento vaginal pode variar ao longo do ciclo. Mudanças de cor, odor, quantidade ou consistência acompanhadas de desconforto merecem avaliação profissional.',
    tips: [
      'Observe mudanças persistentes.',
      'Coceira, ardor, dor ou odor forte são motivos para buscar atendimento.',
      'Evite usar medicamentos por conta própria.'
    ]
  },
  {
    title: 'Prevenção de ISTs',
    text: 'Infecções sexualmente transmissíveis podem não apresentar sintomas. A prevenção combina informação, preservativos, testagem e acompanhamento em saúde.',
    tips: [
      'Converse sobre prevenção com profissionais de saúde.',
      'Use preservativos externos ou internos.',
      'Procure uma unidade de saúde para orientação e testagem.'
    ]
  },
  {
    title: 'Contracepção',
    text: 'Existem diferentes métodos contraceptivos, com características e indicações próprias. A escolha deve considerar sua saúde, rotina e preferências, com orientação profissional.',
    tips: [
      'Conheça as opções disponíveis.',
      'Pergunte sobre benefícios, riscos e possíveis efeitos.',
      'Lembre-se: métodos hormonais não protegem contra ISTs.'
    ]
  },
  {
    title: 'Quando procurar atendimento',
    text: 'Dor pélvica intensa, sangramento muito intenso, febre associada a sintomas íntimos, desmaio ou dor súbita importante precisam de avaliação rápida.',
    tips: [
      'Não ignore sintomas intensos ou persistentes.',
      'Em caso de emergência, procure pronto atendimento.',
      'Anote sintomas e quando começaram para conversar com o profissional.'
    ]
  }
]

// CONDIÇÕES GINECOLÓGICAS

const conditionTopics = [
  {
    title: 'Síndrome dos Ovários Policísticos (SOP)',
    category: 'SAÚDE HORMONAL',
    text: 'A SOP é uma condição hormonal e metabólica que pode afetar a ovulação. Ela pode estar associada a ciclos menstruais irregulares, acne, aumento de pelos, queda de cabelo e alterações metabólicas. Nem todas as pessoas apresentam os mesmos sinais.',
    tips: [
      'Ciclos muito irregulares ou ausência de menstruação merecem avaliação.',
      'O diagnóstico considera histórico, sintomas, avaliação clínica e, quando indicado, exames.',
      'A aparência dos ovários no ultrassom, isoladamente, não confirma SOP.',
      'O acompanhamento e o tratamento são individualizados.'
    ]
  },
  {
    title: 'Endometriose',
    category: 'SAÚDE GINECOLÓGICA',
    text: 'A endometriose é uma condição em que um tecido semelhante ao revestimento interno do útero cresce fora dele. Pode causar cólicas intensas, dor pélvica, dor durante relações sexuais e sintomas intestinais ou urinários, especialmente no período menstrual.',
    tips: [
      'Dor menstrual incapacitante não deve ser considerada normal ou inevitável.',
      'Registre quando a dor aparece, sua intensidade e como interfere na rotina.',
      'A investigação pode envolver avaliação clínica e exames de imagem.',
      'Um exame de imagem normal nem sempre exclui endometriose.',
      'Existem possibilidades de tratamento que devem ser discutidas com profissionais de saúde.'
    ]
  }
]

// ENTRE RENDAS & CUIDADOS

const lingerieTopics = [
  {
    title: 'Calcinha de algodão',
    category: 'ESCOLHAS CONFORTÁVEIS',
    text: 'O algodão, especialmente na região do forro, costuma ser uma opção confortável e permite maior circulação de ar. Isso pode ajudar a reduzir a sensação de abafamento e umidade. Não é obrigatório usar peças totalmente de algodão: conforto e ausência de irritação também importam.',
    tips: [
      'Dê preferência a peças com forro de algodão, se isso for confortável para você.',
      'Observe se tecidos ou acabamentos provocam coceira ou irritação.',
      'Escolha modelos que não apertem nem provoquem atrito.'
    ]
  },
  {
    title: 'Quando trocar a calcinha?',
    category: 'HIGIENE DIÁRIA',
    text: 'Trocar a calcinha diariamente é uma prática básica de higiene. Depois de exercícios, suor intenso ou contato com água, pode ser confortável trocar a peça para não permanecer com a região úmida por muito tempo.',
    tips: [
      'Troque a peça todos os dias.',
      'Após treinar ou suar bastante, prefira colocar uma peça limpa e seca.',
      'Evite permanecer por muito tempo com roupa íntima molhada.',
      'Se houver suor ou secreção em excesso, ajuste a frequência conforme sua necessidade.'
    ]
  },
  {
    title: 'Lavagem e conservação',
    category: 'CUIDADO COM AS PEÇAS',
    text: 'A roupa íntima deve ser lavada após cada uso e completamente seca antes de ser guardada. Uma lavagem adequada ajuda a remover suor, secreções e resíduos que podem irritar a pele.',
    tips: [
      'Lave após cada uso, seguindo as instruções da etiqueta.',
      'Enxágue bem para evitar resíduos de sabão.',
      'Deixe secar completamente, em local ventilado.',
      'Se sua pele for sensível, evite produtos muito perfumados.'
    ]
  },
  {
    title: 'Sutiã: conforto em primeiro lugar',
    category: 'BEM-ESTAR',
    text: 'Um sutiã adequado deve acompanhar o corpo sem machucar, apertar ou deixar marcas dolorosas. A necessidade de usar sutiã varia de pessoa para pessoa: não existe obrigação médica geral de dormir com ele.',
    tips: [
      'Confira se a faixa não aperta e se as alças não machucam.',
      'Evite modelos que provoquem dor ou irritação.',
      'Escolha o suporte de acordo com sua atividade e preferência.',
      'Você pode ficar sem sutiã se isso for confortável para você.'
    ]
  },
  {
    title: 'Rendas, tecidos e autoestima',
    category: 'SEU ESTILO, SUAS ESCOLHAS',
    text: 'Renda e tecidos sintéticos não são automaticamente prejudiciais. O importante é observar como sua pele reage, evitar peças que causem atrito ou irritação e priorizar conforto. Ser bem cuidada também é se sentir bonita e à vontade no próprio corpo.',
    tips: [
      'Não precisa abandonar a renda se ela não causar desconforto.',
      'Evite peças muito apertadas por períodos prolongados.',
      'Se houver irritação, experimente outro tecido ou modelagem.',
      'Sua lingerie deve respeitar seu corpo, não o contrário.'
    ]
  }
]

const emergencyContacts = [
  {
    name: 'Polícia Militar',
    number: '190',
    description: 'Emergências e situações de perigo imediato.'
  },
  {
    name: 'Central de Atendimento à Mulher',
    number: '180',
    description: 'Orientação, acolhimento e denúncias de violência contra a mulher.'
  },
  {
    name: 'SAMU',
    number: '192',
    description: 'Urgências e emergências de saúde.'
  },
  {
    name: 'Disque Direitos Humanos',
    number: '100',
    description: 'Denúncias de violações de direitos humanos.'
  }
]

const STORAGE_KEYS = [
  'unisync-last-period',
  'unisync-cycle-length',
  'unisync-period-length',
  'unisync-logs',
  'unisync-trusted-contacts',
  'unisync-appointments',
  'unisync-medications',
  'unisync-dose-records'
]
// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

function App() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayKey = dateKey(today)

  const [activeScreen, setActiveScreen] = useState('inicio')

  function navigateTo(screen) {
    setActiveScreen(screen)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const skipNextPersist = useRef(false)

  // CICLO

  const [lastPeriod, setLastPeriod] = useState(
    () => readTextStorage('unisync-last-period')
  )

  const [cycleLength, setCycleLength] = useState(() => {
    const value = Number(readTextStorage('unisync-cycle-length', '28'))
    return Number.isInteger(value) && value >= 21 && value <= 41 ? value : 28
  })

  const [periodLength, setPeriodLength] = useState(() => {
    const value = Number(readTextStorage('unisync-period-length', '5'))
    return Number.isInteger(value) && value >= 2 && value <= 10 ? value : 5
  })

  // CALENDÁRIO E DIÁRIO

  const [calendarMonth, setCalendarMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  )

  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [symptoms, setSymptoms] = useState([])
  const [mood, setMood] = useState('')
  const [notes, setNotes] = useState('')

  const [activeTopic, setActiveTopic] = useState(-1)
  const [activeIntimateTopic, setActiveIntimateTopic] = useState(-1)
  const [activeConditionTopic, setActiveConditionTopic] = useState(-1)
  const [activeLingerieTopic, setActiveLingerieTopic] = useState(-1)

  const [savedLogs, setSavedLogs] = useState(() => {
    const value = readStorage('unisync-logs', {})
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  })

  // CONTATOS DE CONFIANÇA

  const [trustedContacts, setTrustedContacts] = useState(() => {
    const value = readStorage('unisync-trusted-contacts', [])
    return Array.isArray(value) ? value : []
  })

  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')

  // CONSULTAS E EXAMES

  const [appointments, setAppointments] = useState(() => {
    const value = readStorage('unisync-appointments', [])
    return Array.isArray(value) ? value : []
  })

  const [appointmentTitle, setAppointmentTitle] = useState('')
  const [appointmentDate, setAppointmentDate] = useState('')
  const [appointmentType, setAppointmentType] = useState('Consulta')
  const [appointmentNotes, setAppointmentNotes] = useState('')

  // MEDICAMENTOS

  const [medications, setMedications] = useState(() => {
    const value = readStorage('unisync-medications', [])
    return Array.isArray(value) ? value : []
  })

  const [medicationName, setMedicationName] = useState('')
  const [medicationDose, setMedicationDose] = useState('')
  const [medicationSchedule, setMedicationSchedule] = useState('')
  const [medicationInstructions, setMedicationInstructions] = useState('')

  const [doseRecords, setDoseRecords] = useState(() => {
    const value = readStorage('unisync-dose-records', {})
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  })

  // ARMAZENAMENTO AUTOMÁTICO

  useEffect(() => {
    if (skipNextPersist.current) {
      skipNextPersist.current = false
      return
    }

    writeStorage('unisync-last-period', lastPeriod)
    writeStorage('unisync-cycle-length', String(cycleLength))
    writeStorage('unisync-period-length', String(periodLength))
    writeStorage('unisync-logs', JSON.stringify(savedLogs))
    writeStorage('unisync-trusted-contacts', JSON.stringify(trustedContacts))
    writeStorage('unisync-appointments', JSON.stringify(appointments))
    writeStorage('unisync-medications', JSON.stringify(medications))
    writeStorage('unisync-dose-records', JSON.stringify(doseRecords))
  }, [
    lastPeriod,
    cycleLength,
    periodLength,
    savedLogs,
    trustedContacts,
    appointments,
    medications,
    doseRecords
  ])
    // CARREGAMENTO DO DIÁRIO

  useEffect(() => {
    const log = savedLogs[selectedDate]
    setSymptoms(Array.isArray(log?.symptoms) ? log.symptoms : [])
    setMood(typeof log?.mood === 'string' ? log.mood : '')
    setNotes(typeof log?.notes === 'string' ? log.notes : '')
  }, [selectedDate, savedLogs])

  // ==========================================
  // CÁLCULOS DO CICLO MENSTRUAL - CORRIGIDOS
  // ==========================================

  const start = parseDate(lastPeriod)

  const validDate =
    start &&
    !Number.isNaN(start.getTime()) &&
    start <= today &&
    differenceInDays(start, today) <= 730 &&
    Number.isInteger(cycleLength) &&
    cycleLength >= 21 &&
    cycleLength <= 41 &&
    Number.isInteger(periodLength) &&
    periodLength >= 2 &&
    periodLength <= 10 &&
    periodLength < cycleLength

  // Avança ciclos completos desde a última data registrada.
  // Se a previsão cair hoje, mantém hoje; se já passou, avança um ciclo.
  const elapsedDays = validDate ? differenceInDays(start, today) : 0
  const cyclesElapsed = validDate
    ? Math.max(1, Math.ceil(elapsedDays / cycleLength))
    : 0

  const nextPeriod = validDate
    ? addDays(start, cyclesElapsed * cycleLength)
    : null

  const ovulation = nextPeriod ? addDays(nextPeriod, -14) : null
  const fertileStart = ovulation ? addDays(ovulation, -5) : null

  const daysUntilPeriod = nextPeriod
    ? differenceInDays(today, nextPeriod)
    : null

  const currentPhase = validDate
    ? getCycleInfo(today, start, cycleLength, periodLength)
    : null

  const selectedPhase = getCycleInfo(
    parseDate(selectedDate),
    start,
    cycleLength,
    periodLength
  )

  // DIÁRIO

  function toggleSymptom(symptom) {
    setSymptoms(current => {
      if (symptom === 'Sem sintomas') {
        return current.includes('Sem sintomas') ? [] : ['Sem sintomas']
      }

      const withoutNone = current.filter(item => item !== 'Sem sintomas')

      return withoutNone.includes(symptom)
        ? withoutNone.filter(item => item !== symptom)
        : [...withoutNone, symptom]
    })
  }

  function saveLog() {
    const selected = parseDate(selectedDate)

    if (!selected || selected > today) {
      alert('Não é possível salvar registros em datas futuras.')
      return
    }

    if (!symptoms.length && !mood && !notes.trim()) {
      alert('Preencha pelo menos uma informação antes de salvar.')
      return
    }

    setSavedLogs(current => ({
      ...current,
      [selectedDate]: { symptoms, mood, notes: notes.trim() }
    }))

    alert('Registro salvo com sucesso! 💙')
  }

  function deleteLog() {
    if (!savedLogs[selectedDate]) {
      alert('Não existe registro salvo nesta data.')
      return
    }

    if (!window.confirm('Deseja excluir o registro deste dia?')) return

    setSavedLogs(current => {
      const updated = { ...current }
      delete updated[selectedDate]
      return updated
    })

    setSymptoms([])
    setMood('')
    setNotes('')
    alert('Registro excluído.')
  }
    // CALENDÁRIO

  function changeMonth(amount) {
    setCalendarMonth(current =>
      new Date(current.getFullYear(), current.getMonth() + amount, 1)
    )
  }

  function getCalendarPhase(date) {
    if (!validDate || date < start) return 'unknown'

    return getCycleInfo(date, start, cycleLength, periodLength).className
  }

  function goToToday() {
    setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1))
    setSelectedDate(todayKey)
  }

  // CONTATOS DE CONFIANÇA

  function addTrustedContact(event) {
    event.preventDefault()

    if (!contactName.trim() || !contactPhone.trim()) {
      alert('Preencha o nome e o telefone do contato.')
      return
    }

    setTrustedContacts(current => [
      ...current,
      { id: Date.now(), name: contactName.trim(), phone: contactPhone.trim() }
    ])

    setContactName('')
    setContactPhone('')
    alert('Contato adicionado! 💙')
  }

  function removeTrustedContact(id) {
    if (!window.confirm('Deseja remover este contato?')) return
    setTrustedContacts(current => current.filter(contact => contact.id !== id))
  }

  // CONSULTAS E EXAMES

  function addAppointment(event) {
    event.preventDefault()

    if (!appointmentTitle.trim() || !appointmentDate) {
      alert('Informe o nome e a data do compromisso.')
      return
    }

    if (!parseDate(appointmentDate)) {
      alert('Informe uma data válida.')
      return
    }

    setAppointments(current => [
      ...current,
      {
        id: Date.now(),
        title: appointmentTitle.trim(),
        date: appointmentDate,
        type: appointmentType,
        notes: appointmentNotes.trim()
      }
    ])

    setAppointmentTitle('')
    setAppointmentDate('')
    setAppointmentType('Consulta')
    setAppointmentNotes('')
    alert('Compromisso adicionado! 💙')
  }

  function removeAppointment(id) {
    if (!window.confirm('Deseja excluir este compromisso?')) return
    setAppointments(current => current.filter(item => item.id !== id))
  }

  const sortedAppointments = [...appointments].sort((a, b) =>
    String(a.date).localeCompare(String(b.date))
  )

  // MEDICAMENTOS

  function addMedication(event) {
    event.preventDefault()

    if (!medicationName.trim()) {
      alert('Informe o nome do medicamento.')
      return
    }

    setMedications(current => [
      ...current,
      {
        id: Date.now(),
        name: medicationName.trim(),
        dose: medicationDose.trim(),
        schedule: medicationSchedule.trim(),
        instructions: medicationInstructions.trim()
      }
    ])

    setMedicationName('')
    setMedicationDose('')
    setMedicationSchedule('')
    setMedicationInstructions('')
    alert('Medicamento cadastrado! 💙')
  }

  function removeMedication(id) {
    if (!window.confirm('Deseja remover este medicamento?')) return

    setMedications(current => current.filter(item => item.id !== id))

    setDoseRecords(current => {
      const updated = { ...current }
      Object.keys(updated).forEach(key => {
        if (key.endsWith(`-${id}`)) delete updated[key]
      })
      return updated
    })
  }

  function toggleDose(medicationId) {
    const key = `${todayKey}-${medicationId}`
    setDoseRecords(current => ({ ...current, [key]: !current[key] }))
  }

  // EXCLUSÃO TOTAL DOS DADOS

  function clearAllData() {
    const confirmed = window.confirm(
      'Deseja realmente apagar todos os seus dados? Essa ação não poderá ser desfeita.'
    )
    if (!confirmed) return

    const secondConfirmation = window.confirm(
      'Confirma a exclusão de todos os registros, contatos, consultas e medicamentos?'
    )
    if (!secondConfirmation) return

    try {
      STORAGE_KEYS.forEach(key => localStorage.removeItem(key))
    } catch {
      alert('Não foi possível limpar o armazenamento do navegador.')
      return
    }

    skipNextPersist.current = true

    setLastPeriod('')
    setCycleLength(28)
    setPeriodLength(5)
    setSavedLogs({})
    setSymptoms([])
    setMood('')
    setNotes('')
    setTrustedContacts([])
    setContactName('')
    setContactPhone('')
    setAppointments([])
    setAppointmentTitle('')
    setAppointmentDate('')
    setAppointmentType('Consulta')
    setAppointmentNotes('')
    setMedications([])
    setMedicationName('')
    setMedicationDose('')
    setMedicationSchedule('')
    setMedicationInstructions('')
    setDoseRecords({})
    setSelectedDate(todayKey)
    setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1))

    alert('Seus dados foram apagados desta aplicação. 💙')
  }

  // ESTRUTURA DO CALENDÁRIO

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

  const offset = (firstDay.getDay() + 6) % 7

  const calendarDays = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ]

  const savedLogCount = Object.keys(savedLogs).length

  // COMPONENTES PARA EXIBIR CARTÕES DE CONTEÚDO

  function TopicCards({ topics, activeIndex, onSelect }) {
    return (
      <div className="health-grid">
        {topics.map((topic, index) => (
          <article className={`topic-card-wrap ${activeIndex === index ? 'topic-card-open' : ''}`} key={topic.title}>
            <button
              type="button"
              className={`health-card ${activeIndex === index ? 'active' : ''}`}
              onClick={() => onSelect(activeIndex === index ? -1 : index)}
              aria-expanded={activeIndex === index}
            >
              <span className="health-number">{String(index + 1).padStart(2, '0')}</span>
              {topic.category && <small>{topic.category}</small>}
              <h3>{topic.title}</h3>
              <span>{activeIndex === index ? 'Fechar conteúdo ↑' : 'Saiba mais ↗'}</span>
            </button>
            {activeIndex === index && (
              <div className="topic-inline-detail">
                <p>{topic.text}</p>
                <strong>O que você precisa saber</strong>
                <ul>{topic.tips.map(tip => <li key={tip}>{tip}</li>)}</ul>
              </div>
            )}
          </article>
        ))}
      </div>
    )
  }
    // ==========================================
  // INTERFACE PRINCIPAL
  // ==========================================

  return (
    <div className="app">

      {/* CABEÇALHO E NAVEGAÇÃO */}
      <header className="header">
        <button
          type="button"
          className="logo logo-button"
          onClick={() => navigateTo('inicio')}
          aria-label="Voltar ao início do UniSync Mulher"
        >
          <span className="logo-symbol">✿</span>
          <span>UniSync <strong>Mulher</strong></span>
        </button>

        <nav className="desktop-nav" aria-label="Navegação principal">
          <button type="button" className={activeScreen === 'inicio' ? 'nav-active' : ''} onClick={() => navigateTo('inicio')}>Início</button>
          <button type="button" className={activeScreen === 'ciclo' ? 'nav-active' : ''} onClick={() => navigateTo('ciclo')}>Meu ciclo</button>
          <button type="button" className={activeScreen === 'calendario' ? 'nav-active' : ''} onClick={() => navigateTo('calendario')}>Calendário</button>
          <button type="button" className={activeScreen === 'diario' ? 'nav-active' : ''} onClick={() => navigateTo('diario')}>Diário</button>
          <button type="button" className={activeScreen === 'saude' ? 'nav-active' : ''} onClick={() => navigateTo('saude')}>Saúde</button>
          <button type="button" className={activeScreen === 'seguranca' ? 'nav-active' : ''} onClick={() => navigateTo('seguranca')}>Segurança</button>
        </nav>
      </header>

      <main>

        {/* INÍCIO */}

        {activeScreen === 'inicio' && (
          <>
            <section className="welcome" id="inicio">
              <div className="welcome-content">
                <span className="tag">SEU ESPAÇO DE CUIDADO</span>
                <h1>Seu espaço,<br /><span>sua essência.</span></h1>
                <p>
                  Um espaço de conhecimento, acolhimento e autonomia
                  para acompanhar seu corpo e cuidar de você.
                </p>
                <button type="button" className="primary-button" onClick={() => navigateTo('ciclo')}>
                  Conheça seu ciclo
                </button>
              </div>

              <div className="hero-illustration">
                <div className="hero-flower">✿</div>
                <div className="hero-circle">
                  <span>Floresça<br />no seu tempo.</span>
                </div>
                <span className="hero-decoration">✧</span>
              </div>
            </section>

            <section className="home-dashboard" aria-labelledby="dashboard-title">
              <div className="section-heading">
                <span className="tag">SEU ESPAÇO, NO SEU TEMPO</span>
                <h2 id="dashboard-title">Por onde vamos começar?</h2>
                <p>Escolha uma área para acessar suas ferramentas e conteúdos.</p>
              </div>

              <div className="dashboard-grid">
                <button type="button" className="dashboard-card" onClick={() => navigateTo('ciclo')}>
                  <span className="dashboard-icon">♡</span>
                  <span className="dashboard-card-copy"><strong>Meu ciclo</strong><small>Acompanhe seu ciclo menstrual</small></span>
                  <span className="dashboard-arrow">↗</span>
                </button>

                <button type="button" className="dashboard-card" onClick={() => navigateTo('calendario')}>
                  <span className="dashboard-icon">▦</span>
                  <span className="dashboard-card-copy"><strong>Calendário</strong><small>Visualize as fases do mês</small></span>
                  <span className="dashboard-arrow">↗</span>
                </button>

                <button type="button" className="dashboard-card" onClick={() => navigateTo('diario')}>
                  <span className="dashboard-icon">✎</span>
                  <span className="dashboard-card-copy"><strong>Meu diário</strong><small>Registre sintomas e emoções</small></span>
                  <span className="dashboard-arrow">↗</span>
                </button>

                <button type="button" className="dashboard-card" onClick={() => navigateTo('saude')}>
                  <span className="dashboard-icon">✿</span>
                  <span className="dashboard-card-copy"><strong>Saúde e conhecimento</strong><small>Informação para cuidar de você</small></span>
                  <span className="dashboard-arrow">↗</span>
                </button>

                <button type="button" className="dashboard-card" onClick={() => navigateTo('cuidados-intimos')}>
                  <span className="dashboard-icon">❀</span>
                  <span className="dashboard-card-copy"><strong>Cuidados íntimos</strong><small>Conheça seu corpo com informação</small></span>
                  <span className="dashboard-arrow">↗</span>
                </button>

                <button type="button" className="dashboard-card" onClick={() => navigateTo('condicoes')}>
                  <span className="dashboard-icon">＋</span>
                  <span className="dashboard-card-copy"><strong>SOP e endometriose</strong><small>Entenda condições ginecológicas</small></span>
                  <span className="dashboard-arrow">↗</span>
                </button>

                <button type="button" className="dashboard-card" onClick={() => navigateTo('entre-rendas')}>
                  <span className="dashboard-icon">♡</span>
                  <span className="dashboard-card-copy"><strong>Entre Rendas & Cuidados</strong><small>Conforto, intimidade e autocuidado</small></span>
                  <span className="dashboard-arrow">↗</span>
                </button>

                <button type="button" className="dashboard-card" onClick={() => navigateTo('seguranca')}>
                  <span className="dashboard-icon">⌑</span>
                  <span className="dashboard-card-copy"><strong>Segurança e apoio</strong><small>Contatos e canais de acolhimento</small></span>
                  <span className="dashboard-arrow">↗</span>
                </button>

                <button type="button" className="dashboard-card" onClick={() => navigateTo('acompanhamento-medico')}>
                  <span className="dashboard-icon">＋</span>
                  <span className="dashboard-card-copy"><strong>Consultas e exames</strong><small>Organize seu acompanhamento</small></span>
                  <span className="dashboard-arrow">↗</span>
                </button>

                <button type="button" className="dashboard-card" onClick={() => navigateTo('medicamentos')}>
                  <span className="dashboard-icon">✚</span>
                  <span className="dashboard-card-copy"><strong>Medicamentos</strong><small>Organize seus registros e doses</small></span>
                  <span className="dashboard-arrow">↗</span>
                </button>

                <button type="button" className="dashboard-card" onClick={() => navigateTo('autocuidado')}>
                  <span className="dashboard-icon">✧</span>
                  <span className="dashboard-card-copy"><strong>Autocuidado</strong><small>Pequenas atitudes para sua rotina</small></span>
                  <span className="dashboard-arrow">↗</span>
                </button>
              </div>
            </section>
          </>
        )}

        {/* CICLO MENSTRUAL */}

        {activeScreen === 'ciclo' && (
          <section className="section screen-section" id="ciclo">
            <button type="button" className="screen-back-button" onClick={() => navigateTo('inicio')}>
              ← Voltar ao início
            </button>

            <div className="section-heading">
              <span className="tag">AUTOCONHECIMENTO</span>
              <h2>Meu ciclo menstrual</h2>
              <p>Acompanhe seu ciclo e conheça melhor os sinais do seu corpo.</p>
            </div>

            <div className="tracker">
              <div className="tracker-form">
                <label>
                  Primeiro dia da última menstruação
                  <input
                    type="date"
                    value={lastPeriod}
                    max={todayKey}
                    onChange={event => setLastPeriod(event.target.value)}
                  />
                </label>

                <label>
                  Duração média do ciclo
                  <select value={cycleLength} onChange={event => setCycleLength(Number(event.target.value))}>
                    {Array.from({ length: 21 }, (_, i) => i + 21).map(number => (
                      <option key={number} value={number}>{number} dias</option>
                    ))}
                  </select>
                </label>

                <label>
                  Duração da menstruação
                  <select value={periodLength} onChange={event => setPeriodLength(Number(event.target.value))}>
                    {Array.from({ length: 9 }, (_, i) => i + 2).map(number => (
                      <option key={number} value={number}>{number} dias</option>
                    ))}
                  </select>
                </label>
              </div>

              {!lastPeriod && (
                <p className="notice">Registre a data da sua última menstruação para começar.</p>
              )}

              {lastPeriod && !validDate && (
                <p className="notice">
                  Não foi possível utilizar essa data. Confira se ela é válida,
                  se não é anterior a dois anos e se a duração da menstruação
                  é menor que a duração do ciclo.
                </p>
              )}

              {validDate && (
                <>
                  <div className="cycle-results">
                    <div className="cycle-card current">
                      <span>FASE ATUAL</span>
                      <h3>{currentPhase.name}</h3>
                      <p>{currentPhase.description}</p>
                      <small>Dia {currentPhase.day} do ciclo estimado</small>
                    </div>

                    <div className="cycle-card">
                      <span>PRÓXIMA MENSTRUAÇÃO</span>
                      <h3>{formatDate(nextPeriod)}</h3>
                      <p>
                        {daysUntilPeriod < 0
                          ? 'Previsão seguinte à data registrada'
                          : daysUntilPeriod === 0
                            ? 'Previsão para hoje'
                            : `Estimativa em ${daysUntilPeriod} dias`}
                      </p>
                    </div>

                    <div className="cycle-card">
                      <span>OVULAÇÃO ESTIMADA</span>
                      <h3>{formatDate(ovulation)}</h3>
                      <p>Estimativa baseada no ciclo informado.</p>
                    </div>

                    <div className="cycle-card">
                      <span>PERÍODO FÉRTIL ESTIMADO</span>
                      <h3>{formatDate(fertileStart)} a {formatDate(ovulation)}</h3>
                      <p>Janela estimada de fertilidade.</p>
                    </div>
                  </div>

                  <p className="notice">
                    A previsão considera ciclos de duração regular.
                    Se seu ciclo variar, a data real poderá ser diferente.
                  </p>
                </>
              )}

              <p className="disclaimer">
                As previsões são aproximadas e não substituem avaliação
                profissional. O calendário não deve ser usado como método
                contraceptivo.
              </p>
            </div>
          </section>
        )}
                {/* CALENDÁRIO */}

        {activeScreen === 'calendario' && (
          <section className="section screen-section" id="calendario">
            <button type="button" className="screen-back-button" onClick={() => navigateTo('inicio')}>
              ← Voltar ao início
            </button>

            <div className="section-heading">
              <span className="tag">ACOMPANHAMENTO</span>
              <h2>Calendário do ciclo</h2>
              <p>Visualize as fases estimadas ao longo do mês.</p>
            </div>

            <div className="calendar-box">
              <div className="calendar-header">
                <button type="button" onClick={() => changeMonth(-1)} aria-label="Mês anterior">‹</button>
                <h3>
                  {calendarMonth.toLocaleDateString('pt-BR', {
                    month: 'long',
                    year: 'numeric'
                  })}
                </h3>
                <button type="button" onClick={() => changeMonth(1)} aria-label="Próximo mês">›</button>
              </div>

              <button type="button" className="calendar-today" onClick={goToToday}>
                Voltar para hoje
              </button>

              <div className="calendar-grid">
                {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(day => (
                  <div className="weekday" key={day}>{day}</div>
                ))}

                {calendarDays.map((day, index) => {
                  if (!day) return <div key={`empty-${index}`} />

                  const date = new Date(
                    calendarMonth.getFullYear(),
                    calendarMonth.getMonth(),
                    day
                  )

                  const key = dateKey(date)
                  const phase = getCalendarPhase(date)
                  const isToday = key === todayKey
                  const hasLog = Boolean(savedLogs[key])

                  return (
                    <button
                      type="button"
                      key={key}
                      className={`calendar-day ${phase} ${
                        selectedDate === key ? 'selected' : ''
                      } ${isToday ? 'today' : ''}`}
                      onClick={() => setSelectedDate(key)}
                      aria-label={`${day}, ${phase}`}
                    >
                      {day}
                      {hasLog && <i className="log-indicator" />}
                    </button>
                  )
                })}
              </div>

              <div className="calendar-legend">
                <span><i className="legend-dot menstrual" />Menstruação</span>
                <span><i className="legend-dot fertile" />Período fértil</span>
                <span><i className="legend-dot ovulation" />Ovulação</span>
                <span><i className="legend-dot follicular" />Fase folicular</span>
                <span><i className="legend-dot luteal" />Fase lútea</span>
              </div>

              <div className="selected-day">
                <h3>{formatDate(parseDate(selectedDate))}</h3>
                <p>Fase estimada: <strong>{selectedPhase.name}</strong></p>
                <p>{selectedPhase.description}</p>
                {savedLogs[selectedDate] && (
                  <p className="notice">Você possui um registro neste dia. 💙</p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* DIÁRIO */}

        {activeScreen === 'diario' && (
          <section className="section screen-section" id="diario">
            <button type="button" className="screen-back-button" onClick={() => navigateTo('inicio')}>
              ← Voltar ao início
            </button>

            <div className="section-heading">
              <span className="tag">ESCUTA E ACOLHIMENTO</span>
              <h2>Meu diário</h2>
              <p>Registre como você está se sentindo.</p>
            </div>

            <div className="diary-box">
              <label>
                Escolha o dia
                <input
                  type="date"
                  value={selectedDate}
                  max={todayKey}
                  onChange={event => setSelectedDate(event.target.value)}
                />
              </label>

              <div className="diary-field">
                <h3>Como você está se sentindo?</h3>
                <div className="mood-grid">
                  {moodOptions.map(option => (
                    <button
                      type="button"
                      key={option.value}
                      className={`mood-option ${mood === option.value ? 'selected' : ''}`}
                      onClick={() => setMood(mood === option.value ? '' : option.value)}
                    >
                      <span>{option.icon}</span>
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="diary-field">
                <h3>Quais sintomas você sentiu?</h3>
                <div className="symptom-grid">
                  {symptomOptions.map(symptom => (
                    <button
                      type="button"
                      key={symptom}
                      className={`symptom-option ${symptoms.includes(symptom) ? 'selected' : ''}`}
                      onClick={() => toggleSymptom(symptom)}
                    >
                      {symptom}
                    </button>
                  ))}
                </div>
              </div>

              <label className="notes-label">
                Anotações pessoais
                <textarea
                  value={notes}
                  onChange={event => setNotes(event.target.value)}
                  placeholder="Escreva livremente sobre seu dia..."
                  rows={5}
                />
              </label>

              <div className="diary-actions">
                <button type="button" className="primary-button" onClick={saveLog}>
                  Salvar registro
                </button>
                <button type="button" className="secondary-button" onClick={deleteLog}>
                  Excluir registro
                </button>
              </div>

              <p className="diary-counter">
                Você possui {savedLogCount} registro(s) salvo(s).
              </p>
            </div>
          </section>
        )}
                {/* SAÚDE E CONHECIMENTO */}

        {activeScreen === 'saude' && (
          <section className="section screen-section" id="saude">
            <button type="button" className="screen-back-button" onClick={() => navigateTo('inicio')}>
              ← Voltar ao início
            </button>

            <div className="section-heading">
              <span className="tag">INFORMAÇÃO E AUTONOMIA</span>
              <h2>Saúde e conhecimento</h2>
              <p>Informação de qualidade para compreender seu corpo e suas necessidades.</p>
            </div>

            <TopicCards
              topics={healthTopics}
              activeIndex={activeTopic}
              onSelect={setActiveTopic}
            />

            <p className="disclaimer">
              Conteúdos educativos. Em caso de dúvidas ou sintomas persistentes,
              procure orientação de um profissional de saúde.
            </p>
          </section>
        )}

        {/* CUIDADOS ÍNTIMOS */}

        {activeScreen === 'cuidados-intimos' && (
          <section className="section screen-section" id="cuidados-intimos">
            <button type="button" className="screen-back-button" onClick={() => navigateTo('inicio')}>
              ← Voltar ao início
            </button>

            <div className="section-heading">
              <span className="tag">CONHECIMENTO DO CORPO</span>
              <h2>Cuidados íntimos</h2>
              <p>Conhecer o próprio corpo também é uma forma de autocuidado.</p>
            </div>

            <TopicCards
              topics={intimateTopics}
              activeIndex={activeIntimateTopic}
              onSelect={setActiveIntimateTopic}
            />

            <p className="disclaimer">
              Cada corpo possui características próprias. Evite automedicação
              e procure atendimento quando perceber alterações persistentes.
            </p>
          </section>
        )}

        {/* CONDIÇÕES GINECOLÓGICAS */}

        {activeScreen === 'condicoes' && (
          <section className="section screen-section" id="condicoes">
            <button type="button" className="screen-back-button" onClick={() => navigateTo('inicio')}>
              ← Voltar ao início
            </button>

            <div className="section-heading">
              <span className="tag">SAÚDE GINECOLÓGICA</span>
              <h2>Conheça algumas condições</h2>
              <p>Informação para reconhecer sinais, compreender diagnósticos e buscar cuidado.</p>
            </div>

            <TopicCards
              topics={conditionTopics}
              activeIndex={activeConditionTopic}
              onSelect={setActiveConditionTopic}
            />

            <p className="disclaimer">
              Apenas um profissional de saúde pode avaliar sintomas e realizar
              um diagnóstico individualizado.
            </p>
          </section>
        )}

        {/* ENTRE RENDAS E CUIDADOS */}

        {activeScreen === 'entre-rendas' && (
          <section className="section screen-section" id="entre-rendas">
            <button type="button" className="screen-back-button" onClick={() => navigateTo('inicio')}>
              ← Voltar ao início
            </button>

            <div className="section-heading">
              <span className="tag">CONFORTO E AUTOCUIDADO</span>
              <h2>Entre Rendas & Cuidados</h2>
              <p>Um espaço para conversar sobre conforto, intimidade e escolhas pessoais.</p>
            </div>

            <div className="lingerie-intro">
              <span className="lingerie-symbol">✿</span>
              <h3>Conforto também é cuidado.</h3>
              <p>
                Conheça tecidos, modelagens e hábitos que podem contribuir
                para o bem-estar íntimo no dia a dia.
              </p>
            </div>

            <TopicCards
              topics={lingerieTopics}
              activeIndex={activeLingerieTopic}
              onSelect={setActiveLingerieTopic}
            />
          </section>
        )}

        {/* SEGURANÇA E APOIO */}

        {activeScreen === 'seguranca' && (
          <section className="section screen-section" id="seguranca">
            <button type="button" className="screen-back-button" onClick={() => navigateTo('inicio')}>
              ← Voltar ao início
            </button>

            <div className="section-heading">
              <span className="tag">PROTEÇÃO E ACOLHIMENTO</span>
              <h2>Segurança e apoio</h2>
              <p>Informações e contatos importantes para situações em que você precisa de ajuda.</p>
            </div>

            <div className="emergency-grid">
              {emergencyContacts.map(contact => (
                <a
                  className="emergency-card"
                  href={`tel:${contact.number}`}
                  key={contact.number}
                >
                  <span className="emergency-number">{contact.number}</span>
                  <strong>{contact.name}</strong>
                  <p>{contact.description}</p>
                  <span className="emergency-action">Ligar agora ↗</span>
                </a>
              ))}
            </div>

            <div className="support-note">
              <h3>Você não está sozinha.</h3>
              <p>
                Em uma situação de perigo imediato, procure um local seguro
                e acione os serviços de emergência.
              </p>
            </div>

            <div className="trusted-contacts">
              <h3>Meus contatos de confiança</h3>
              <p>Cadastre pessoas que você gostaria de ter por perto quando precisar.</p>

              <form className="data-form" onSubmit={addTrustedContact}>
                <label>
                  Nome
                  <input
                    value={contactName}
                    onChange={event => setContactName(event.target.value)}
                    placeholder="Nome do contato"
                  />
                </label>

                <label>
                  Telefone
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={event => setContactPhone(event.target.value)}
                    placeholder="(00) 00000-0000"
                  />
                </label>

                <button type="submit" className="primary-button">
                  Adicionar contato
                </button>
              </form>

              <div className="saved-items">
                {trustedContacts.length === 0 ? (
                  <p className="empty-state">Nenhum contato cadastrado ainda.</p>
                ) : (
                  trustedContacts.map(contact => (
                    <div className="saved-item" key={contact.id}>
                      <div>
                        <strong>{contact.name}</strong>
                        <p>{contact.phone}</p>
                      </div>
                      <div className="saved-item-actions">
                        <a href={`tel:${contact.phone}`} className="text-action">Ligar</a>
                        <button type="button" className="text-action danger" onClick={() => removeTrustedContact(contact.id)}>
                          Remover
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}
                {/* MINHA SAÚDE — CONSULTAS E EXAMES */}
        {activeScreen === 'acompanhamento-medico' && (
          <section className="content-section">
            <div className="section-heading">
              <span className="eyebrow">MINHA SAÚDE</span>
              <h2>Consultas e exames</h2>
              <p>Organize seus compromissos de saúde em um só lugar.</p>
            </div>

            <div className="content-card">
              <h3>Adicionar compromisso</h3>

              <form onSubmit={addAppointment} className="app-form">
                <label>
                  Nome da consulta ou exame
                  <input
                    type="text"
                    value={appointmentTitle}
                    onChange={(event) => setAppointmentTitle(event.target.value)}
                    placeholder="Ex.: Consulta ginecológica"
                    required
                  />
                </label>

                <label>
                  Data
                  <input
                    type="date"
                    value={appointmentDate}
                    onChange={(event) => setAppointmentDate(event.target.value)}
                    required
                  />
                </label>

                <label>
                  Tipo de compromisso
                  <select
                    value={appointmentType}
                    onChange={(event) => setAppointmentType(event.target.value)}
                  >
                    <option value="Consulta">Consulta</option>
                    <option value="Exame">Exame</option>
                    <option value="Vacinação">Vacinação</option>
                    <option value="Retorno">Retorno</option>
                    <option value="Outro">Outro</option>
                  </select>
                </label>

                <label>
                  Observações
                  <textarea
                    value={appointmentNotes}
                    onChange={(event) => setAppointmentNotes(event.target.value)}
                    placeholder="Anotações importantes..."
                    rows="3"
                  />
                </label>

                <button type="submit" className="primary-button">
                  Salvar compromisso
                </button>
              </form>
            </div>

            <div className="content-card">
              <h3>Meus compromissos</h3>

              {sortedAppointments.length === 0 ? (
                <p className="empty-state">
                  Você ainda não cadastrou consultas ou exames.
                </p>
              ) : (
                <div className="saved-list">
                  {sortedAppointments.map((appointment) => (
                    <div className="saved-item" key={appointment.id}>
                      <div className="saved-item-content">
                        <span className="eyebrow">{appointment.type}</span>
                        <h4>{appointment.title}</h4>
                        <p>
                          {new Date(`${appointment.date}T12:00:00`).toLocaleDateString('pt-BR')}
                        </p>
                        {appointment.notes && <p>{appointment.notes}</p>}
                      </div>

                      <button
                        type="button"
                        className="text-action danger"
                        onClick={() => removeAppointment(appointment.id)}
                      >
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* MEDICAMENTOS */}
        {activeScreen === 'medicamentos' && (
          <section className="content-section">
            <div className="section-heading">
              <span className="eyebrow">CUIDADO CONTÍNUO</span>
              <h2>Meus medicamentos</h2>
              <p>Registre seus medicamentos e acompanhe suas doses.</p>
            </div>

            <div className="content-card">
              <h3>Cadastrar medicamento</h3>

              <form onSubmit={addMedication} className="app-form">
                <label>
                  Nome do medicamento
                  <input
                    type="text"
                    value={medicationName}
                    onChange={(event) => setMedicationName(event.target.value)}
                    placeholder="Nome do medicamento"
                    required
                  />
                </label>

                <label>
                  Dosagem
                  <input
                    type="text"
                    value={medicationDose}
                    onChange={(event) => setMedicationDose(event.target.value)}
                    placeholder="Ex.: 10 mg"
                    required
                  />
                </label>

                <label>
                  Horário ou frequência
                  <input
                    type="text"
                    value={medicationSchedule}
                    onChange={(event) => setMedicationSchedule(event.target.value)}
                    placeholder="Ex.: manhã e noite"
                    required
                  />
                </label>

                <label>
                  Orientações
                  <textarea
                    value={medicationInstructions}
                    onChange={(event) => setMedicationInstructions(event.target.value)}
                    placeholder="Anotações sobre o medicamento..."
                    rows="3"
                  />
                </label>

                <button type="submit" className="primary-button">
                  Adicionar medicamento
                </button>
              </form>
            </div>

            <div className="content-card">
              <h3>Minha lista de medicamentos</h3>

              {medications.length === 0 ? (
                <p className="empty-state">
                  Nenhum medicamento cadastrado até o momento.
                </p>
              ) : (
                <div className="saved-list">
                  {medications.map((medication) => {
                    const doseKey = `${todayKey}-${medication.id}`;
                    const doseTaken = Boolean(doseRecords[doseKey]);

                    return (
                      <div className="saved-item" key={medication.id}>
                        <div className="saved-item-content">
                          <h4>{medication.name}</h4>
                          <p><strong>Dosagem:</strong> {medication.dose}</p>
                          <p><strong>Horário:</strong> {medication.schedule}</p>

                          {medication.instructions && (
                            <p>{medication.instructions}</p>
                          )}

                          <button
                            type="button"
                            className={doseTaken ? "secondary-button" : "primary-button"}
                            onClick={() => toggleDose(medication.id)}
                          >
                            {doseTaken ? "Dose registrada hoje" : "Registrar dose de hoje"}
                          </button>
                        </div>

                        <button
                          type="button"
                          className="text-action danger"
                          onClick={() => removeMedication(medication.id)}
                        >
                          Remover
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <p className="helper-text">
                Este registro é apenas um recurso de organização e não substitui
                a orientação de um profissional de saúde.
              </p>
            </div>
          </section>
        )}

        {/* AUTOCUIDADO */}
        {activeScreen === 'autocuidado' && (
          <section className="content-section">
            <div className="section-heading">
              <span className="eyebrow">UM MOMENTO PARA VOCÊ</span>
              <h2>Autocuidado também é saúde</h2>
              <p>
                Pequenos gestos cotidianos podem ajudar a construir uma relação
                mais acolhedora com seu corpo.
              </p>
            </div>

            <div className="topic-grid">
              <article className="topic-card">
                <span className="topic-icon">🌷</span>
                <h3>Conheça seu corpo</h3>
                <p>
                  Observe mudanças no seu ciclo, perceba seus sinais e respeite
                  os limites do seu corpo.
                </p>
              </article>

              <article className="topic-card">
                <span className="topic-icon">💧</span>
                <h3>Hidratação</h3>
                <p>
                  Mantenha uma rotina de hidratação ao longo do dia, respeitando
                  suas necessidades.
                </p>
              </article>

              <article className="topic-card">
                <span className="topic-icon">🌙</span>
                <h3>Descanso</h3>
                <p>
                  Procure manter uma rotina de sono e permita-se descansar
                  quando necessário.
                </p>
              </article>

              <article className="topic-card">
                <span className="topic-icon">🧘‍♀️</span>
                <h3>Movimento</h3>
                <p>
                  Encontre formas de movimento adequadas ao seu corpo e às suas
                  possibilidades.
                </p>
              </article>

              <article className="topic-card">
                <span className="topic-icon">🥗</span>
                <h3>Alimentação</h3>
                <p>
                  Uma alimentação variada e equilibrada contribui para o
                  cuidado integral com a saúde.
                </p>
              </article>

              <article className="topic-card">
                <span className="topic-icon">💗</span>
                <h3>Saúde emocional</h3>
                <p>
                  Reconheça seus sentimentos e procure apoio quando precisar.
                  Cuidar da mente também importa.
                </p>
              </article>
            </div>

            <div className="content-card">
              <h3>Um lembrete importante</h3>
              <p>
                Você não precisa dar conta de tudo todos os dias. Autocuidado
                não é cobrança: é atenção, respeito e acolhimento consigo mesma.
              </p>
            </div>
          </section>
        )}

      </main>

      <footer className="app-footer">
        <div className="footer-brand">
          <span className="brand-name">UniSync Mulher</span>
          <p>Informação, autonomia e cuidado em cada fase da sua vida.</p>
        </div>

        <p className="footer-note">
          Conteúdo informativo. Em caso de dúvidas ou sintomas, procure
          orientação de um profissional de saúde.
        </p>

        <p className="footer-copy">
          © {new Date().getFullYear()} UniSync Mulher
        </p>
      </footer>
    </div>
  );
}

export default App;