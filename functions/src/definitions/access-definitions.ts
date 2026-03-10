import { AccessPlatformDefinition } from '../types/onboarding'

export const ACCESS_PLATFORM_DEFINITIONS: AccessPlatformDefinition[] = [
  // 1. Instagram Business
  {
    platform: 'instagram_business',
    label: 'Instagram Business',
    icon_name: 'Instagram',
    fields: [
      {
        key: 'handle',
        label: 'Handle',
        type: 'text',
        placeholder: '@usuario',
        is_required: true,
      },
      {
        key: 'password',
        label: 'Senha',
        type: 'password',
        placeholder: '',
        is_required: true,
      },
      {
        key: 'linked_email',
        label: 'Email vinculado',
        type: 'email',
        placeholder: '',
        is_required: true,
      },
    ],
  },

  // 2. Meta Business Suite
  {
    platform: 'meta_business_suite',
    label: 'Meta Business Suite',
    icon_name: 'Share2',
    fields: [
      {
        key: 'account_id',
        label: 'ID da conta',
        type: 'text',
        placeholder: 'ID da conta',
        is_required: true,
      },
      {
        key: 'admin_email',
        label: 'Email do administrador',
        type: 'email',
        placeholder: '',
        is_required: true,
      },
      {
        key: 'business_manager_id',
        label: 'ID do Business Manager',
        type: 'text',
        placeholder: 'ID do Business Manager',
        is_required: true,
      },
    ],
  },

  // 3. Google Ads
  {
    platform: 'google_ads',
    label: 'Google Ads',
    icon_name: 'DollarSign',
    fields: [
      {
        key: 'account_id',
        label: 'ID da conta',
        type: 'text',
        placeholder: 'ID MCC ou conta',
        is_required: true,
      },
      {
        key: 'admin_email',
        label: 'Email do administrador',
        type: 'email',
        placeholder: '',
        is_required: true,
      },
    ],
  },

  // 4. Google Analytics
  {
    platform: 'google_analytics',
    label: 'Google Analytics',
    icon_name: 'BarChart2',
    fields: [
      {
        key: 'property_id',
        label: 'ID da propriedade GA4',
        type: 'text',
        placeholder: 'ID da propriedade GA4',
        is_required: true,
      },
      {
        key: 'admin_email',
        label: 'Email do administrador',
        type: 'email',
        placeholder: '',
        is_required: true,
      },
    ],
  },

  // 5. Google Meu Negocio
  {
    platform: 'google_my_business',
    label: 'Google Meu Negocio',
    icon_name: 'MapPin',
    fields: [
      {
        key: 'profile_name',
        label: 'Nome do perfil',
        type: 'text',
        placeholder: 'Nome do perfil',
        is_required: true,
      },
      {
        key: 'admin_email',
        label: 'Email do administrador',
        type: 'email',
        placeholder: '',
        is_required: true,
      },
      {
        key: 'profile_url',
        label: 'URL do perfil',
        type: 'url',
        placeholder: '',
        is_required: true,
      },
    ],
  },

  // 6. Website
  {
    platform: 'website',
    label: 'Website',
    icon_name: 'Globe',
    fields: [
      {
        key: 'url',
        label: 'URL do site',
        type: 'url',
        placeholder: 'https://...',
        is_required: true,
      },
      {
        key: 'cms_platform',
        label: 'Plataforma CMS',
        type: 'text',
        placeholder: 'WordPress, Wix, etc',
        is_required: true,
      },
      {
        key: 'hosting_provider',
        label: 'Provedor de hospedagem',
        type: 'text',
        placeholder: '',
        is_required: true,
      },
      {
        key: 'cms_login_url',
        label: 'URL de login do CMS',
        type: 'url',
        placeholder: '',
        is_required: true,
      },
      {
        key: 'cms_username',
        label: 'Usuario do CMS',
        type: 'text',
        placeholder: '',
        is_required: true,
      },
      {
        key: 'cms_password',
        label: 'Senha do CMS',
        type: 'password',
        placeholder: '',
        is_required: true,
      },
    ],
  },

  // 7. CRM
  {
    platform: 'crm',
    label: 'CRM',
    icon_name: 'Users',
    fields: [
      {
        key: 'platform_name',
        label: 'Nome da plataforma',
        type: 'text',
        placeholder: 'RD Station, HubSpot, etc',
        is_required: true,
      },
      {
        key: 'login_url',
        label: 'URL de login',
        type: 'url',
        placeholder: '',
        is_required: true,
      },
      {
        key: 'username',
        label: 'Usuario',
        type: 'text',
        placeholder: '',
        is_required: true,
      },
      {
        key: 'password',
        label: 'Senha',
        type: 'password',
        placeholder: '',
        is_required: true,
      },
    ],
  },

  // 8. Email Marketing
  {
    platform: 'email_marketing',
    label: 'Email Marketing',
    icon_name: 'Mail',
    fields: [
      {
        key: 'platform_name',
        label: 'Nome da plataforma',
        type: 'text',
        placeholder: 'Mailchimp, ActiveCampaign, etc',
        is_required: true,
      },
      {
        key: 'login_url',
        label: 'URL de login',
        type: 'url',
        placeholder: '',
        is_required: true,
      },
      {
        key: 'username',
        label: 'Usuario',
        type: 'text',
        placeholder: '',
        is_required: true,
      },
      {
        key: 'password',
        label: 'Senha',
        type: 'password',
        placeholder: '',
        is_required: true,
      },
    ],
  },

  // 9. WhatsApp Business
  {
    platform: 'whatsapp_business',
    label: 'WhatsApp Business',
    icon_name: 'MessageCircle',
    fields: [
      {
        key: 'phone_number',
        label: 'Numero de telefone',
        type: 'text',
        placeholder: '+55 11 99999-9999',
        is_required: true,
      },
      {
        key: 'has_api_access',
        label: 'Acesso a API',
        type: 'text',
        placeholder: 'Sim/Nao',
        is_required: true,
      },
    ],
  },

  // 10. YouTube
  {
    platform: 'youtube',
    label: 'YouTube',
    icon_name: 'Play',
    fields: [
      {
        key: 'channel_url',
        label: 'URL do canal',
        type: 'url',
        placeholder: 'URL do canal',
        is_required: true,
      },
      {
        key: 'admin_email',
        label: 'Email do administrador',
        type: 'email',
        placeholder: '',
        is_required: true,
      },
    ],
  },

  // 11. Identidade Visual
  {
    platform: 'visual_identity',
    label: 'Identidade Visual',
    icon_name: 'Palette',
    fields: [
      {
        key: 'logo_url',
        label: 'Logo em alta resolucao',
        type: 'url',
        placeholder: 'Link para logo em alta',
        is_required: true,
      },
      {
        key: 'primary_color',
        label: 'Cor primaria',
        type: 'text',
        placeholder: '#000000',
        is_required: true,
      },
      {
        key: 'secondary_color',
        label: 'Cor secundaria',
        type: 'text',
        placeholder: '#000000',
        is_required: true,
      },
      {
        key: 'fonts',
        label: 'Fontes',
        type: 'text',
        placeholder: 'Nome das fontes',
        is_required: true,
      },
      {
        key: 'brand_guidelines_url',
        label: 'Manual da marca',
        type: 'url',
        placeholder: 'Link para manual da marca',
        is_required: false,
      },
      {
        key: 'notes',
        label: 'Observacoes',
        type: 'textarea',
        placeholder: 'Observacoes sobre a marca',
        is_required: false,
      },
    ],
  },
]
