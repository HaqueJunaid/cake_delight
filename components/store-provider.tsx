'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  AdminUser,
  BagItem,
  Cake,
  CakeCategory,
  CakeStatus,
  CustomOrderInquiry,
  DietaryLabel,
  FulfillmentMethod,
} from '@/lib/types';

const BAG_STORAGE_KEY = 'marigold_bag_v2';

export interface SaveCakeInput {
  id?: string;
  name: string;
  category: CakeCategory;
  shortDescription: string;
  fullDescription: string;
  ingredientsCare: string;
  price: number;
  servings: string;
  status: CakeStatus;
  dietaryLabels: DietaryLabel[];
  imageUrl: string;
  gallery?: string[];
  featured?: boolean;
}

interface AddToBagInput {
  cake: Cake;
  sizeLabel: string;
  servings: string;
  unitPrice: number;
  fulfillment?: FulfillmentMethod;
  inscription?: string;
}

interface StoreContextValue {
  cakes: Cake[];
  publicCakes: Cake[];
  bag: BagItem[];
  bagCount: number;
  isBagOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  addToBag: (input: AddToBagInput) => void;
  updateBagQuantity: (key: string, delta: number) => void;
  removeBagItem: (key: string) => void;
  clearBag: () => void;
  refreshCakes: () => Promise<void>;
  saveCake: (input: SaveCakeInput) => Promise<{ ok: boolean; cake?: Cake; error?: string }>;
  deleteCake: (id: string) => Promise<{ ok: boolean; error?: string }>;
  inquiries: CustomOrderInquiry[];
  refreshInquiries: () => Promise<void>;
  addInquiry: (
    inquiry: Omit<CustomOrderInquiry, 'id' | 'createdAt'>
  ) => Promise<{ ok: boolean; inquiry?: CustomOrderInquiry; error?: string }>;
  adminUser: AdminUser | null;
  needsAdminSetup: boolean;
  authChecked: boolean;
  signInAdmin: (
    email: string,
    password: string,
    keepSignedIn: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  registerAdmin: (
    name: string,
    email: string,
    password: string,
    role?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signOutAdmin: () => Promise<void>;
  hydrated: boolean;
  loadingCakes: boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cakes, setCakes] = useState<Cake[]>([]);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [inquiries, setInquiries] = useState<CustomOrderInquiry[]>([]);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [loadingCakes, setLoadingCakes] = useState(true);

  const refreshCakes = useCallback(async () => {
    setLoadingCakes(true);
    try {
      const res = await fetch('/api/cakes', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.cakes)) {
          setCakes(data.cakes);
        }
      }
    } catch {
      // Keep current list on transient network error
    } finally {
      setLoadingCakes(false);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setAdminUser(data.user ?? null);
        setNeedsAdminSetup(Boolean(data.needsSetup));
      } else {
        setAdminUser(null);
      }
    } catch {
      setAdminUser(null);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  const refreshInquiries = useCallback(async () => {
    try {
      const res = await fetch('/api/inquiries', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.inquiries)) {
          setInquiries(data.inquiries);
        }
      }
    } catch {
      // Ignore unauthorized or network error
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const storedBag = window.localStorage.getItem(BAG_STORAGE_KEY);
        if (storedBag && active) {
          const parsed = JSON.parse(storedBag) as BagItem[];
          if (Array.isArray(parsed)) {
            setBag(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }

      await Promise.all([refreshCakes(), refreshAuth()]);
      if (active) {
        setHydrated(true);
      }
    };

    void init();
    return () => {
      active = false;
    };
  }, [refreshCakes, refreshAuth]);

  useEffect(() => {
    if (adminUser) {
      void refreshInquiries();
    } else {
      setInquiries([]);
    }
  }, [adminUser, refreshInquiries]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore quota errors
    }
  }, [bag, hydrated]);

  const openBag = useCallback(() => setIsBagOpen(true), []);
  const closeBag = useCallback(() => setIsBagOpen(false), []);

  const addToBag = useCallback((input: AddToBagInput) => {
    const fulfillment = input.fulfillment ?? 'pickup';
    const inscription = (input.inscription ?? '').trim();
    const key = `${input.cake.id}|${input.sizeLabel}|${fulfillment}|${inscription}`;

    setBag((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          cakeId: input.cake.id,
          slug: input.cake.slug,
          name: input.cake.name,
          imageUrl: input.cake.imageUrl,
          sizeLabel: input.sizeLabel,
          servings: input.servings,
          unitPrice: input.unitPrice,
          quantity: 1,
          fulfillment,
          inscription,
        },
      ];
    });
  }, []);

  const updateBagQuantity = useCallback((key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeBagItem = useCallback((key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearBag = useCallback(() => {
    setBag([]);
  }, []);

  const saveCake = useCallback(
    async (
      input: SaveCakeInput
    ): Promise<{ ok: boolean; cake?: Cake; error?: string }> => {
      try {
        const isEditing = Boolean(input.id);
        const url = isEditing ? `/api/cakes/${input.id}` : '/api/cakes';
        const method = isEditing ? 'PATCH' : 'POST';

        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });

        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Could not save cake.' };
        }

        const saved = data.cake as Cake;
        setCakes((prev) =>
          isEditing
            ? prev.map((c) => (c.id === saved.id ? saved : c))
            : [saved, ...prev]
        );
        return { ok: true, cake: saved };
      } catch {
        return { ok: false, error: 'Network error while saving cake.' };
      }
    },
    []
  );

  const deleteCake = useCallback(
    async (id: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch(`/api/cakes/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Could not delete cake.' };
        }
        setCakes((prev) => prev.filter((cake) => cake.id !== id));
        setBag((prev) => prev.filter((item) => item.cakeId !== id));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while deleting cake.' };
      }
    },
    []
  );

  const addInquiry = useCallback(
    async (
      inquiry: Omit<CustomOrderInquiry, 'id' | 'createdAt'>
    ): Promise<{ ok: boolean; inquiry?: CustomOrderInquiry; error?: string }> => {
      try {
        const res = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(inquiry),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Could not submit inquiry.' };
        }
        const created = data.inquiry as CustomOrderInquiry;
        setInquiries((prev) => [created, ...prev]);
        return { ok: true, inquiry: created };
      } catch {
        return { ok: false, error: 'Network error while submitting inquiry.' };
      }
    },
    []
  );

  const signInAdmin = useCallback(
    async (
      email: string,
      password: string,
      keepSignedIn: boolean
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, keepSignedIn }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Unable to sign in.' };
        }
        setAdminUser(data.user as AdminUser);
        setNeedsAdminSetup(false);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while signing in.' };
      }
    },
    []
  );

  const registerAdmin = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      role?: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, role }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Unable to create account.' };
        }
        setAdminUser(data.user as AdminUser);
        setNeedsAdminSetup(false);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error while creating account.' };
      }
    },
    []
  );

  const signOutAdmin = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on sign out
    } finally {
      setAdminUser(null);
      setInquiries([]);
    }
  }, []);

  const publicCakes = useMemo(
    () => cakes.filter((cake) => cake.status !== 'draft'),
    [cakes]
  );

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cakes,
      publicCakes,
      bag,
      bagCount,
      isBagOpen,
      openBag,
      closeBag,
      addToBag,
      updateBagQuantity,
      removeBagItem,
      clearBag,
      refreshCakes,
      saveCake,
      deleteCake,
      inquiries,
      refreshInquiries,
      addInquiry,
      adminUser,
      needsAdminSetup,
      authChecked,
      signInAdmin,
      registerAdmin,
      signOutAdmin,
      hydrated,
      loadingCakes,
    }),
    [
      cakes,
      publicCakes,
      bag,
      bagCount,
      isBagOpen,
      openBag,
      closeBag,
      addToBag,
      updateBagQuantity,
      removeBagItem,
      clearBag,
      refreshCakes,
      saveCake,
      deleteCake,
      inquiries,
      refreshInquiries,
      addInquiry,
      adminUser,
      needsAdminSetup,
      authChecked,
      signInAdmin,
      registerAdmin,
      signOutAdmin,
      hydrated,
      loadingCakes,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
