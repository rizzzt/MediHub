"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  INITIAL_GROUPS,
  INITIAL_QUOTES,
  DEMO_USERS,
  PHARMACIES,
  PATIENT_DEMO_ID,
  PHARMACY_DEMO_ID,
  ADMIN_DEMO_ID,
} from "./mock-data";
import { getProducts } from "./services/products";
import {
  getPurchaseGroups,
  createPurchaseGroup,
  getGroupMembers,
  joinGroup as joinSupabaseGroup,
  leaveGroup as leaveSupabaseGroup,
  updateGroupStatus as updateSupabaseGroupStatus,
} from "./services/groups";
import { getQuotes, createQuote as createSupabaseQuote } from "./services/quotes";
import { getOrders, createOrder as createSupabaseOrder } from "./services/orders";
import {
  getPrescriptions,
  uploadPrescription as uploadSupabasePrescription,
  createPrescriptionRecord,
  updatePrescriptionStatus as updateSupabasePrescriptionStatus,
  deletePrescriptionsForMember,
} from "./services/prescriptions";
import type {
  ConfirmedOrder,
  DemoUser,
  GroupMember,
  GroupStatus,
  OrderStatus,
  Product,
  Prescription,
  PrescriptionStatus,
  PurchaseGroup,
  Quote,
} from "./types";

const LS_SESSION = "medihub_session";
const LS_GROUPS = "medihub_groups";
const LS_QUOTES = "medihub_quotes";
const LS_ORDERS = "medihub_orders";
const LS_PRESCRIPTIONS = "medihub_prescriptions";
const LS_MEMBERS = "medihub_members";
const LS_PHARMACY_VERIFICATIONS = "medihub_pharmacy_verifications";

function loadLS<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveLS<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

function getDefaultPharmacyVerifications() {
  const defaults: Record<string, "pendiente" | "verificada" | "suspendida"> = {};
  PHARMACIES.forEach((p) => {
    defaults[p.id] = p.verificationStatus;
  });
  return defaults;
}

function normalizeDemoUser(user: DemoUser | null) {
  if (!user) return null;
  const byId = DEMO_USERS.find((demoUser) => demoUser.id === user.id);
  if (byId) return byId;
  const byEmail = DEMO_USERS.find((demoUser) => demoUser.email === user.email);
  if (byEmail) return byEmail;
  if (user.id === "u1") return DEMO_USERS.find((demoUser) => demoUser.id === PATIENT_DEMO_ID) ?? user;
  if (user.id === "u2") return DEMO_USERS.find((demoUser) => demoUser.id === PHARMACY_DEMO_ID) ?? user;
  if (user.id === "u3") return DEMO_USERS.find((demoUser) => demoUser.id === ADMIN_DEMO_ID) ?? user;
  return user;
}

function formatError(error: unknown) {
  if (!error || typeof error !== "object") return error;
  const record = error as Record<string, unknown>;
  return {
    message: record.message,
    code: record.code,
    details: record.details,
    hint: record.hint,
    status: record.status,
    name: record.name,
  };
}

interface StoreState {
  // auth
  currentUser: DemoUser | null;
  login: (userId: string) => void;
  logout: () => void;

  // data
  groups: PurchaseGroup[];
  products: Product[];
  quotes: Quote[];
  orders: ConfirmedOrder[];
  prescriptions: Prescription[];
  members: GroupMember[];

  // actions
  joinGroup: (groupId: string, qty: number, prescriptionId?: string) => Promise<void>;
  leaveGroup: (groupId: string) => Promise<void>;
  addQuote: (q: Omit<Quote, "id">) => Promise<void>;
  confirmOrder: (order: Omit<ConfirmedOrder, "id" | "createdAt">) => Promise<ConfirmedOrder>;
  addPrescription: (p: Omit<Prescription, "id" | "uploadedAt" | "status">) => Prescription;
  uploadPrescription: (file: File, userId: string, groupId: string, productName: string) => Promise<Prescription>;
  updatePrescriptionStatus: (id: string, status: PrescriptionStatus, comment?: string) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  createGroupFromProduct: (
    productName: string,
    presentation: string,
    requiresPrescription: boolean,
  ) => string;

  // simulations
  simulateUsers: () => void;
  simulateGoalReached: (groupId: string) => void;
  simulatePharmacyQuote: (groupId?: string) => void;
  simulatePrescriptionApproval: () => void;
  simulateConfirmedPurchase: () => void;
  resetDemo: () => void;
  runFullDemo: (onStep: (step: number, label: string) => void) => Promise<void>;

  updateGroupStatus: (id: string, status: GroupStatus) => void;
  updatePharmacyVerification: (
    pharmacyId: string,
    status: "pendiente" | "verificada" | "suspendida",
  ) => void;
  pharmacyVerifications: Record<string, "pendiente" | "verificada" | "suspendida">;
}

const StoreCtx = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [localStorageReady, setLocalStorageReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [groups, setGroups] = useState<PurchaseGroup[]>(INITIAL_GROUPS);
  const [products, setProducts] = useState<Product[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>(INITIAL_QUOTES);
  const [orders, setOrders] = useState<ConfirmedOrder[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [pharmacyVerifications, setPharmacyVerifications] = useState<
    Record<string, "pendiente" | "verificada" | "suspendida">
  >(() => getDefaultPharmacyVerifications());

  useEffect(() => {
    let cancelled = false;

    async function loadSupabaseData() {
      const [
        productsResult,
        groupsResult,
        membersResult,
        quotesResult,
        ordersResult,
        prescriptionsResult,
      ] =
        await Promise.allSettled([
          getProducts(),
          getPurchaseGroups(),
          getGroupMembers(),
          getQuotes(),
          getOrders(),
          getPrescriptions(),
        ]);

      if (cancelled) return;

      if (productsResult.status === "fulfilled") {
        console.log("Supabase conectado: products cargados");
        setProducts(productsResult.value);
      }
      if (groupsResult.status === "fulfilled" && groupsResult.value.length > 0) {
        console.log("Supabase conectado: groups cargados");
        setGroups(groupsResult.value);
      }
      if (membersResult.status === "fulfilled") {
        setMembers(membersResult.value);
      }
      if (quotesResult.status === "fulfilled" && quotesResult.value.length > 0) {
        setQuotes(quotesResult.value);
      }
      if (ordersResult.status === "fulfilled" && ordersResult.value.length > 0) {
        setOrders(ordersResult.value);
      }
      if (prescriptionsResult.status === "fulfilled" && prescriptionsResult.value.length > 0) {
        setPrescriptions(prescriptionsResult.value);
      }

      const failed = [
        productsResult,
        groupsResult,
        membersResult,
        quotesResult,
        ordersResult,
        prescriptionsResult,
      ].filter((result) => result.status === "rejected");

      if (failed.length > 0) {
        console.log("Fallback local activo");
        console.warn("Supabase unavailable; using local demo data.", failed);
      }
    }

    loadSupabaseData();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setCurrentUser(normalizeDemoUser(loadLS<DemoUser | null>(LS_SESSION, null)));
    setGroups(loadLS(LS_GROUPS, INITIAL_GROUPS));
    setQuotes(loadLS(LS_QUOTES, INITIAL_QUOTES));
    setOrders(loadLS(LS_ORDERS, []));
    setPrescriptions(loadLS(LS_PRESCRIPTIONS, []));
    setMembers(loadLS(LS_MEMBERS, []));
    setPharmacyVerifications(loadLS(LS_PHARMACY_VERIFICATIONS, getDefaultPharmacyVerifications()));
    setLocalStorageReady(true);
  }, []);

  // Persist to localStorage
  useEffect(() => { if (localStorageReady) saveLS(LS_SESSION, currentUser); }, [currentUser, localStorageReady]);
  useEffect(() => { if (localStorageReady) saveLS(LS_GROUPS, groups); }, [groups, localStorageReady]);
  useEffect(() => { if (localStorageReady) saveLS(LS_QUOTES, quotes); }, [quotes, localStorageReady]);
  useEffect(() => { if (localStorageReady) saveLS(LS_ORDERS, orders); }, [orders, localStorageReady]);
  useEffect(() => { if (localStorageReady) saveLS(LS_PRESCRIPTIONS, prescriptions); }, [prescriptions, localStorageReady]);
  useEffect(() => { if (localStorageReady) saveLS(LS_MEMBERS, members); }, [members, localStorageReady]);
  useEffect(() => {
    if (localStorageReady) saveLS(LS_PHARMACY_VERIFICATIONS, pharmacyVerifications);
  }, [pharmacyVerifications, localStorageReady]);

  const login = useCallback((userId: string) => {
    const user = DEMO_USERS.find((u) => u.id === userId) ?? normalizeDemoUser({ id: userId } as DemoUser);
    if (user) setCurrentUser(user);
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const joinGroup = useCallback(
    async (groupId: string, qty: number, prescriptionId?: string) => {
      const userId = currentUser?.id ?? PATIENT_DEMO_ID;

      try {
        const { group, member } = await joinSupabaseGroup({ userId, groupId, quantity: qty, prescriptionId });
        setGroups((prev) => prev.map((g) => (g.id === group.id ? group : g)));
        setMembers((prev) => {
          const exists = prev.some((m) => m.userId === userId && m.groupId === groupId);
          if (exists) {
            return prev.map((m) =>
              m.userId === userId && m.groupId === groupId ? member : m,
            );
          }
          return [...prev, member];
        });
      } catch (error) {
        console.error("joinGroup failed", formatError(error));
        throw error;
      }
    },
    [currentUser],
  );

  const leaveGroup = useCallback(
    async (groupId: string) => {
      const userId = currentUser?.id ?? PATIENT_DEMO_ID;
      const existingMember = members.find((m) => m.userId === userId && m.groupId === groupId);
      if (!existingMember) return;
      const removedPrescriptions = prescriptions.filter((p) => p.userId === userId && p.groupId === groupId);
      const removedPendingCount = removedPrescriptions.filter((p) => p.status === "pendiente_revision").length;

      setMembers((prev) => prev.filter((m) => !(m.userId === userId && m.groupId === groupId)));
      setPrescriptions((prev) => prev.filter((p) => !(p.userId === userId && p.groupId === groupId)));
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g;
          const currentQuantity = Math.max(0, g.currentQuantity - existingMember.quantity);
          const usersCount = Math.max(0, (g.usersCount ?? 1) - 1);
          const prescriptionsPending = Math.max(0, (g.prescriptionsPending ?? 0) - removedPendingCount);
          const status =
            g.status === "meta_alcanzada" && currentQuantity < g.targetQuantity ? "abierto" : g.status;
          return { ...g, currentQuantity, usersCount, prescriptionsPending, status };
        }),
      );

      try {
        const [updatedGroup] = await Promise.all([
          leaveSupabaseGroup({ userId, groupId }),
          deletePrescriptionsForMember(userId, groupId),
        ]);
        setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));
      } catch (error) {
        console.warn("leaveGroup Supabase sync failed; keeping local state.", formatError(error));
      }
    },
    [currentUser?.id, members, prescriptions],
  );

  const addQuote = useCallback(async (q: Omit<Quote, "id">) => {
    try {
      const savedQuote = await createSupabaseQuote(q, currentUser?.id);
      setQuotes((prev) => [...prev, savedQuote]);
      setGroups((prev) =>
        prev.map((g) =>
          g.id === q.groupId && g.status !== "compra_confirmada"
            ? { ...g, status: "oferta_encontrada", groupPrice: savedQuote.groupPrice }
            : g,
        ),
      );
    } catch (error) {
      console.error("createQuote failed", formatError(error));
      throw error;
    }
  }, [currentUser?.id]);

  const confirmOrder = useCallback(
    async (order: Omit<ConfirmedOrder, "id" | "createdAt">) => {
      try {
        const savedOrder = await createSupabaseOrder(order);
        setOrders((prev) => [savedOrder, ...prev]);
        setGroups((prev) =>
          prev.map((g) => (g.id === order.groupId ? { ...g, status: "compra_confirmada" } : g)),
        );
        return savedOrder;
      } catch (error) {
        console.error("createOrder failed", formatError(error));
        throw error;
      }
    },
    [],
  );

  const addPrescription = useCallback(
    (p: Omit<Prescription, "id" | "uploadedAt" | "status">) => {
      const newPrescription: Prescription = {
        ...p,
        id: `rx${Date.now()}`,
        uploadedAt: Date.now(),
        status: "pendiente_revision",
      };
      setPrescriptions((prev) => [newPrescription, ...prev]);
      setGroups((prev) =>
        prev.map((g) =>
          g.id === p.groupId
            ? { ...g, prescriptionsPending: (g.prescriptionsPending ?? 0) + 1 }
            : g,
        ),
      );

      void createPrescriptionRecord(p)
        .then((savedPrescription) => {
          setPrescriptions((prev) =>
            prev.map((rx) => (rx.id === newPrescription.id ? savedPrescription : rx)),
          );
        })
        .catch((error) => {
          console.warn("Supabase prescription record failed; keeping local prescription.", error);
        });

      return newPrescription;
    },
    [],
  );

  const uploadPrescription = useCallback(
    async (file: File, userId: string, groupId: string, productName: string) => {
      try {
        const savedPrescription = await uploadSupabasePrescription(file, userId, groupId, productName);
        setPrescriptions((prev) => [savedPrescription, ...prev]);
        setGroups((prev) =>
          prev.map((g) =>
            g.id === groupId
              ? { ...g, prescriptionsPending: (g.prescriptionsPending ?? 0) + 1 }
              : g,
          ),
        );
        return savedPrescription;
      } catch (error) {
        console.error("uploadPrescription failed", formatError(error));
        throw error;
      }
    },
    [],
  );

  const updatePrescriptionStatus = useCallback(
    (id: string, status: PrescriptionStatus, comment?: string) => {
      setPrescriptions((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, status, pharmacyComment: comment ?? p.pharmacyComment, reviewedAt: Date.now() }
            : p,
        ),
      );
      if (status === "aprobada") {
        setOrders((prev) =>
          prev.map((o) =>
            o.prescriptionId === id ? { ...o, status: "preparacion" as OrderStatus } : o,
          ),
        );
      }
      if (status === "rechazada") {
        setOrders((prev) =>
          prev.map((o) =>
            o.prescriptionId === id ? { ...o, status: "validacion_farmacia" as OrderStatus } : o,
          ),
        );
      }

      void updateSupabasePrescriptionStatus(id, status, comment).catch((error) => {
        console.error("reviewPrescription failed", formatError(error));
      });
    },
    [],
  );

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  }, []);

  const updateGroupStatus = useCallback((id: string, status: GroupStatus) => {
    setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, status } : g)));
    void updateSupabaseGroupStatus(id, status).catch((error) => {
      console.warn("Supabase updateGroupStatus failed; keeping local state.", error);
    });
  }, []);

  const updatePharmacyVerification = useCallback(
    (pharmacyId: string, status: "pendiente" | "verificada" | "suspendida") => {
      setPharmacyVerifications((prev) => ({ ...prev, [pharmacyId]: status }));
    },
    [],
  );

  const createGroupFromProduct = useCallback(
    (productName: string, presentation: string, requiresPrescription: boolean) => {
      const id = `g${Date.now()}`;
      const individualPrice = 30 + Math.round(Math.random() * 40);
      const groupPrice = +(individualPrice * 0.82).toFixed(2);
      setGroups((prev) => [
        {
          id,
          productName,
          presentation,
          city: "Lima",
          currentQuantity: 1,
          targetQuantity: 25,
          usersCount: 1,
          unitLabel: "unidad",
          individualPrice,
          groupPrice,
          hasEstimatedPrice: true,
          status: "abierto",
          timeRemaining: "3d",
          requiresPrescription,
          prescriptionsPending: 0,
        },
        ...prev,
      ]);

      void createPurchaseGroup({
        productName,
        presentation,
        requiresPrescription,
        city: "Lima",
        currentQuantity: 1,
        targetQuantity: 25,
        individualPrice,
        groupPrice,
      }).catch((error) => {
        console.warn("Supabase createPurchaseGroup failed; keeping local group.", error);
      });

      return id;
    },
    [],
  );

  const simulateUsers = useCallback(() => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.status !== "abierto" && g.status !== "meta_alcanzada") return g;
        const add = Math.floor(Math.random() * 5) + 2;
        const newQty = g.currentQuantity + add;
        const status =
          g.status === "abierto" && newQty >= g.targetQuantity ? "meta_alcanzada" : g.status;
        return { ...g, currentQuantity: newQty, status };
      }),
    );
  }, []);

  const simulateGoalReached = useCallback((groupId: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, currentQuantity: g.targetQuantity, status: "meta_alcanzada" }
          : g,
      ),
    );
  }, []);

  const simulatePharmacyQuote = useCallback(
    (groupId?: string) => {
      const target = groupId
        ? groups.find((g) => g.id === groupId)
        : groups.find((g) => g.status === "meta_alcanzada" || g.status === "cotizando");
      if (!target) return;
      const pharmacy = PHARMACIES[Math.floor(Math.random() * PHARMACIES.length)];
      addQuote({
        groupId: target.id,
        pharmacyId: pharmacy.id,
        individualPrice: target.individualPrice,
        groupPrice: +(target.groupPrice * (0.88 + Math.random() * 0.15)).toFixed(2),
        stock: 20 + Math.floor(Math.random() * 80),
        deliveryHours: [12, 24, 48][Math.floor(Math.random() * 3)],
        delivery: Math.random() > 0.3,
        comment: "Cotización generada en modo demo.",
      });
    },
    [groups, addQuote],
  );

  const simulatePrescriptionApproval = useCallback(() => {
    const pending = prescriptions.find((p) => p.status === "pendiente_revision");
    if (pending) {
      updatePrescriptionStatus(pending.id, "aprobada", "Receta revisada y aprobada por farmacéutico.");
    }
  }, [prescriptions, updatePrescriptionStatus]);

  const simulateConfirmedPurchase = useCallback(() => {
    const group = groups.find(
      (g) => g.status === "oferta_encontrada" || g.status === "compra_confirmada",
    );
    if (!group) return;
    const groupQuotes = quotes.filter((q) => q.groupId === group.id);
    if (groupQuotes.length === 0) return;
    const best = groupQuotes[0];
    const pharmacy = PHARMACIES.find((p) => p.id === best.pharmacyId);
    confirmOrder({
      groupId: group.id,
      userId: PATIENT_DEMO_ID,
      productName: group.productName,
      pharmacyName: pharmacy?.name ?? "Farmacia demo",
      quantity: 2,
      finalUnitPrice: best.groupPrice,
      individualPrice: best.individualPrice,
      status: "oferta_aceptada",
      requiresPrescription: group.requiresPrescription,
      estimatedDelivery: "3-5 días hábiles",
    });
  }, [groups, quotes, confirmOrder]);

  const resetDemo = useCallback(() => {
    setGroups(INITIAL_GROUPS);
    setQuotes(INITIAL_QUOTES);
    setOrders([]);
    setPrescriptions([]);
    setMembers([]);
    setCurrentUser(null);
    const defaults: Record<string, "pendiente" | "verificada" | "suspendida"> = {};
    PHARMACIES.forEach((p) => {
      defaults[p.id] = p.verificationStatus;
    });
    setPharmacyVerifications(defaults);
  }, []);

  const runFullDemo = useCallback(
    async (onStep: (step: number, label: string) => void) => {
      const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

      // Reset first
      setGroups(INITIAL_GROUPS);
      setQuotes(INITIAL_QUOTES);
      setOrders([]);
      setPrescriptions([]);
      setMembers([]);

      onStep(0, "Iniciando demo...");
      await delay(600);

      // Step 1: Login as patient
      onStep(1, "Cambiando a cuenta paciente Ana Rodríguez");
      await delay(1000);

      // Step 2: Simulate search (just show the group)
      onStep(2, "Buscando: metformina de 850");
      await delay(900);

      // Step 3: Product match
      onStep(3, "Producto detectado: Metformina 850mg Tabletas — requiere receta");
      await delay(1000);

      // Step 4: Upload prescription demo
      onStep(4, "Usuario sube receta demo");
      const rx = {
        id: `rx_demo_${Date.now()}`,
        userId: PATIENT_DEMO_ID,
        groupId: "g1",
        productName: "Metformina 850mg",
        fileName: "receta_ana_rodriguez.pdf",
        fileSize: 512000,
        uploadedAt: Date.now(),
        status: "pendiente_revision" as const,
      };
      setPrescriptions((prev) => [rx, ...prev]);
      await delay(800);

      // Step 5: Join group
      onStep(5, "Usuario se une al grupo de Metformina");
      setGroups((prev) =>
        prev.map((g) =>
          g.id === "g1"
            ? { ...g, currentQuantity: g.currentQuantity + 1 }
            : g,
        ),
      );
      setMembers((prev) => [
        ...prev,
        { userId: PATIENT_DEMO_ID, groupId: "g1", quantity: 2, prescriptionId: rx.id, validatedQuantity: false },
      ]);
      await delay(800);

      // Step 6: Simulate more users — reach goal
      onStep(6, "Más usuarios se suman — grupo alcanza la meta");
      setGroups((prev) =>
        prev.map((g) =>
          g.id === "g1"
            ? { ...g, currentQuantity: g.targetQuantity, status: "meta_alcanzada" }
            : g,
        ),
      );
      await delay(1000);

      // Step 7: Switch to pharmacy
      onStep(7, "Cambiando a cuenta Farmacia SaludPlus");
      await delay(900);

      // Step 8: Pharmacy sends quote
      onStep(8, "Farmacia envía cotización para Metformina");
      const quoteId = `q_demo_${Date.now()}`;
      const newQuote: Quote = {
        id: quoteId,
        groupId: "g1",
        pharmacyId: PHARMACY_DEMO_ID,
        individualPrice: 24.0,
        groupPrice: 18.5,
        stock: 60,
        deliveryHours: 24,
        delivery: true,
        comment: "Stock listo para entrega inmediata. Incluye validación farmacéutica.",
      };
      setQuotes((prev) => [...prev, newQuote]);
      setGroups((prev) =>
        prev.map((g) => (g.id === "g1" ? { ...g, status: "oferta_encontrada" } : g)),
      );
      await delay(1000);

      // Step 9: Score calculated (visual only)
      onStep(9, "Score calculado — oferta seleccionada como mejor");
      await delay(800);

      // Step 10: Switch back to patient
      onStep(10, "Cambiando a cuenta paciente Ana Rodríguez");
      await delay(800);

      // Step 11: Patient confirms purchase
      onStep(11, "Ana confirma compra grupal");
      const newOrder: ConfirmedOrder = {
        id: `o_demo_${Date.now()}`,
        groupId: "g1",
        userId: PATIENT_DEMO_ID,
        productName: "Metformina 850mg",
        pharmacyName: "Farmacia SaludPlus",
        quantity: 2,
        finalUnitPrice: 18.5,
        individualPrice: 24.0,
        status: "oferta_aceptada",
        prescriptionId: rx.id,
        requiresPrescription: true,
        estimatedDelivery: "3-5 días hábiles",
        createdAt: Date.now(),
      };
      setOrders((prev) => [newOrder, ...prev]);
      setGroups((prev) =>
        prev.map((g) => (g.id === "g1" ? { ...g, status: "compra_confirmada" } : g)),
      );
      await delay(1000);

      // Step 12: Pharmacy approves prescription
      onStep(12, "Farmacia aprueba receta de Ana");
      setPrescriptions((prev) =>
        prev.map((p) =>
          p.id === rx.id
            ? { ...p, status: "aprobada", pharmacyComment: "Receta válida. Aprobada por farmacéutico.", reviewedAt: Date.now() }
            : p,
        ),
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === newOrder.id ? { ...o, status: "validacion_farmacia" } : o,
        ),
      );
      await delay(1000);

      // Step 13: Order in preparation
      onStep(13, "Pedido en preparación — Compra confirmada exitosamente");
      setOrders((prev) =>
        prev.map((o) => (o.id === newOrder.id ? { ...o, status: "preparacion" } : o)),
      );
      await delay(600);

      onStep(14, "Demo completada exitosamente");
    },
    [],
  );

  const value = useMemo(
    () => ({
      currentUser,
      login,
      logout,
      groups,
      products,
      quotes,
      orders,
      prescriptions,
      members,
      joinGroup,
      leaveGroup,
      addQuote,
      confirmOrder,
      addPrescription,
      uploadPrescription,
      updatePrescriptionStatus,
      updateOrderStatus,
      createGroupFromProduct,
      simulateUsers,
      simulateGoalReached,
      simulatePharmacyQuote,
      simulatePrescriptionApproval,
      simulateConfirmedPurchase,
      resetDemo,
      runFullDemo,
      updateGroupStatus,
      updatePharmacyVerification,
      pharmacyVerifications,
    }),
    [
      currentUser, login, logout, groups, products, quotes, orders, prescriptions, members,
      joinGroup, leaveGroup, addQuote, confirmOrder, addPrescription, uploadPrescription, updatePrescriptionStatus,
      updateOrderStatus, createGroupFromProduct, simulateUsers, simulateGoalReached,
      simulatePharmacyQuote, simulatePrescriptionApproval, simulateConfirmedPurchase,
      resetDemo, runFullDemo, updateGroupStatus, updatePharmacyVerification, pharmacyVerifications,
    ],
  );

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
