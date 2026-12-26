import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { useToast } from "@/components/ui/Toast";
import { ZoomLink } from "@/components/ui/ZoomLink";
import { PRODUCTS, discountPct, type Product } from "@/lib/catalog";
import { impact } from "@/lib/haptics";
import { useT } from "@/lib/i18n";
import { money } from "@/lib/pricing";
import { actions, stockOf, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

import { ProductArt } from "./ProductArt";
import { Icon, Price, Spec } from "./ui";

/** Adds one to the cart and says so, with the way to the cart beside it. */
export function useAddToCart() {
  const t = useT();
  const toast = useToast();
  return (id: string, variant = 0) => {
    if (!actions.add(id, variant)) {
      toast.show({ message: t("maxStock"), symbol: "exclamationmark.triangle" });
      return false;
    }
    impact();
    toast.show({ message: t("added"), symbol: "cart", action: { label: t("open"), onPress: () => router.navigate("/cart") } });
    return true;
  };
}

export function BadgeTag({ p }: { p: Product }) {
  const t = useT();
  const pct = discountPct(p);
  const badge = p.badges.includes("premium") ? "premium" : pct ? "sale" : p.badges[0];
  if (!badge) return null;
  return (
    <View className={cn("self-start rounded-full px-[10px] py-[3px]", badge === "premium" ? "bg-gold" : badge === "sale" ? "bg-brand" : "bg-secondary")}>
      <Text className={cn("text-[13px] font-bold leading-[18px]", badge === "premium" ? "text-background" : badge === "sale" ? "text-white" : "text-foreground")}>
        {badge === "sale" ? `−${pct}%` : t(`b.${badge}`)}
      </Text>
    </View>
  );
}

export function ProductCard({ p, width }: { p: Product; width: number }) {
  const t = useT();
  const currency = useStore((s) => s.currency);
  const fav = useStore((s) => s.favorites.includes(p.id));
  const left = useStore((s) => stockOf(p.id, s.sold));
  const add = useAddToCart();
  const mirror = PRODUCTS.indexOf(p) % 2 === 1;

  return (
    <View style={{ width }}>
      <ZoomLink href={{ pathname: "/product/[id]", params: { id: p.id } }} accessibilityLabel={`${p.brand} ${p.name}, ${money(p.price, currency)}`}>
        <View className="overflow-hidden rounded-card border-hairline border-border bg-card" style={{ width, height: width }}>
          <ProductArt cat={p.cat} mirror={mirror} style={{ opacity: left ? 1 : 0.4 }} />
          <View className="absolute left-[8px] top-[8px]">
            <BadgeTag p={p} />
          </View>
        </View>
        <View className="gap-inline pt-stack">
          <Text numberOfLines={2} className="min-h-[40px] text-[15px] font-semibold leading-[20px] text-foreground">
            {p.brand} {p.name}
          </Text>
          <Spec numberOfLines={1}>{p.specs.slice(0, 2).join(" · ")}</Spec>
          <Price usd={p.price} />
          <Text className="min-h-[18px] text-[13px] leading-[18px] text-muted-foreground" style={{ textDecorationLine: p.old ? "line-through" : "none" }}>
            {p.old ? money(p.old, currency) : left ? "" : t("soldOut")}
          </Text>
        </View>
      </ZoomLink>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(fav ? "favRemove" : "favAdd")}
        onPress={() => actions.toggleFavorite(p.id)}
        className="absolute right-0 top-0 h-[44px] w-[44px] items-center justify-center active:opacity-60"
      >
        <Icon name={fav ? "heart.fill" : "heart"} size={20} color={fav ? "primary" : "mutedForeground"} />
      </Pressable>
      {left ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t("addToCart")}: ${p.name}`}
          onPress={() => add(p.id)}
          style={{ top: width - 52 }}
          className="absolute right-[8px] h-[44px] w-[44px] items-center justify-center rounded-full bg-brand active:bg-brand-pressed"
        >
          <Icon name="plus" size={22} color="primaryForeground" />
        </Pressable>
      ) : null}
    </View>
  );
}
