import { CRUST_OPTIONS, EXTRA_OPTIONS, PIZZA_SIZES } from '../data/menuData';
import {
  CartItem,
  CartTotals,
  CheckoutFormData,
  CheckoutFormErrors,
  CrustId,
  DeliveryMode,
  MenuItem,
  OrderStageId,
  PizzaSizeId,
} from '../types/menu';

export const DELIVERY_FEE_STANDARD = 7;
export const FREE_DELIVERY_THRESHOLD = 90;

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculatePizzaBaseForSize(basePrice: number, sizeId: PizzaSizeId): number {
  const size = PIZZA_SIZES.find((s) => s.id === sizeId) ?? PIZZA_SIZES[1];
  return Math.round(basePrice * size.multiplier);
}

export function calculatePizzaUnitPrice(
  primaryItem: MenuItem,
  secondaryItem: MenuItem | null,
  sizeId: PizzaSizeId,
  crustId: CrustId,
  extraIds: string[]
): number {
  if (!primaryItem.isPizza) {
    return roundCurrency(primaryItem.basePrice);
  }

  const primaryForSize = calculatePizzaBaseForSize(primaryItem.basePrice, sizeId);
  const secondaryForSize = secondaryItem
    ? calculatePizzaBaseForSize(secondaryItem.basePrice, sizeId)
    : 0;

  // Standard Brazilian pizzeria rule for Meio a Meio: highest flavor base price applies
  const flavorPrice = Math.max(primaryForSize, secondaryForSize);

  const crust = CRUST_OPTIONS.find((c) => c.id === crustId);
  const crustPrice = crust ? crust.price : 0;

  const extrasPrice = extraIds.reduce((sum, extraId) => {
    const found = EXTRA_OPTIONS.find((e) => e.id === extraId);
    return sum + (found ? found.price : 0);
  }, 0);

  return roundCurrency(flavorPrice + crustPrice + extrasPrice);
}

export interface CouponEvaluation {
  valid: boolean;
  normalizedCode: string;
  label: string | null;
  discountRate: number;
  freeDelivery: boolean;
  message: string;
}

export function evaluateCoupon(rawCode: string): CouponEvaluation {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return {
      valid: false,
      normalizedCode: '',
      label: null,
      discountRate: 0,
      freeDelivery: false,
      message: 'Informe um código promocional.',
    };
  }

  if (normalized === 'QUE10' || normalized === 'VERO10') {
    return {
      valid: true,
      normalizedCode: normalized,
      label: `${normalized} (10% off)`,
      discountRate: 0.1,
      freeDelivery: false,
      message: `Cupom ${normalized} aplicado: 10% de desconto nos itens.`,
    };
  }

  if (normalized === 'PRIMEIRA15') {
    return {
      valid: true,
      normalizedCode: 'PRIMEIRA15',
      label: 'PRIMEIRA15 (15% off)',
      discountRate: 0.15,
      freeDelivery: false,
      message: 'Cupom PRIMEIRA15 aplicado: 15% de desconto nos itens.',
    };
  }

  if (normalized === 'FRETEGRATIS') {
    return {
      valid: true,
      normalizedCode: 'FRETEGRATIS',
      label: 'FRETEGRATIS (Entrega grátis)',
      discountRate: 0,
      freeDelivery: true,
      message: 'Cupom FRETEGRATIS aplicado: entrega por nossa conta.',
    };
  }

  return {
    valid: false,
    normalizedCode: normalized,
    label: null,
    discountRate: 0,
    freeDelivery: false,
    message: 'Cupom inválido. Tente QUE10 ou FRETEGRATIS.',
  };
}

export function calculateCartTotals(
  items: CartItem[],
  deliveryMode: DeliveryMode,
  couponCode: string
): CartTotals {
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  );

  const coupon = couponCode.trim() ? evaluateCoupon(couponCode) : null;
  const discount =
    coupon && coupon.valid ? roundCurrency(subtotal * coupon.discountRate) : 0;

  const afterDiscount = Math.max(0, roundCurrency(subtotal - discount));

  const qualifiesFreeDelivery =
    deliveryMode === 'retirada' ||
    subtotal === 0 ||
    afterDiscount >= FREE_DELIVERY_THRESHOLD ||
    Boolean(coupon?.valid && coupon.freeDelivery);

  const deliveryFee = qualifiesFreeDelivery ? 0 : DELIVERY_FEE_STANDARD;
  const total = roundCurrency(afterDiscount + deliveryFee);

  const amountToFreeDelivery =
    deliveryMode === 'retirada' || qualifiesFreeDelivery
      ? 0
      : roundCurrency(Math.max(0, FREE_DELIVERY_THRESHOLD - afterDiscount));

  return {
    subtotal,
    discount,
    deliveryFee,
    total,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountToFreeDelivery,
    appliedCouponLabel: coupon?.valid ? coupon.label : null,
  };
}

export function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function maskCEP(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function validateCheckoutForm(
  form: CheckoutFormData,
  deliveryMode: DeliveryMode,
  orderTotal: number
): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  if (!form.nome.trim() || form.nome.trim().length < 3) {
    errors.nome = 'Informe seu nome completo.';
  }

  const phoneDigits = form.telefone.replace(/\D/g, '');
  if (phoneDigits.length < 10) {
    errors.telefone = 'Informe um WhatsApp ou telefone válido com DDD.';
  }

  if (deliveryMode === 'entrega') {
    const cepDigits = form.cep.replace(/\D/g, '');
    if (cepDigits.length !== 8) {
      errors.cep = 'Informe um CEP com 8 dígitos.';
    }
    if (!form.rua.trim() || form.rua.trim().length < 3) {
      errors.rua = 'Informe o nome da rua ou avenida.';
    }
    if (!form.numero.trim()) {
      errors.numero = 'Informe o número.';
    }
    if (!form.bairro.trim() || form.bairro.trim().length < 2) {
      errors.bairro = 'Informe o bairro.';
    }
  }

  if (form.paymentMethod === 'dinheiro' && form.trocoPara.trim()) {
    const numericChange = Number(form.trocoPara.replace(',', '.').replace(/[^\d.]/g, ''));
    if (Number.isNaN(numericChange) || numericChange < orderTotal) {
      errors.trocoPara = `O troco deve ser maior ou igual a ${formatBRL(orderTotal)}.`;
    }
  }

  return errors;
}

export function generateOrderCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `QA-${num}`;
}

export const ORDER_STAGES: {
  id: OrderStageId;
  label: string;
  pickupLabel?: string;
  detail: string;
}[] = [
  {
    id: 'recebido',
    label: 'Pedido confirmado',
    detail: 'Comanda recebida na cozinha da Pizzaria Que Atendimento.',
  },
  {
    id: 'preparando',
    label: 'Montando na bancada',
    detail: 'Massa aberta na hora e recheada com ingredientes frescos.',
  },
  {
    id: 'forno',
    label: 'Assando no forno',
    detail: 'Assamento uniforme em alta temperatura para borda crocante.',
  },
  {
    id: 'entrega',
    label: 'Saiu para entrega',
    pickupLabel: 'Pronto para retirada',
    detail: 'Embalada em bolsa térmica para chegar quentinha em Capão Bonito.',
  },
  {
    id: 'concluido',
    label: 'Pedido entregue',
    pickupLabel: 'Retirado no balcão',
    detail: 'Bom apetite! Agradecemos por escolher a Que Atendimento.',
  },
];

export function getNextOrderStage(current: OrderStageId): OrderStageId {
  const index = ORDER_STAGES.findIndex((s) => s.id === current);
  if (index === -1 || index >= ORDER_STAGES.length - 1) return 'concluido';
  return ORDER_STAGES[index + 1].id;
}
