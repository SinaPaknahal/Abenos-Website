"use client";

import { useEffect, useRef } from "react";
import { useNotification } from "@/components/Notifications";
import { useSiteLanguage } from "@/lib/site-language";
import { useCatalogue } from "@/site/catalogue";
import { useNav } from "@/lib/nav";
import { useCart } from "@/store/cart";

export function CartFlash() {
  const { t } = useSiteLanguage();
  const { flash } = useCart();
  const { path } = useNav();
  const products = useCatalogue();
  const notify = useNotification();
  const last = useRef<typeof flash>(null);
  useEffect(() => {
    if (!flash || last.current === flash) return;
    last.current = flash;
    if (path.startsWith("/cart")) return;
    const product = products.find(({ slug }) => slug === flash.slug);
    if (!product) return;
    notify({
      key: "cart-add-" + flash.slug,
      tone: "success",
      message: t("به سبد خرید اضافه شد") + " · " + t(product.name),
      link: { href: "/cart/", label: t("مشاهده سبد خرید") },
    });
  }, [flash, path, products, notify, t]);
  return null;
}
