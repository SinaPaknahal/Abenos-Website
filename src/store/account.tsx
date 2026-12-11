"use client";
/**
 * Account state for the design preview: a mock sign-in that stores the profile in
 * localStorage, plus locally saved orders. No passwords are stored and nothing is
 * sent anywhere. Replace `signIn` / `register` / `placeOrder` with API calls later.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { drop, load, save } from "./persist";
import type { ProformaTemplate } from "@/site/storeControl";

const USER_KEY = "abnoos.user.v1";
const ORDERS_KEY = "abnoos.orders.v1";

export type User = { name: string; email: string; phone: string; company?: string; since: number };
export type OrderLine = { slug: string; name: string; qty: number; price: number };
export type Order = {
  id: string;
  at: number;
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  vat: number;
  total: number;
  status: "review" | "proforma" | "paid" | "shipped";
  address: { province?: string; city: string; line: string; postal: string; receiver: string; phone: string };
  shippingMethod: string;
  payment: string;
  discount?: number;
  buyer?: string;
  taxPercent?: number;
  template?: ProformaTemplate;
};

type AccountApi = {
  ready: boolean;
  user: User | null;
  orders: Order[];
  signIn: (email: string, name?: string) => User;
  register: (u: Omit<User, "since">) => User;
  update: (patch: Partial<Omit<User, "since">>) => void;
  signOut: () => void;
  placeOrder: (o: Omit<Order, "id" | "at" | "status">) => Order;
};

const AccountContext = createContext<AccountApi | null>(null);
export const useAccount = () => {
  const c = useContext(AccountContext);
  if (!c) throw new Error("useAccount outside AccountProvider");
  return c;
};

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(load<User | null>(USER_KEY, null));
    setOrders(load<Order[]>(ORDERS_KEY, []).filter((order) => order.status !== "proforma" && order.payment !== "proforma"));
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    if (user) save(USER_KEY, user);
    else drop(USER_KEY);
  }, [user, ready]);
  useEffect(() => {
    if (ready) save(ORDERS_KEY, orders);
  }, [orders, ready]);

  const signIn = useCallback((email: string, name?: string) => {
    const prev = load<User | null>(USER_KEY, null);
    const u: User = prev && prev.email === email ? prev : { name: name || email.split("@")[0], email, phone: "", since: Date.now() };
    setUser(u);
    return u;
  }, []);
  const register = useCallback((u: Omit<User, "since">) => {
    const nu = { ...u, since: Date.now() };
    setUser(nu);
    return nu;
  }, []);
  const update = useCallback((patch: Partial<Omit<User, "since">>) => setUser((u) => (u ? { ...u, ...patch } : u)), []);
  const signOut = useCallback(() => setUser(null), []);
  const placeOrder = useCallback((o: Omit<Order, "id" | "at" | "status">) => {
    const order: Order = { ...o, id: `AB-${String(Date.now()).slice(-6)}`, at: Date.now(), status: "review" };
    setOrders((os) => [order, ...os]);
    return order;
  }, []);

  const api = useMemo<AccountApi>(() => ({ ready, user, orders, signIn, register, update, signOut, placeOrder }), [ready, user, orders, signIn, register, update, signOut, placeOrder]);
  return <AccountContext.Provider value={api}>{children}</AccountContext.Provider>;
}

export const ORDER_STATUS: Record<Order["status"], string> = {
  review: "در حال بررسی",
  proforma: "صدور پیش‌فاکتور",
  paid: "پرداخت‌شده",
  shipped: "ارسال‌شده",
};
