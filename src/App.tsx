import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CraftSection } from './components/CraftSection';
import { DealsAndExploreSection } from './components/DealsAndExploreSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MenuSection } from './components/MenuSection';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { PizzaCustomizerModal } from './components/PizzaCustomizerModal';
import { MENU_ITEMS } from './data/menuData';
import {
  ActiveOrder,
  CartItem,
  CheckoutFormData,
  DeliveryMode,
  MenuCategory,
  MenuItem,
} from './types/menu';
import {
  calculateCartTotals,
  generateOrderCode,
  getNextOrderStage,
} from './utils/orderLogic';

const STORAGE_CART_KEY = 'forno_vero_cart_v1';
const STORAGE_ORDER_KEY = 'forno_vero_active_order_v1';

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ORDER_KEY);
      return saved ? (JSON.parse(saved) as ActiveOrder) : null;
    } catch {
      return null;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<'todas' | MenuCategory>('todas');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('entrega');
  const [couponCode, setCouponCode] = useState('');

  const [cartOpen, setCartOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [customizerState, setCustomizerState] = useState<{
    isOpen: boolean;
    initialPizza: MenuItem | null;
    initialHalfAndHalf: boolean;
  }>({
    isOpen: false,
    initialPizza: null,
    initialHalfAndHalf: false,
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota issues
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      if (activeOrder) {
        localStorage.setItem(STORAGE_ORDER_KEY, JSON.stringify(activeOrder));
      } else {
        localStorage.removeItem(STORAGE_ORDER_KEY);
      }
    } catch {
      // Ignore storage quota issues
    }
  }, [activeOrder]);

  const showFeedbackToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const totals = useMemo(
    () => calculateCartTotals(cartItems, deliveryMode, couponCode),
    [cartItems, deliveryMode, couponCode]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleOpenCustomizer = (item: MenuItem, initialHalfAndHalf = false) => {
    setCustomizerState({
      isOpen: true,
      initialPizza: item,
      initialHalfAndHalf,
    });
  };

  const handleOpenHalfAndHalf = () => {
    const firstPizza = MENU_ITEMS.find((i) => i.isPizza) ?? null;
    setCustomizerState({
      isOpen: true,
      initialPizza: firstPizza,
      initialHalfAndHalf: true,
    });
  };

  const handleAddConfiguredItem = (newItem: CartItem) => {
    setCartItems((prev) => [...prev, newItem]);
    const label = newItem.secondaryItem
      ? `1/2 ${newItem.primaryItem.name} + 1/2 ${newItem.secondaryItem.name}`
      : newItem.primaryItem.name;
    showFeedbackToast(`${label} adicionada à sacola.`);
  };

  const handleQuickAddItem = (item: MenuItem) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (ci) =>
          ci.primaryItem.id === item.id &&
          ci.secondaryItem === null &&
          ci.sizeId === 'tradicional' &&
          ci.crustId === 'tradicional' &&
          ci.extraIds.length === 0 &&
          ci.notes === ''
      );

      if (existingIndex !== -1) {
        return prev.map((ci, idx) =>
          idx === existingIndex ? { ...ci, quantity: ci.quantity + 1 } : ci
        );
      }

      const newCartItem: CartItem = {
        uid: `${item.id}-quick-${Date.now()}`,
        primaryItem: item,
        secondaryItem: null,
        sizeId: 'tradicional',
        crustId: 'tradicional',
        extraIds: [],
        notes: '',
        quantity: 1,
        unitPrice: item.basePrice,
      };
      return [...prev, newCartItem];
    });
    showFeedbackToast(`${item.name} adicionado à sacola.`);
  };

  const handleUpdateQuantity = (uid: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.uid === uid ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (uid: string) => {
    setCartItems((prev) => prev.filter((item) => item.uid !== uid));
  };

  const handleSubmitOrder = (customer: CheckoutFormData) => {
    const code = generateOrderCode();
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newOrder: ActiveOrder = {
      code,
      createdAt: `Hoje, ${formattedTime}`,
      deliveryMode,
      estimatedMinutes: deliveryMode === 'entrega' ? '30–40 min' : '20–25 min',
      stage: 'recebido',
      items: cartItems,
      totals,
      customer,
      pixCode:
        customer.paymentMethod === 'pix'
          ? `00020126580014BR.GOV.BCB.PIX0136queatendimento-${code.toLowerCase()}@pix.com.br5204000053039865802BR5922PIZZARIA QUE ATENDIMENTO6012CAPAO BONITO62070503${code}`
          : undefined,
    };

    setActiveOrder(newOrder);
    setCartItems([]);
    setCouponCode('');
    setCartOpen(false);
    setTrackerOpen(true);
  };

  const handleAdvanceOrderStage = () => {
    setActiveOrder((prev) =>
      prev ? { ...prev, stage: getNextOrderStage(prev.stage) } : null
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#0E0D0C] text-[#F7F5F0]">
        <Header
          cartCount={cartCount}
          cartTotal={totals.total}
          hasActiveOrder={Boolean(activeOrder)}
          onOpenCart={() => setCartOpen(true)}
          onOpenHalfAndHalf={handleOpenHalfAndHalf}
          onOpenOrderTracker={() => setTrackerOpen(true)}
        />

        <main className="flex-1">
          <Hero onOpenHalfAndHalf={handleOpenHalfAndHalf} />

          <MenuSection
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onCustomizePizza={handleOpenCustomizer}
            onQuickAddItem={handleQuickAddItem}
            onOpenHalfAndHalf={handleOpenHalfAndHalf}
          />

          <DealsAndExploreSection
            onQuickAddItem={handleQuickAddItem}
            onSelectCategory={setSelectedCategory}
          />

          <CraftSection />
        </main>

        <Footer
          onOpenHalfAndHalf={handleOpenHalfAndHalf}
          onOpenOrderTracker={() => setTrackerOpen(true)}
          onSelectCategory={setSelectedCategory}
        />

        {/* Subtle Non-blocking Cart Toast */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-xl border border-white/15 bg-[#191816] px-4 py-3 text-xs font-medium text-[#F7F5F0] shadow-xl"
            >
              <span>{toastMessage}</span>
              <button
                type="button"
                onClick={() => {
                  setToastMessage(null);
                  setCartOpen(true);
                }}
                className="font-semibold text-[#F59E0B] hover:underline cursor-pointer"
              >
                Ver sacola
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <PizzaCustomizerModal
          isOpen={customizerState.isOpen}
          initialPizza={customizerState.initialPizza}
          initialHalfAndHalf={customizerState.initialHalfAndHalf}
          onClose={() =>
            setCustomizerState((prev) => ({ ...prev, isOpen: false }))
          }
          onAddToCart={handleAddConfiguredItem}
        />

        <CartDrawer
          isOpen={cartOpen}
          items={cartItems}
          totals={totals}
          deliveryMode={deliveryMode}
          couponCode={couponCode}
          onClose={() => setCartOpen(false)}
          onChangeDeliveryMode={setDeliveryMode}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onApplyCoupon={setCouponCode}
          onSubmitOrder={handleSubmitOrder}
        />

        <OrderTrackerModal
          isOpen={trackerOpen}
          order={activeOrder}
          onClose={() => setTrackerOpen(false)}
          onAdvanceStage={handleAdvanceOrderStage}
          onClearOrder={() => setActiveOrder(null)}
        />
      </div>
    </MotionConfig>
  );
}
