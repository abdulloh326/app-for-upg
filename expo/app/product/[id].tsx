import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProductArt } from "@/components/shop/ProductArt";
import { BadgeTag, ProductCard, useAddToCart } from "@/components/shop/ProductCard";
import { Chip, Icon, IconButton, Price, PrimaryButton, QuietButton, SectionHead, Spec, T } from "@/components/shop/ui";
import { Shelf } from "@/components/ui/Shelf";
import { useToastClearance } from "@/components/ui/Toast";
import { ZoomTarget } from "@/components/ui/ZoomLink";
import { PRODUCTS, SPEC_KEYS, VARIANTS, hasVariants, product } from "@/lib/catalog";
import { STEPS } from "@/lib/builder";
import { useT } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { COUNTRIES, installment, money } from "@/lib/pricing";
import { actions, stockOf, useStore } from "@/lib/store";
import { mono } from "@/lib/theme";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = product(id);
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const currency = useStore((s) => s.currency);
  const country = useStore((s) => s.country);
  const fav = useStore((s) => s.favorites.includes(id));
  const left = useStore((s) => stockOf(id, s.sold));
  const add = useAddToCart();
  const [variant, setVariant] = useState(0);
  useToastClearance(76);

  if (!p)
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background px-inset">
        <T v="h" className="text-center">{t("productMissing")}</T>
        <QuietButton label={t("toCatalog")} onPress={() => router.replace("/catalog")} />
      </View>
    );

  const price = p.price + (hasVariants(p) ? VARIANTS[variant].add : 0);
  const similar = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id);
  const kind = hasVariants(p) ? "computer" : (STEPS as readonly string[]).includes(p.cat) ? "part" : "other";
  const zone = COUNTRIES[country];

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <ZoomTarget>
          <View className="items-center bg-card" style={{ paddingTop: insets.top + 44, paddingBottom: 16 }}>
            <ProductArt cat={p.cat} label={`${p.brand} ${p.name}`} style={{ width: Math.min(width - 64, 340) }} />
          </View>
        </ZoomTarget>

        <View style={readable} className="gap-group px-inset pt-inset">
          <View className="gap-stack">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-stack">
                <BadgeTag p={p} />
                <T v="cap">{p.brand}</T>
              </View>
              <View className="flex-row items-center gap-inline" accessible accessibilityLabel={`${p.rating} / 5`}>
                <Icon name="star.fill" size={16} color="gold" />
                <Text className="text-[15px] font-semibold leading-[20px] text-foreground">{p.rating.toFixed(1)}</Text>
              </View>
            </View>
            <T v="h" accessibilityRole="header">{p.name}</T>
            <View className="flex-row flex-wrap items-baseline gap-item">
              <Price usd={price} size={28} />
              {p.old ? <Text className="text-[15px] leading-[20px] text-muted-foreground" style={{ textDecorationLine: "line-through" }}>{money(p.old, currency)}</Text> : null}
            </View>
            <Text className={`text-[15px] font-medium leading-[20px] ${left === 0 ? "text-destructive" : left <= 3 ? "text-warning" : "text-success"}`}>
              {left === 0 ? t("soldOut") : t(left <= 3 ? "lastOnes" : "inStock", { n: left })}
            </Text>
          </View>

          {hasVariants(p) ? (
            <View className="gap-item">
              <T v="section">{t("config")}</T>
              <View className="flex-row flex-wrap gap-stack">
                {VARIANTS.map((v, i) => (
                  <Chip key={v.key} label={t(v.key)} selected={variant === i} onPress={() => setVariant(i)} />
                ))}
              </View>
            </View>
          ) : null}

          <View>
            <T v="section" className="mb-stack">{t("specs")}</T>
            {p.specs.map((value, i) => (
              <View key={SPEC_KEYS[p.cat][i]} className={`min-h-[44px] flex-row items-center justify-between gap-item py-stack ${i ? "border-t-hairline border-border" : ""}`}>
                <T v="sub" className="text-muted-foreground">{t(`s.${SPEC_KEYS[p.cat][i]}`)}</T>
                <Text className="flex-1 text-right text-[15px] leading-[20px] text-foreground" style={{ fontFamily: mono }}>{value}</Text>
              </View>
            ))}
          </View>

          <View className="gap-stack">
            <T v="section">{t("about")}</T>
            <T v="body">{t(`desc.${kind}`, { n: `${p.brand} ${p.name}`, a: p.specs[0], b: p.specs[1] })}</T>
            <T v="cap">{t("deliveryTo", { c: t(`co.${country}`), p: money(zone.cost, currency), d: zone.days })}</T>
          </View>

          <View className="gap-item">
            <T v="section">{t("installment")}</T>
            <View className="flex-row gap-stack">
              {[3, 6, 12].map((m) => (
                <View key={m} className="flex-1 gap-inline rounded-control bg-secondary p-item">
                  <T v="cap">{t("months", { n: m })}</T>
                  <Text className="text-[15px] font-semibold leading-[20px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>{money(installment(price, m), currency)}</Text>
                  <T v="cap">{t("perMonth")}</T>
                </View>
              ))}
            </View>
          </View>
        </View>

        {similar.length ? (
          <View style={readable} className="pt-group">
            <SectionHead title={t("similar")} />
            <Shelf data={similar} keyExtractor={(x) => x.id} itemWidth={156} inset={16} renderItem={(x) => <ProductCard p={x} width={156} />} />
          </View>
        ) : null}
        <Spec className="px-inset pt-group text-center">{t("demoRates")}</Spec>
      </ScrollView>

      <View className="flex-row items-center gap-stack bg-background px-inset pt-item" style={{ paddingBottom: insets.bottom + 12 }}>
        <IconButton name={fav ? "heart.fill" : "heart"} label={t(fav ? "favRemove" : "favAdd")} color={fav ? "primary" : "foreground"} filled onPress={() => actions.toggleFavorite(p.id)} />
        <PrimaryButton className="flex-1" label={left ? t("addToCart") : t("soldOut")} disabled={!left} onPress={() => add(p.id, hasVariants(p) ? variant : 0)} />
      </View>
    </View>
  );
}
