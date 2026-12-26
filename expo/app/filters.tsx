import { router } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Toggle } from "@/components/native";
import { Chip, Icon, PrimaryButton, QuietButton, T } from "@/components/shop/ui";
import { PRODUCTS } from "@/lib/catalog";
import { useT } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { money } from "@/lib/pricing";
import { runFilter } from "@/lib/query";
import { actions, stockOf, useStore, type Filter, type Sort } from "@/lib/store";

const SORTS: Sort[] = ["popular", "new", "cheap", "expensive", "rating", "discount"];

export default function FiltersScreen() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const filter = useStore((s) => s.filter);
  const sold = useStore((s) => s.sold);
  const currency = useStore((s) => s.currency);
  const count = useMemo(() => runFilter(filter, (id) => stockOf(id, sold)).length, [filter, sold]);
  const brands = useMemo(
    () => [...new Set(PRODUCTS.filter((p) => filter.cat === "all" || p.cat === filter.cat).map((p) => p.brand))].sort(),
    [filter.cat],
  );
  const prices: [Filter["price"], string][] = [
    [0, t("price.0")],
    [1, `< ${money(300, currency)}`],
    [2, `${money(300, currency)} – ${money(1000, currency)}`],
    [3, `> ${money(1000, currency)}`],
  ];
  const toggleBrand = (b: string) => actions.setFilter({ brands: filter.brands.includes(b) ? filter.brands.filter((x) => x !== b) : [...filter.brands, b] });

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[readable, { padding: 16, gap: 32 }]}>
        <View>
          <T v="section" className="mb-stack">{t("sort")}</T>
          {SORTS.map((s, i) => (
            <Pressable
              key={s}
              accessibilityRole="radio"
              accessibilityState={{ selected: filter.sort === s }}
              onPress={() => actions.setFilter({ sort: s })}
              className={`min-h-[48px] flex-row items-center justify-between active:opacity-60 ${i ? "border-t-hairline border-border" : ""}`}
            >
              <T v="body" className={filter.sort === s ? "font-semibold text-primary" : ""}>{t(`sort.${s}`)}</T>
              {filter.sort === s ? <Icon name="checkmark" size={18} color="primary" /> : null}
            </Pressable>
          ))}
        </View>
        <View className="gap-item">
          <T v="section">{t("price")}</T>
          <View className="flex-row flex-wrap gap-stack">
            {prices.map(([v, label]) => (
              <Chip key={v} label={label} selected={filter.price === v} onPress={() => actions.setFilter({ price: v })} />
            ))}
          </View>
        </View>
        <View className="gap-item">
          <T v="section">{t("brand")}</T>
          <View className="flex-row flex-wrap gap-stack">
            {brands.map((b) => (
              <Chip key={b} label={b} selected={filter.brands.includes(b)} onPress={() => toggleBrand(b)} />
            ))}
          </View>
        </View>
        <View className="gap-stack">
          <Toggle label={t("onlyStock")} value={filter.inStock} onChange={(inStock) => actions.setFilter({ inStock })} />
          <Toggle label={t("topRated")} value={filter.topRated} onChange={(topRated) => actions.setFilter({ topRated })} />
        </View>
      </ScrollView>
      <View className="flex-row gap-item bg-background px-inset pt-item" style={{ paddingBottom: insets.bottom + 12 }}>
        <QuietButton label={t("reset")} onPress={() => actions.setFilter({ sort: "popular", brands: [], price: 0, inStock: false, topRated: false })} />
        <PrimaryButton className="flex-1" label={t("results", { n: count })} onPress={() => router.back()} />
      </View>
    </View>
  );
}
