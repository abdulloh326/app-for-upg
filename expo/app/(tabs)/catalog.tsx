import { router } from "expo-router";
import { useMemo } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";

import { ProductCard } from "@/components/shop/ProductCard";
import { Chip, Icon, QuietButton, T, useTabInsets } from "@/components/shop/ui";
import { Input } from "@/components/ui/Input";
import { CATEGORIES } from "@/lib/catalog";
import { useT } from "@/lib/i18n";
import { useColumns } from "@/lib/layout";
import { activeFilters, runFilter } from "@/lib/query";
import { actions, emptyFilter, stockOf, useStore } from "@/lib/store";

export default function CatalogScreen() {
  const t = useT();
  const pad = useTabInsets();
  const filter = useStore((s) => s.filter);
  const sold = useStore((s) => s.sold);
  const { columns, width } = useColumns(150, 12, 16);
  const list = useMemo(() => runFilter(filter, (id) => stockOf(id, sold)), [filter, sold]);
  const active = activeFilters(filter);

  const header = (
    <View className="gap-item pb-item">
      <T v="title" accessibilityRole="header" className="px-inset">
        {filter.purpose ? t(`p.${filter.purpose}`) : t("tab.catalog")}
      </T>
      <View className="px-inset">
        <Input
          value={filter.q}
          onChangeText={(q) => actions.setFilter({ q })}
          placeholder={t("searchHint")}
          accessibilityLabel={t("search")}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          clearButtonMode="while-editing"
          className="min-h-[48px] text-[17px]"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        <Chip label={t("c.all")} selected={filter.cat === "all"} onPress={() => actions.setFilter({ cat: "all", brands: [] })} />
        {CATEGORIES.map((cat) => (
          <Chip key={cat} label={t(`c.${cat}`)} selected={filter.cat === cat} onPress={() => actions.setFilter({ cat, brands: [] })} />
        ))}
      </ScrollView>
      <View className="min-h-[44px] flex-row items-center justify-between px-inset">
        <T v="sub" className="text-muted-foreground">{t("results", { n: list.length })}</T>
        <Pressable accessibilityRole="button" onPress={() => router.push("/filters")} className="min-h-[44px] flex-row items-center gap-stack active:opacity-60">
          <Icon name="slider.horizontal.3" size={20} color="primary" />
          <Text className="text-[15px] font-semibold leading-[20px] text-primary">
            {t("filters")}{active ? ` · ${active}` : ""}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        key={columns}
        className="flex-1 bg-background"
        data={list}
        numColumns={columns}
        keyExtractor={(p) => p.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View className="items-center gap-stack px-inset pt-group">
            <T v="h" className="text-center">{t("noResults")}</T>
            <T v="sub" className="text-center text-muted-foreground">{t("noResultsSub")}</T>
            <QuietButton className="mt-item" label={t("reset")} onPress={() => actions.setFilter(emptyFilter)} />
          </View>
        }
        columnWrapperStyle={columns > 1 ? { gap: 12, paddingHorizontal: 16 } : undefined}
        contentContainerStyle={{ paddingTop: pad.top + 8, paddingBottom: pad.bottom, gap: 16 }}
        renderItem={({ item }) => <ProductCard p={item} width={width} />}
      />
    </KeyboardAvoidingView>
  );
}
