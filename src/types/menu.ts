export type MenuCategory = 'combos' | 'classicas' | 'especiais' | 'esfihas' | 'doces_bebidas';

export type PizzaSizeId = 'individual' | 'tradicional' | 'familia';

export type CrustId = 'tradicional' | 'catupiry' | 'cheddar' | 'chocolate';

export type DeliveryMode = 'entrega' | 'retirada';

export type PaymentMethod = 'pix' | 'cartao' | 'dinheiro';

export type OrderStageId =
  | 'recebido'
  | 'preparando'
  | 'forno'
  | 'entrega'
  | 'concluido';

export interface PizzaSizeOption {
  id: PizzaSizeId;
  label: string;
  diameter: string;
  slices: number;
  multiplier: number;
}

export interface CrustOption {
  id: CrustId;
  label: string;
  price: number;
  sweetOnly?: boolean;
}

export interface ExtraOption {
  id: string;
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  categoryLabel: string;
  prepNote: string;
  description: string;
  basePrice: number; // Base price for Tradicional (35cm) pizza or unit price for combos/esfihas/drinks
  isPizza: boolean;
  isVegetarian: boolean;
  highlightNote?: string;
  image?: string;
  imageClassName?: string;
  accentColor: string;
  illustrationType?: 'combo' | 'frango' | 'portuguesa' | 'esfiha' | 'doce' | 'banana' | 'guarana';
}

export interface CartItem {
  uid: string;
  primaryItem: MenuItem;
  secondaryItem: MenuItem | null; // For Meio a Meio
  sizeId: PizzaSizeId;
  crustId: CrustId;
  extraIds: string[];
  notes: string;
  quantity: number;
  unitPrice: number;
}

export interface CheckoutFormData {
  nome: string;
  telefone: string;
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  paymentMethod: PaymentMethod;
  trocoPara: string;
}

export interface CheckoutFormErrors {
  nome?: string;
  telefone?: string;
  cep?: string;
  rua?: string;
  numero?: string;
  bairro?: string;
  trocoPara?: string;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  freeDeliveryThreshold: number;
  amountToFreeDelivery: number;
  appliedCouponLabel: string | null;
}

export interface ActiveOrder {
  code: string;
  createdAt: string;
  deliveryMode: DeliveryMode;
  estimatedMinutes: string;
  stage: OrderStageId;
  items: CartItem[];
  totals: CartTotals;
  customer: CheckoutFormData;
  pixCode?: string;
}
