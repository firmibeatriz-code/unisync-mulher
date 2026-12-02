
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

  const [activeTopic, setActiveTopic] = useState(0)
  const [activeIntimateTopic, setActiveIntimateTopic] = useState(0)
  const [activeConditionTopic, setActiveConditionTopic] = useState(0)
  const [activeLingerieTopic, setActiveLingerieTopic] = useState(0)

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

  /*
    A próxima previsão parte diretamente da última menstruação
    registrada pelo usuário.

    Não usamos o mês atual para escolher a próxima ocorrência.
    Assim, 09/09 + 28 dias = 07/10, independentemente de
    estarmos em outubro, novembro ou dezembro.
  */

  const nextPeriod = validDate
    ? addDays(start, cycleLength)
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
          <button
            type="button"
            key={topic.title}
            className={`health-card ${activeIndex === index ? 'active' : ''}`}
            onClick={() => onSelect(index)}
          >
            <span className="health-number">
              {String(index + 1).padStart(2, '0')}
            </span>
            {topic.category && <small>{topic.category}</small>}
            <h3>{topic.title}</h3>
            <span>Saiba mais ↗</span>
          </button>
        ))}
      </div>
    )
  }

  function TopicDetail({ topic, label }) {
    return (
      <div className="health-detail">
        <span className="tag">{label || topic.category}</span>
        <h3>{topic.title}</h3>
        <p>{topic.text}</p>
        <h4>O que você precisa saber</h4>
        <ul>
          {topic.tips.map(tip => <li key={tip}>{tip}</li>)}
        </ul>
      </div>
    )
  }

  // ==========================================
  // INTERFACE
  // ==========================================

  return (
    <div className="app">

      {/* CABEÇALHO */}

      <header className="header">
        <a href="#inicio" className="logo">
          <span className="logo-symbol">✿</span>
          <span>UniSync <strong>Mulher</strong></span>
        </a>

        <nav>
          <a href="#inicio">Início</a>
          <a href="#ciclo">Meu ciclo</a>
          <a href="#calendario">Calendário</a>
          <a href="#diario">Diário</a>
          <a href="#saude">Saúde</a>
          <a href="#condicoes">SOP e endometriose</a>
          <a href="#entre-rendas">Entre Rendas</a>
          <a href="#seguranca">Segurança</a>
          <a href="#medicamentos">Medicamentos</a>
        </nav>
      </header>

      <main>

        {/* INÍCIO */}

        <section className="welcome" id="inicio">
          <div className="welcome-content">
            <span className="tag">SEU ESPAÇO DE CUIDADO</span>
            <h1>Seu espaço,<br /><span>sua essência.</span></h1>
            <p>
              Um espaço de conhecimento, acolhimento e autonomia
              para acompanhar seu corpo e cuidar de você.
            </p>
            <a href="#ciclo" className="primary-button">Conheça seu ciclo</a>
          </div>

          <div className="hero-illustration">
            <div className="hero-flower">✿</div>
            <div className="hero-circle">
              <span>Floresça<br />no seu tempo.</span>
            </div>
            <span className="hero-decoration">✧</span>
          </div>
        </section>

        {/* CICLO MENSTRUAL */}

        <section className="section" id="ciclo">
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
                <select
                  value={cycleLength}
                  onChange={event => setCycleLength(Number(event.target.value))}
                >
                  {Array.from({ length: 21 }, (_, i) => i + 21).map(number => (
                    <option key={number} value={number}>{number} dias</option>
                  ))}
                </select>
              </label>

              <label>
                Duração da menstruação
                <select
                  value={periodLength}
                  onChange={event => setPeriodLength(Number(event.target.value))}
                >
                  {Array.from({ length: 9 }, (_, i) => i + 2).map(number => (
                    <option key={number} value={number}>{number} dias</option>
                  ))}
                </select>
              </label>
            </div>

            {!lastPeriod && (
              <p className="notice">
                Registre a data da sua última menstruação para começar.
              </p>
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

        {/* CALENDÁRIO */}

        <section className="section" id="calendario">
          <div className="section-heading">
            <span className="tag">ACOMPANHAMENTO</span>
            <h2>Calendário do ciclo</h2>
            <p>Visualize as fases estimadas ao longo do mês.</p>
          </div>

          <div className="calendar-box">
            <div className="calendar-header">
              <button onClick={() => changeMonth(-1)} aria-label="Mês anterior">‹</button>
              <h3>
                {calendarMonth.toLocaleDateString('pt-BR', {
                  month: 'long',
                  year: 'numeric'
                })}
              </h3>
              <button onClick={() => changeMonth(1)} aria-label="Próximo mês">›</button>
            </div>

            <button className="calendar-today" onClick={goToToday}>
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

        {/* DIÁRIO */}

        <section className="section" id="diario">
          <div className="section-heading">
            <span className="tag">ESCUTA E ACOLHIMENTO</span>
            <h2>Meu diário</h2>
            <p>Registre como você está se sentindo.</p>
          </div>

          <div className="diary-box">
            <div className="diary-summary">
              <span>REGISTROS SALVOS</span>
              <strong>{savedLogCount}</strong>
            </div>

            <label>
              Data do registro
              <input
                type="date"
                value={selectedDate}
                max={todayKey}
                onChange={event => {
                  if (event.target.value) setSelectedDate(event.target.value)
                }}
              />
            </label>

            <h3>Como está seu humor?</h3>
            <div className="mood-options">
              {moodOptions.map(option => (
                <button
                  key={option}
                  type="button"
                  className={mood === option ? 'active' : ''}
                  onClick={() => setMood(mood === option ? '' : option)}
                >
                  {option}
                </button>
              ))}
            </div>

            <h3>O que você está sentindo?</h3>
            <div className="symptom-options">
              {symptomOptions.map(symptom => (
                <button
                  key={symptom}
                  type="button"
                  className={symptoms.includes(symptom) ? 'active' : ''}
                  onClick={() => toggleSymptom(symptom)}
                >
                  {symptom}
                </button>
              ))}
            </div>

            <label>
              Observações
              <textarea
                rows="4"
                value={notes}
                onChange={event => setNotes(event.target.value)}
                placeholder="Escreva aqui como foi seu dia..."
              />
            </label>

            <div className="diary-actions">
              <button className="primary-button" onClick={saveLog}>Salvar registro</button>
              <button className="secondary-button" onClick={deleteLog}>Excluir registro</button>
            </div>
          </div>
        </section>

        {/* SAÚDE E CONHECIMENTO */}

        <section className="section" id="saude">
          <div className="section-heading">
            <span className="tag">CONHECIMENTO E AUTONOMIA</span>
            <h2>Conheça seu corpo.</h2>
            <p>Informação também é uma forma de cuidado.</p>
          </div>

          <TopicCards
            topics={healthTopics}
            activeIndex={activeTopic}
            onSelect={setActiveTopic}
          />

          <TopicDetail
            topic={healthTopics[activeTopic]}
            label={healthTopics[activeTopic].category}
          />
        </section>

        {/* CUIDADOS ÍNTIMOS */}

        <section className="section" id="cuidados-intimos">
          <div className="section-heading">
            <span className="tag">SAÚDE ÍNTIMA</span>
            <h2>Conhecimento é cuidado.</h2>
            <p>
              Informação confiável para compreender seu corpo,
              reconhecer mudanças e buscar orientação.
            </p>
          </div>

          <TopicCards
            topics={intimateTopics}
            activeIndex={activeIntimateTopic}
            onSelect={setActiveIntimateTopic}
          />

          <TopicDetail
            topic={intimateTopics[activeIntimateTopic]}
            label="INFORMAÇÃO E PREVENÇÃO"
          />

          <p className="disclaimer">
            Este conteúdo é educativo e não substitui avaliação profissional.
            Em caso de sintomas, procure um serviço de saúde.
          </p>
        </section>

        {/* SOP E ENDOMETRIOSE */}

        <section className="section" id="condicoes">
          <div className="section-heading">
            <span className="tag">SAÚDE GINECOLÓGICA</span>
            <h2>Seu corpo merece ser ouvido.</h2>
            <p>
              Conheça duas condições que podem afetar a saúde menstrual,
              hormonal e a qualidade de vida.
            </p>
          </div>

          <TopicCards
            topics={conditionTopics}
            activeIndex={activeConditionTopic}
            onSelect={setActiveConditionTopic}
          />

          <TopicDetail
            topic={conditionTopics[activeConditionTopic]}
            label={conditionTopics[activeConditionTopic].category}
          />

          <p className="disclaimer">
            Informações educativas: sintomas semelhantes podem ter causas
            diferentes. Somente um profissional de saúde pode investigar,
            diagnosticar e orientar o tratamento adequado.
          </p>
        </section>

        {/* ENTRE RENDAS & CUIDADOS */}

        <section className="section" id="entre-rendas">
          <div className="section-heading">
            <span className="tag">INTIMIDADE, CONFORTO E AUTOCUIDADO</span>
            <h2>Entre Rendas & Cuidados.</h2>
            <p>
              Ser feminina, se sentir bonita e cuidar da saúde podem caminhar
              juntos. O segredo é conhecer seu corpo e escolher o que faz bem
              para você.
            </p>
          </div>

          <div className="lingerie-intro">
            <span className="lingerie-flower">✿</span>
            <div>
              <h3>Bonita, confortável e bem cuidada.</h3>
              <p>
                Sua lingerie faz parte da sua rotina. Mais importante do que
                seguir regras é escolher peças limpas, confortáveis e adequadas
                ao seu corpo.
              </p>
            </div>
          </div>

          <TopicCards
            topics={lingerieTopics}
            activeIndex={activeLingerieTopic}
            onSelect={setActiveLingerieTopic}
          />

          <TopicDetail
            topic={lingerieTopics[activeLingerieTopic]}
            label={lingerieTopics[activeLingerieTopic].category}
          />

          <p className="disclaimer">
            Não existe um único tecido ou modelo ideal para todas as pessoas.
            Se houver coceira, ardor, feridas ou irritação persistente,
            procure orientação profissional.
          </p>
        </section>

        {/* SEGURANÇA */}

        <section className="section" id="seguranca">
          <div className="section-heading">
            <span className="tag">PROTEÇÃO E ACOLHIMENTO</span>
            <h2>Sua segurança importa.</h2>
            <p>
              Conheça canais de apoio, organize seus contatos de confiança
              e saiba onde procurar ajuda.
            </p>
          </div>

          <div className="safety-notice">
            <h3>Você não está sozinha.</h3>
            <p>
              Se estiver em perigo imediato, procure um local seguro e
              acione os serviços de emergência. Se possível, peça apoio
              a alguém de confiança.
            </p>
          </div>

          <div className="emergency-grid">
            {emergencyContacts.map(contact => (
              <article className="emergency-card" key={contact.number}>
                <span className="emergency-number">{contact.number}</span>
                <h3>{contact.name}</h3>
                <p>{contact.description}</p>
                <a className="secondary-button" href={`tel:${contact.number}`}>
                  Ligar {contact.number}
                </a>
              </article>
            ))}
          </div>

          <div className="diary-box safety-contacts">
            <h3>Minha rede de confiança</h3>
            <p>
              Cadastre pessoas que você gostaria de encontrar facilmente
              quando precisar de apoio. Os dados ficam salvos neste navegador.
            </p>

            <form className="tracker-form contact-form" onSubmit={addTrustedContact}>
              <label>
                Nome
                <input
                  value={contactName}
                  onChange={event => setContactName(event.target.value)}
                  placeholder="Nome da pessoa"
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

              <button className="primary-button" type="submit">Adicionar contato</button>
            </form>

            <div className="saved-items">
              {trustedContacts.length === 0 && (
                <p className="empty-state">Você ainda não cadastrou contatos.</p>
              )}

              {trustedContacts.map(contact => (
                <article className="saved-item" key={contact.id}>
                  <div>
                    <strong>{contact.name}</strong>
                    <p>{contact.phone}</p>
                  </div>

                  <div className="item-actions">
                    <a className="text-link" href={`tel:${contact.phone}`}>Ligar</a>
                    <button
                      className="remove-button"
                      onClick={() => removeTrustedContact(contact.id)}
                    >
                      Remover
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="health-detail">
            <h3>Reconheça sinais de violência</h3>
            <p>
              Violência pode ser física, psicológica, sexual, moral ou
              patrimonial. Ameaças, humilhações, perseguição, controle
              financeiro e coerção também são formas de violência.
            </p>
            <p>
              Você pode buscar orientação mesmo que ainda não saiba como
              nomear o que está acontecendo. O Ligue 180 oferece acolhimento
              e informações sobre os serviços disponíveis.
            </p>
          </div>

          <div className="diary-box">
            <h3>Privacidade dos seus dados</h3>
            <p>
              Este protótipo salva suas informações no armazenamento local
              do navegador utilizado. Os registros não são sincronizados
              com outros dispositivos pela aplicação.
            </p>
            <p>
              Evite cadastrar informações pessoais sensíveis em computadores
              compartilhados. Você pode apagar os registros armazenados
              neste navegador quando desejar.
            </p>
            <button
              type="button"
              className="secondary-button"
              onClick={clearAllData}
            >
              Apagar todos os meus dados
            </button>
          </div>
        </section>

        {/* ACOMPANHAMENTO MÉDICO */}

        <section className="section" id="acompanhamento-medico">
          <div className="section-heading">
            <span className="tag">ACOMPANHAMENTO DE SAÚDE</span>
            <h2>Minha saúde em dia.</h2>
            <p>
              Organize consultas, exames e informações importantes
              para conversar com seus profissionais de saúde.
            </p>
          </div>

          <div className="diary-box">
            <h3>Adicionar consulta ou exame</h3>

            <form className="medical-form" onSubmit={addAppointment}>
              <label>
                Nome do compromisso
                <input
                  value={appointmentTitle}
                  onChange={event => setAppointmentTitle(event.target.value)}
                  placeholder="Ex.: Consulta ginecológica"
                  required
                />
              </label>

              <div className="tracker-form">
                <label>
                  Data
                  <input
                    type="date"
                    value={appointmentDate}
                    onChange={event => setAppointmentDate(event.target.value)}
                    required
                  />
                </label>

                <label>
                  Tipo
                  <select
                    value={appointmentType}
                    onChange={event => setAppointmentType(event.target.value)}
                  >
                    <option>Consulta</option>
                    <option>Exame</option>
                    <option>Retorno</option>
                    <option>Vacinação</option>
                    <option>Outro</option>
                  </select>
                </label>
              </div>

              <label>
                Observações
                <textarea
                  rows="3"
                  value={appointmentNotes}
                  onChange={event => setAppointmentNotes(event.target.value)}
                  placeholder="Local, profissional, preparo ou perguntas que deseja fazer..."
                />
              </label>

              <button className="primary-button" type="submit">Salvar compromisso</button>
            </form>

            <div className="saved-items">
              <h3>Minha agenda de saúde</h3>

              {sortedAppointments.length === 0 && (
                <p className="empty-state">Nenhuma consulta ou exame cadastrado.</p>
              )}

              {sortedAppointments.map(item => (
                <article className="saved-item" key={item.id}>
                  <div>
                    <span className="item-category">{item.type}</span>
                    <strong>{item.title}</strong>
                    <p>{formatDate(parseDate(item.date))}</p>
                    {item.notes && <p>{item.notes}</p>}
                  </div>

                  <button
                    className="remove-button"
                    onClick={() => removeAppointment(item.id)}
                  >
                    Excluir
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* MEDICAMENTOS */}

        <section className="section" id="medicamentos">
          <div className="section-heading">
            <span className="tag">ORGANIZAÇÃO E AUTOCUIDADO</span>
            <h2>Meus medicamentos.</h2>
            <p>
              Tenha em um só lugar as informações das medicações
              prescritas e acompanhe seus registros diários.
            </p>
          </div>

          <div className="diary-box">
            <div className="medication-warning">
              <strong>Importante</strong>
              <p>
                Cadastre somente medicamentos orientados por um profissional
                de saúde. Este espaço ajuda a organizar informações e não
                recomenda iniciar, interromper ou alterar doses.
              </p>
            </div>

            <h3>Cadastrar medicamento</h3>

            <form className="medical-form" onSubmit={addMedication}>
              <label>
                Nome do medicamento
                <input
                  value={medicationName}
                  onChange={event => setMedicationName(event.target.value)}
                  placeholder="Nome conforme a prescrição"
                  required
                />
              </label>

              <div className="tracker-form">
                <label>
                  Dose prescrita
                  <input
                    value={medicationDose}
                    onChange={event => setMedicationDose(event.target.value)}
                    placeholder="Ex.: conforme receita"
                  />
                </label>

                <label>
                  Horários orientados
                  <input
                    value={medicationSchedule}
                    onChange={event => setMedicationSchedule(event.target.value)}
                    placeholder="Ex.: manhã e noite"
                  />
                </label>
              </div>

              <label>
                Orientações e observações
                <textarea
                  rows="3"
                  value={medicationInstructions}
                  onChange={event => setMedicationInstructions(event.target.value)}
                  placeholder="Anotações da prescrição ou orientações recebidas..."
                />
              </label>

              <button className="primary-button" type="submit">Adicionar medicamento</button>
            </form>

            <div className="saved-items">
              <h3>Minha lista de medicamentos</h3>

              {medications.length === 0 && (
                <p className="empty-state">Você ainda não cadastrou medicamentos.</p>
              )}

              {medications.map(medication => {
                const key = `${todayKey}-${medication.id}`
                const taken = Boolean(doseRecords[key])

                return (
                  <article className="medication-item" key={medication.id}>
                    <div className="medication-info">
                      <span className="item-category">MEDICAÇÃO</span>
                      <strong>{medication.name}</strong>
                      {medication.dose && <p>Dose: {medication.dose}</p>}
                      {medication.schedule && <p>Horários: {medication.schedule}</p>}
                      {medication.instructions && <p>{medication.instructions}</p>}
                    </div>

                    <div className="medication-actions">
                      <label className="dose-check">
                        <input
                          type="checkbox"
                          checked={taken}
                          onChange={() => toggleDose(medication.id)}
                        />
                        <span>{taken ? 'Registrado hoje' : 'Registrar dose de hoje'}</span>
                      </label>

                      <button
                        className="remove-button"
                        onClick={() => removeMedication(medication.id)}
                      >
                        Remover
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>

            <p className="disclaimer">
              O registro de dose é apenas um controle pessoal. Ele não confirma
              a ingestão do medicamento nem substitui alarmes ou orientações
              profissionais. Em caso de dúvida sobre uma dose, consulte seu
              médico ou farmacêutico.
            </p>
          </div>
        </section>

        {/* AUTOCUIDADO */}

        <section className="section" id="autocuidado">
          <div className="section-heading">
            <span className="tag">UM MOMENTO PARA VOCÊ</span>
            <h2>Cuidar de si também é prioridade.</h2>
            <p>Pequenas atitudes podem fazer parte da sua rotina.</p>
          </div>

          <div className="health-grid">
            <article className="health-card">
              <span className="health-number">01</span>
              <h3>Descanse</h3>
              <p>Respeite seu sono e seus momentos de pausa.</p>
            </article>

            <article className="health-card">
              <span className="health-number">02</span>
              <h3>Observe-se</h3>
              <p>Perceba como seu corpo e suas emoções mudam.</p>
            </article>

            <article className="health-card">
              <span className="health-number">03</span>
              <h3>Conecte-se</h3>
              <p>Valorize vínculos que ofereçam acolhimento e respeito.</p>
            </article>

            <article className="health-card">
              <span className="health-number">04</span>
              <h3>Peça ajuda</h3>
              <p>Buscar apoio também é uma atitude de força.</p>
            </article>
          </div>
        </section>

      </main>

      {/* RODAPÉ */}

      <footer className="footer">
        <span className="logo-symbol">✿</span>
        <p>UniSync Mulher — Conhecimento, cuidado e autonomia.</p>
        <small>Um espaço para florescer no seu próprio tempo.</small>
      </footer>

    </div>
  )
}

export default App









