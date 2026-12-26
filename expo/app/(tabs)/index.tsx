import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import Animated from "react-native-reanimated";

import { Countdown } from "@/components/native";
import { Logo } from "@/components/shop/Logo";
import { ProductArt } from "@/components/shop/ProductArt";
import { ProductCard, useAddToCart } from "@/components/shop/ProductCard";
import { Icon, IconButton, Price, PrimaryButton, SectionHead, Spec, T, useTabInsets } from "@/components/shop/ui";
import { Shelf } from "@/components/ui/Shelf";
import { ZoomLink } from "@/components/ui/ZoomLink";
import { CATEGORIES, PRODUCTS, PURPOSES, discountPct, product, type Purpose } from "@/lib/catalog";
import { useT } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { useEntrance } from "@/lib/motion";
import { money } from "@/lib/pricing";
import { actions, stockOf, useStore, type Filter } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";
import type { SFSymbol } from "expo-symbols";

const CARD = 156;
const purposeIcon: Record<Purpose, SFSymbol> = { gaming: "gamecontroller", study: "graduationcap", design: "paintpalette", programming: "keyboard", office: "briefcase" };
const perks: [SFSymbol, string][] = [["shield", "adv.warranty"], ["shippingbox", "adv.delivery"], ["message", "adv.support"], ["arrow.uturn.backward", "adv.returns"]];

function endOfToday() {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
}

export default function ShopScreen() {
  const t = useT();
  const c = useThemeColors();
  const pad = useTabInsets();
  const { width } = useWindowDimensions();
  const currency = useStore((s) => s.currency);
  const sold = useStore((s) => s.sold);
  const add = useAddToCart();
  const enter = useEntrance("shop");
  const ends = useMemo(endOfToday, []);

  const hero = product("g1")!;
  const heroLeft = stockOf(hero.id, sold);
  const deals = PRODUCTS.filter((p) => p.old && p.id !== hero.id).sort((a, b) => discountPct(b) - discountPct(a));
  const hits = PRODUCTS.filter((p) => p.badges.includes("hit") && !p.old);
  const fresh = PRODUCTS.filter((p) => p.badges.includes("new"));
  const browse = (patch: Partial<Filter>) => {
    actions.browse(patch);
    router.navigate("/catalog");
  };
  const shelf = (data: typeof PRODUCTS) => (
    <Shelf data={data} keyExtractor={(p) => p.id} itemWidth={CARD} inset={16} renderItem={(p) => <ProductCard p={p} width={CARD} />} />
  );

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingBottom: pad.bottom }} showsVerticalScrollIndicator={false}>
      {/* Today's deal leads, on the ground itself under the brand's light. */}
      <View>
        <LinearGradient colors={[c.glow, c.background]} style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }} />
        <View style={[readable, { paddingTop: pad.top + 8 }]} className="px-inset pb-inset">
          <View className="min-h-[44px] flex-row items-center justify-between">
            <View className="flex-row items-center gap-stack">
              <Logo size={26} />
              <Text className="font-display text-[15px] leading-[20px] text-foreground" style={{ letterSpacing: 1.5 }}>UPG</Text>
            </View>
            <IconButton name="magnifyingglass" label={t("search")} onPress={() => browse({})} />
          </View>

          <Animated.View entering={enter(0)}>
            <ZoomLink href={{ pathname: "/product/[id]", params: { id: hero.id } }} accessibilityLabel={`${t("flash")}: ${hero.brand} ${hero.name}`}>
              <View className="items-center">
                <ProductArt cat={hero.cat} style={{ width: Math.min(width - 96, 300) }} />
              </View>
              <View className="flex-row items-center gap-stack">
                <View className="rounded-full bg-brand px-[10px] py-[3px]">
                  <Text className="text-[13px] font-bold leading-[18px] text-white">{t("flash")} −{discountPct(hero)}%</Text>
                </View>
                <T v="cap">{t("endsIn")}</T>
                <Countdown to={ends} size={15} weight="bold" />
              </View>
              <T v="title" className="mt-stack">{hero.brand} {hero.name}</T>
              <Spec className="mt-inline">{hero.specs.slice(0, 3).join(" · ")}</Spec>
              <View className="mt-item flex-row items-baseline gap-item">
                <Price usd={hero.price} size={28} />
                <Text className="text-[15px] leading-[20px] text-muted-foreground" style={{ textDecorationLine: "line-through" }}>{money(hero.old ?? 0, currency)}</Text>
              </View>
            </ZoomLink>
            <PrimaryButton className="mt-inset" label={heroLeft ? t("addToCart") : t("soldOut")} disabled={!heroLeft} onPress={() => add(hero.id)} />
          </Animated.View>
        </View>
      </View>

      <View style={readable} className="gap-group pt-inset">
        <Animated.View entering={enter(1)}>
          <SectionHead title={t("deals")} action={t("seeAll")} onAction={() => browse({ sort: "discount" })} />
          {shelf(deals)}
        </Animated.View>

        <View>
          <SectionHead title={t("categories")} action={t("seeAll")} onAction={() => browse({})} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
            {CATEGORIES.map((cat) => (
              <Pressable key={cat} accessibilityRole="button" accessibilityLabel={t(`c.${cat}`)} onPress={() => browse({ cat })} className="w-[88px] items-center gap-stack active:opacity-70">
                <View className="h-[88px] w-[88px] items-center justify-center rounded-card border-hairline border-border bg-card p-[8px]">
                  <ProductArt cat={cat} />
                </View>
                <Text numberOfLines={2} className="text-center text-[13px] leading-[18px] text-foreground">{t(`c.${cat}`)}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View>
          <SectionHead title={t("bestSellers")} action={t("seeAll")} onAction={() => browse({ sort: "popular" })} />
          {shelf(hits)}
        </View>

        <View>
          <SectionHead title={t("byPurpose")} />
          <View className="flex-row flex-wrap gap-stack px-inset">
            {PURPOSES.map((p) => (
              <Pressable key={p} accessibilityRole="button" onPress={() => browse({ purpose: p })} className="min-h-[48px] flex-row items-center gap-stack rounded-control bg-secondary px-inset active:opacity-70">
                <Icon name={purposeIcon[p]} size={20} color="primary" />
                <Text className="text-[15px] font-medium leading-[20px] text-foreground">{t(`p.${p}`)}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable accessibilityRole="button" onPress={() => router.navigate("/builder")} className="mx-inset flex-row items-center gap-item rounded-card border-hairline border-border bg-card p-inset active:opacity-80">
          <View className="h-[72px] w-[72px]">
            <ProductArt cat="motherboard" />
          </View>
          <View className="flex-1 gap-inline">
            <T v="section">{t("builderTitle")}</T>
            <T v="cap">{t("builderSub")}</T>
          </View>
          <Icon name="chevron.right" size={18} color="mutedForeground" />
        </Pressable>

        <View>
          <SectionHead title={t("newArrivals")} action={t("seeAll")} onAction={() => browse({ sort: "new" })} />
          {shelf(fresh)}
        </View>

        <View className="flex-row flex-wrap px-inset">
          {perks.map(([icon, key]) => (
            <View key={key} className="min-h-[44px] w-1/2 flex-row items-center gap-stack pr-stack">
              <Icon name={icon} size={18} color="mutedForeground" />
              <T v="cap" className="flex-1">{t(key)}</T>
            </View>
          ))}
        </View>
        <T v="cap" className="px-inset text-center">UPG · {t("slogan")}</T>
      </View>
    </ScrollView>
  );
}
