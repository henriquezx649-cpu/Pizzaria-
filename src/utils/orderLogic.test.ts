import test from 'node:test';
import assert from 'node:assert/strict';
import { MENU_ITEMS } from '../data/menuData';
import { CartItem, CheckoutFormData } from '../types/menu';
import {
  calculateCartTotals,
  calculatePizzaUnitPrice,
  evaluateCoupon,
  formatBRL,
  getNextOrderStage,
  maskCEP,
  maskPhone,
  validateCheckoutForm,
} from './orderLogic';

const margherita = MENU_ITEMS.find((i) => i.id === 'margherita-classica')!;
const parma = MENU_ITEMS.find((i) => i.id === 'parma-rucula')!;
const guarana = MENU_ITEMS.find((i) => i.id === 'guarana-antarctica-1l')!;

test('calculatePizzaUnitPrice handles whole and half-and-half pricing accurately', () => {
  const wholePrice = calculatePizzaUnitPrice(margherita, null, 'tradicional', 'tradicional', []);
  assert.equal(wholePrice, 48);

  // Meio a Meio takes the higher flavor price (Parma 66 > Margherita 48) + crust (12) + extra (9)
  const halfPrice = calculatePizzaUnitPrice(
    margherita,
    parma,
    'tradicional',
    'catupiry',
    ['requeijao_extra']
  );
  assert.equal(halfPrice, 66 + 12 + 9);

  // Family size multiplier (1.24) applies cleanly
  const familyHalf = calculatePizzaUnitPrice(parma, margherita, 'familia', 'tradicional', []);
  assert.equal(familyHalf, Math.round(66 * 1.24));

  // Non-pizza item returns unit basePrice regardless of options
  assert.equal(calculatePizzaUnitPrice(guarana, null, 'familia', 'catupiry', ['bacon']), 10);
});

test('calculateCartTotals computes discount, free delivery threshold, and pickup waiver', () => {
  const cartItem: CartItem = {
    uid: '1',
    primaryItem: margherita,
    secondaryItem: null,
    sizeId: 'tradicional',
    crustId: 'tradicional',
    extraIds: [],
    notes: '',
    quantity: 1,
    unitPrice: 48,
  };

  // Under 90 threshold -> 7 delivery fee
  const underThreshold = calculateCartTotals([cartItem], 'entrega', '');
  assert.equal(underThreshold.subtotal, 48);
  assert.equal(underThreshold.deliveryFee, 7);
  assert.equal(underThreshold.total, 55);
  assert.equal(underThreshold.amountToFreeDelivery, 42);

  // With QUE10 coupon -> 10% off 48 = 4.80; afterDiscount = 43.20 + 7 = 50.20
  const withCoupon = calculateCartTotals([cartItem], 'entrega', 'que10');
  assert.equal(withCoupon.discount, 4.8);
  assert.equal(withCoupon.deliveryFee, 7);
  assert.equal(withCoupon.total, 50.2);

  // With FRETEGRATIS coupon -> deliveryFee = 0
  const freeShipping = calculateCartTotals([cartItem], 'entrega', 'FRETEGRATIS');
  assert.equal(freeShipping.deliveryFee, 0);
  assert.equal(freeShipping.total, 48);

  // Pickup waives delivery fee
  const pickup = calculateCartTotals([cartItem], 'retirada', '');
  assert.equal(pickup.deliveryFee, 0);
  assert.equal(pickup.total, 48);

  // 2x items = 96 >= 90 -> free delivery
  const overThreshold = calculateCartTotals([{ ...cartItem, quantity: 2 }], 'entrega', '');
  assert.equal(overThreshold.deliveryFee, 0);
  assert.equal(overThreshold.total, 96);
});

test('evaluateCoupon validates known and unknown codes', () => {
  assert.equal(evaluateCoupon('QUE10').valid, true);
  assert.equal(evaluateCoupon('VERO10').valid, true);
  assert.equal(evaluateCoupon('INVALIDO').valid, false);
});

test('validateCheckoutForm enforces required delivery and contact fields', () => {
  const emptyForm: CheckoutFormData = {
    nome: '',
    telefone: '159',
    cep: '183',
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    paymentMethod: 'dinheiro',
    trocoPara: '20',
  };

  const errors = validateCheckoutForm(emptyForm, 'entrega', 55);
  assert.ok(errors.nome);
  assert.ok(errors.telefone);
  assert.ok(errors.cep);
  assert.ok(errors.rua);
  assert.ok(errors.numero);
  assert.ok(errors.bairro);
  assert.ok(errors.trocoPara);

  // Pickup skips address validation
  const pickupValid: CheckoutFormData = {
    ...emptyForm,
    nome: 'Jackson Almeida',
    telefone: '(15) 99848-6417',
    paymentMethod: 'pix',
    trocoPara: '',
  };
  const pickupErrors = validateCheckoutForm(pickupValid, 'retirada', 48);
  assert.deepEqual(pickupErrors, {});
});

test('masks and order stage progression work cleanly', () => {
  assert.equal(maskPhone('15998486417'), '(15) 99848-6417');
  assert.equal(maskCEP('18300000'), '18300-000');
  assert.equal(getNextOrderStage('recebido'), 'preparando');
  assert.equal(getNextOrderStage('concluido'), 'concluido');
  assert.ok(formatBRL(54.9).includes('54,90'));
});
