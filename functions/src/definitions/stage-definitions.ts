// ============================================================
// Pipeline Stage Definitions
// ============================================================
// Complete 6-stage onboarding pipeline for medical marketing
// agency clients (doctors, clinics, healthcare professionals).
// ============================================================

import { PipelineStageDefinition } from '../types/onboarding'

export const PIPELINE_STAGE_DEFINITIONS: PipelineStageDefinition[] = [
  // ----------------------------------------------------------
  // Stage 1 - ALINHAMENTO INICIAL
  // ----------------------------------------------------------
  {
    slug: 'alinhamento_inicial',
    label: 'Alinhamento Inicial',
    description:
      'Coleta de informacoes fundamentais do cliente para iniciar o projeto.',
    icon_name: 'Handshake',
    color: 'bg-blue-500',
    sort_order: 1,
    tasks: [
      {
        id: 'ai_01_goals',
        label: 'Definir objetivos do cliente',
        description: null,
        is_required: true,
        sort_order: 1,
        ai_assistable: true,
        data_field: 'goals',
        questions: [
          {
            key: 'goals',
            label: 'Quais sao os principais objetivos de marketing do cliente?',
            type: 'list',
            placeholder: 'Ex: Aumentar seguidores, Gerar leads...',
            is_required: true,
          },
          {
            key: 'goals_urgent',
            label: 'Qual o objetivo mais urgente para os proximos 3 meses?',
            type: 'text',
            placeholder: 'Ex: Dobrar o numero de consultas agendadas',
            is_required: true,
          },
          {
            key: 'goals_metrics',
            label: 'Existem metas numericas definidas?',
            type: 'textarea',
            placeholder: 'Ex: 500 novos seguidores/mes, 20 leads/semana...',
            is_required: false,
          },
        ],
      },
      {
        id: 'ai_02_budget',
        label: 'Registrar orcamento mensal',
        description: null,
        is_required: true,
        sort_order: 2,
        ai_assistable: false,
        data_field: 'monthly_budget',
        questions: [
          {
            key: 'monthly_budget',
            label: 'Qual o orcamento mensal disponivel para marketing? (R$)',
            type: 'number',
            placeholder: 'Ex: 5000',
            is_required: true,
          },
          {
            key: 'budget_flexibility',
            label: 'O orcamento e fixo ou pode variar?',
            type: 'text',
            placeholder: 'Ex: Fixo, Variavel conforme resultados...',
            is_required: false,
          },
        ],
      },
      {
        id: 'ai_03_media_budget',
        label: 'Definir orcamento de midia',
        description: null,
        is_required: true,
        sort_order: 3,
        ai_assistable: false,
        data_field: 'media_budget',
        questions: [
          {
            key: 'media_budget',
            label: 'Qual o valor mensal destinado a midia paga? (R$)',
            type: 'number',
            placeholder: 'Ex: 2000',
            is_required: true,
          },
          {
            key: 'media_platforms',
            label: 'Quais plataformas de midia paga deseja utilizar?',
            type: 'list',
            placeholder: 'Ex: Instagram Ads, Google Ads...',
            is_required: false,
          },
          {
            key: 'media_experience',
            label: 'Ja investiu em midia paga antes? Como foi a experiencia?',
            type: 'textarea',
            placeholder: 'Descreva experiencias anteriores com anuncios...',
            is_required: false,
          },
        ],
      },
      {
        id: 'ai_04_target_audience',
        label: 'Mapear publico-alvo',
        description: null,
        is_required: true,
        sort_order: 4,
        ai_assistable: true,
        data_field: 'target_audience',
        questions: [
          {
            key: 'target_audience',
            label: 'Qual o perfil do paciente ideal?',
            type: 'textarea',
            placeholder: 'Ex: Mulheres 30-50 anos, classe A/B, interessadas em harmonizacao facial...',
            is_required: true,
          },
          {
            key: 'target_procedures',
            label: 'Quais procedimentos esses pacientes mais procuram?',
            type: 'list',
            placeholder: 'Ex: Botox, Preenchimento, Limpeza de pele...',
            is_required: false,
          },
          {
            key: 'target_origin',
            label: 'De onde vem a maioria dos pacientes hoje?',
            type: 'text',
            placeholder: 'Ex: Instagram, indicacao, Google...',
            is_required: false,
          },
        ],
      },
      {
        id: 'ai_05_services',
        label: 'Listar servicos principais',
        description: null,
        is_required: true,
        sort_order: 5,
        ai_assistable: false,
        data_field: 'main_services',
        questions: [
          {
            key: 'main_services',
            label: 'Quais servicos/procedimentos o cliente oferece?',
            type: 'list',
            placeholder: 'Ex: Harmonizacao facial, Botox, Peeling...',
            is_required: true,
          },
          {
            key: 'services_highlight',
            label: 'Quais servicos deseja dar mais destaque?',
            type: 'list',
            placeholder: 'Ex: Harmonizacao facial, Preenchimento labial...',
            is_required: false,
          },
          {
            key: 'services_new',
            label: 'Ha servicos novos que pretende lancar?',
            type: 'text',
            placeholder: 'Ex: Sculptra, Bioestimuladores...',
            is_required: false,
          },
        ],
      },
      {
        id: 'ai_06_competitors',
        label: 'Identificar concorrentes',
        description: null,
        is_required: true,
        sort_order: 6,
        ai_assistable: true,
        data_field: 'competitors',
        questions: [
          {
            key: 'competitors',
            label: 'Quais sao os principais concorrentes diretos?',
            type: 'list',
            placeholder: 'Ex: @dr.fulano, Clinica XYZ...',
            is_required: true,
          },
          {
            key: 'competitors_strengths',
            label: 'O que os concorrentes fazem bem?',
            type: 'textarea',
            placeholder: 'Ex: Conteudo educativo forte, boa presenca no Google...',
            is_required: false,
          },
          {
            key: 'competitors_differentiator',
            label: 'Qual o principal diferencial do cliente em relacao a eles?',
            type: 'text',
            placeholder: 'Ex: Atendimento humanizado, tecnica exclusiva...',
            is_required: false,
          },
        ],
      },
      {
        id: 'ai_07_channels',
        label: 'Mapear canais atuais',
        description: null,
        is_required: false,
        sort_order: 7,
        ai_assistable: false,
        data_field: 'current_channels',
        questions: [
          {
            key: 'current_channels',
            label: 'Quais canais de marketing o cliente usa atualmente?',
            type: 'list',
            placeholder: 'Ex: Instagram, Facebook, Google Meu Negocio...',
            is_required: true,
          },
          {
            key: 'channels_best',
            label: 'Qual canal traz melhores resultados hoje?',
            type: 'text',
            placeholder: 'Ex: Instagram - maior fonte de agendamentos',
            is_required: false,
          },
          {
            key: 'channels_desired',
            label: 'Ha canais novos que deseja explorar?',
            type: 'list',
            placeholder: 'Ex: TikTok, YouTube, LinkedIn...',
            is_required: false,
          },
        ],
      },
      {
        id: 'ai_08_pain_points',
        label: 'Registrar dores e desafios',
        description: null,
        is_required: true,
        sort_order: 8,
        ai_assistable: true,
        data_field: 'pain_points',
        questions: [
          {
            key: 'pain_points',
            label: 'Quais as maiores dores do cliente com marketing?',
            type: 'list',
            placeholder: 'Ex: Nao consegue gerar leads, conteudo sem engajamento...',
            is_required: true,
          },
          {
            key: 'pain_points_past',
            label: 'Ja teve experiencias negativas com agencias/freelancers?',
            type: 'textarea',
            placeholder: 'Descreva experiencias anteriores...',
            is_required: false,
          },
          {
            key: 'pain_points_frustrations',
            label: 'Qual a maior frustracao atual com o marketing?',
            type: 'text',
            placeholder: 'Ex: Investir sem ver retorno claro...',
            is_required: false,
          },
        ],
      },
      {
        id: 'ai_09_expectations',
        label: 'Alinhar expectativas',
        description: null,
        is_required: true,
        sort_order: 9,
        ai_assistable: false,
        data_field: 'expectations',
        questions: [
          {
            key: 'expectations',
            label: 'O que o cliente espera deste trabalho?',
            type: 'list',
            placeholder: 'Ex: Mais pacientes, presenca digital forte...',
            is_required: true,
          },
          {
            key: 'expectations_timeline',
            label: 'Em quanto tempo espera ver resultados?',
            type: 'text',
            placeholder: 'Ex: 3 meses, 6 meses...',
            is_required: false,
          },
          {
            key: 'expectations_success',
            label: 'Como define sucesso neste projeto?',
            type: 'textarea',
            placeholder: 'Ex: Dobrar faturamento em 6 meses, lotar agenda...',
            is_required: false,
          },
        ],
      },
    ],
  },

  // ----------------------------------------------------------
  // Stage 2 - POSICIONAMENTO
  // ----------------------------------------------------------
  {
    slug: 'posicionamento',
    label: 'Posicionamento',
    description:
      'Definicao de marca, proposta de valor e estrategia de diferenciacao.',
    icon_name: 'Target',
    color: 'bg-purple-500',
    sort_order: 2,
    tasks: [
      {
        id: 'pos_01_positioning',
        label: 'Definir posicionamento de marca',
        description: null,
        is_required: true,
        sort_order: 1,
        ai_assistable: true,
        data_field: 'brand_positioning',
      },
      {
        id: 'pos_02_uvp',
        label: 'Criar proposta unica de valor',
        description: null,
        is_required: true,
        sort_order: 2,
        ai_assistable: true,
        data_field: 'unique_value_proposition',
      },
      {
        id: 'pos_03_personas',
        label: 'Definir personas do publico',
        description: null,
        is_required: true,
        sort_order: 3,
        ai_assistable: true,
        data_field: 'target_personas',
      },
      {
        id: 'pos_04_pillars',
        label: 'Definir pilares de conteudo',
        description: null,
        is_required: true,
        sort_order: 4,
        ai_assistable: true,
        data_field: 'content_pillars',
      },
      {
        id: 'pos_05_tone',
        label: 'Definir tom de voz',
        description: null,
        is_required: true,
        sort_order: 5,
        ai_assistable: true,
        data_field: 'tone_of_voice',
      },
      {
        id: 'pos_07_differentiation',
        label: 'Estrategia de diferenciacao',
        description: null,
        is_required: true,
        sort_order: 7,
        ai_assistable: true,
        data_field: 'differentiation_strategy',
      },
    ],
  },

  // ----------------------------------------------------------
  // Stage 3 - PLANEJAMENTO TRIMESTRAL
  // ----------------------------------------------------------
  {
    slug: 'planejamento_trimestral',
    label: 'Planejamento Trimestral',
    description:
      'Criacao e validacao do plano de acao trimestral com cronograma e entregaveis.',
    icon_name: 'CalendarDays',
    color: 'bg-amber-500',
    sort_order: 3,
    tasks: [
      {
        id: 'plan_01_create',
        label: 'Criar plano de acao',
        description: 'Crie o plano trimestral no sistema de planos',
        is_required: true,
        sort_order: 1,
        ai_assistable: false,
        data_field: 'plan_id',
      },
      {
        id: 'plan_02_review',
        label: 'Revisar cronograma mensal',
        description: null,
        is_required: true,
        sort_order: 2,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'plan_03_deliverables',
        label: 'Validar entregaveis',
        description: null,
        is_required: true,
        sort_order: 3,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'plan_04_approval',
        label: 'Aprovacao interna',
        description: null,
        is_required: true,
        sort_order: 4,
        ai_assistable: false,
        data_field: null,
      },
    ],
  },

  // ----------------------------------------------------------
  // Stage 4 - KPIs
  // ----------------------------------------------------------
  {
    slug: 'kpis',
    label: 'KPIs e Metas',
    description:
      'Definicao de indicadores de desempenho, metas e frequencia de reporte.',
    icon_name: 'BarChart3',
    color: 'bg-green-500',
    sort_order: 4,
    tasks: [
      {
        id: 'kpi_01_define',
        label: 'Definir indicadores',
        description: null,
        is_required: true,
        sort_order: 1,
        ai_assistable: true,
        data_field: 'kpis',
      },
      {
        id: 'kpi_02_targets',
        label: 'Definir metas',
        description: null,
        is_required: true,
        sort_order: 2,
        ai_assistable: true,
        data_field: null,
      },
      {
        id: 'kpi_03_method',
        label: 'Definir metodo de medicao',
        description: null,
        is_required: true,
        sort_order: 3,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'kpi_04_frequency',
        label: 'Definir frequencia de reporte',
        description: null,
        is_required: true,
        sort_order: 4,
        ai_assistable: false,
        data_field: 'reporting_frequency',
      },
    ],
  },

  // ----------------------------------------------------------
  // Stage 5 - PROTOCOLO GERAL
  // ----------------------------------------------------------
  {
    slug: 'protocolo_geral',
    label: 'Protocolo Geral',
    description:
      'Configuracao de acessos, plataformas e ferramentas necessarias para a operacao.',
    icon_name: 'ClipboardCheck',
    color: 'bg-orange-500',
    sort_order: 5,
    tasks: [
      {
        id: 'proto_01_accesses',
        label: 'Coletar todos os acessos',
        description: 'Colete credenciais de todas as plataformas',
        is_required: true,
        sort_order: 1,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'proto_02_visual_identity',
        label: 'Receber identidade visual',
        description: 'Logo, cores, fontes e guidelines da marca',
        is_required: true,
        sort_order: 2,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'proto_03_instagram_setup',
        label: 'Configurar Instagram',
        description: null,
        is_required: true,
        sort_order: 3,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'proto_04_meta_setup',
        label: 'Configurar Meta Business',
        description: null,
        is_required: true,
        sort_order: 4,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'proto_05_google_setup',
        label: 'Configurar Google Ads + Analytics',
        description: null,
        is_required: false,
        sort_order: 5,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'proto_06_website_review',
        label: 'Revisar site/landing page',
        description: null,
        is_required: false,
        sort_order: 6,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'proto_07_crm_setup',
        label: 'Configurar CRM',
        description: null,
        is_required: false,
        sort_order: 7,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'proto_08_email_setup',
        label: 'Configurar email marketing',
        description: null,
        is_required: false,
        sort_order: 8,
        ai_assistable: false,
        data_field: null,
      },
    ],
  },

  // ----------------------------------------------------------
  // Stage 6 - ONBOARD FINALIZADO
  // ----------------------------------------------------------
  {
    slug: 'onboard_finalizado',
    label: 'Onboard Finalizado',
    description:
      'Verificacao final, kickoff com o cliente e handoff para a equipe de execucao.',
    icon_name: 'PartyPopper',
    color: 'bg-emerald-500',
    sort_order: 6,
    tasks: [
      {
        id: 'onb_01_checklist',
        label: 'Checklist final de verificacao',
        description:
          'Verifique que todos os itens anteriores estao completos',
        is_required: true,
        sort_order: 1,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'onb_02_kickoff',
        label: 'Agendar kickoff com cliente',
        description: null,
        is_required: true,
        sort_order: 2,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'onb_03_handoff',
        label: 'Handoff para equipe de execucao',
        description: null,
        is_required: true,
        sort_order: 3,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'onb_04_welcome',
        label: 'Enviar kit de boas-vindas',
        description: null,
        is_required: false,
        sort_order: 4,
        ai_assistable: false,
        data_field: null,
      },
    ],
  },

  // ----------------------------------------------------------
  // Stage 7 - CRIAR NO CLICKUP
  // ----------------------------------------------------------
  {
    slug: 'criar_no_clickup',
    label: 'Criar no ClickUp',
    description:
      'Criacao automatica da lista e documento de onboarding no ClickUp para a equipe de producao.',
    icon_name: 'ListPlus',
    color: 'bg-violet-500',
    sort_order: 7,
    tasks: [
      {
        id: 'cu_01_create',
        label: 'Criar estrutura no ClickUp',
        description:
          'Cria a lista de producao de conteudo e o documento de onboarding no ClickUp',
        is_required: true,
        sort_order: 1,
        ai_assistable: false,
        data_field: null,
      },
      {
        id: 'cu_02_verify',
        label: 'Verificar estrutura criada',
        description: 'Confira a lista e o documento no ClickUp',
        is_required: false,
        sort_order: 2,
        ai_assistable: false,
        data_field: null,
      },
    ],
  },
]
