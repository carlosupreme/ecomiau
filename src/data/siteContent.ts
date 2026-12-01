import type { Product } from '@/types/shop'

export const CONTACT_PHONES = ['(951) 420-82-07', '(951) 117-83-24']

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'ecomiau-3kg',
    slug: 'ecomiau-3kg',
    name: 'ECOMIAU 3 Kg',
    subtitle: 'Sustituto Ecológico para desechos de Gatos',
    weight_kg: 3,
    price_mxn: 99.99,
    stock: 50,
    image_path: 'images/product-3kg.png',
    features: [
      '100% Biodegradable',
      'Neutraliza olores',
      'Absorbente',
      'Aglutinante',
      'Fácil de limpiar',
    ],
    paypal_ncp_url: 'https://www.paypal.com/ncp/payment/3P3JMCBDZFRBS',
    paypal_hosted_button_id: '3P3JMCBDZFRBS',
    active: true,
    updated_at: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'ecomiau-10kg',
    slug: 'ecomiau-10kg',
    name: 'ECOMIAU 10 Kg',
    subtitle: 'Sustituto Ecológico para desechos de Gatos',
    weight_kg: 10,
    price_mxn: 399.99,
    stock: 30,
    image_path: 'images/product-10kg.png',
    features: [
      '100% Biodegradable',
      'Neutraliza olores',
      'Absorbente',
      'Aglutinante',
      'Fácil de limpiar',
    ],
    paypal_ncp_url: 'https://www.paypal.com/ncp/payment/JR47ECQTCPEZE',
    paypal_hosted_button_id: 'JR47ECQTCPEZE',
    active: true,
    updated_at: '2026-12-01T00:00:00.000Z',
  },
]

export interface TeamMember {
  name: string
  role: string
  bio: string
  image: string
  imagePosition?: string
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Jessica Jazmin Galvan Tamayo',
    role: 'Directora de Desarrollo de Producto e Innovación',
    bio: 'Inventando productos tan raros que seguro a los gatos les van a encantar.',
    image: 'images/team-jessica.jpeg',
    imagePosition: 'object-[50%_18%]',
  },
  {
    name: 'Iris Ayelen García Ramos',
    role: 'Directora de Operaciones',
    bio: 'Echándose la operación al hombro mientras los demás nos hacemos bolas con las ideas',
    image: 'images/team-iris.jpeg',
    imagePosition: 'object-[50%_20%]',
  },
  {
    name: 'Emmanuel Aldair Blanco Cruz',
    role: 'Director Ejecutivo CEO',
    bio: 'Liderando con garra... pero después de su siesta',
    image: 'images/team-emmanuel.jpeg',
    imagePosition: 'object-[50%_18%]',
  },
  {
    name: 'Erika Yazmín Rojas Pérez',
    role: 'Directora Financiera',
    bio: 'Cuidando la cartera del grupo para que siempre alcance para las pizzas',
    image: 'images/team-erika.jpeg',
    imagePosition: 'object-[50%_15%]',
  },
]

export const BRAND_VALUES = [
  {
    title: 'Ecológico',
    description: 'Una solución alternativa y viable para la reducción de CO₂.',
    image: 'images/value-eco.png',
  },
  {
    title: 'Sostenibilidad',
    description: 'Un producto natural que cumple con las expectativas de tu hogar y del planeta.',
    image: 'images/value-sustain.png',
  },
  {
    title: 'Calidad',
    description: 'Rentable, absorbente y diseñado para cumplir cada una de sus funcionalidades.',
    image: 'images/value-quality.png',
  },
]

export const MISSION_TEXT =
  'Ofrecer productos de alta calidad que promuevan la sostenibilidad y reduzcan el impacto ambiental, garantizando también la comodidad y el bienestar de los felinos.'

export const VISION_TEXT =
  'Comercializar dentro de supermercados y clínicas veterinarias en un plazo de 5 años, siendo líderes en el mercado de productos sostenibles para mascotas y transformando el cuidado de los gatos en una práctica responsable y amigable con el medio ambiente.'
