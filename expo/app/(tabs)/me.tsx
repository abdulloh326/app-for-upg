import { router } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";

import { SegmentedControl } from "@/components/native";
import { Logo } from "@/components/shop/Logo";
import { ProductCard } from "@/components/shop/ProductCard";
import { Chip, Icon, QuietButton, SectionHead, Spec, T, useTabInsets } from "@/components/shop/ui";
import { Input } from "@/components/ui/Input";
import { Shelf } from "@/components/ui/Shelf";
import { product, type Product } from "@/lib/catalog";
import { orderDate } from "@/lib/format";
import { LANGS, useT, type Lang } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { COUNTRY_IDS, CURRENCIES, money } from "@/lib/pricing";
import { actions, useStore, type Order } from "@/lib/store";
import { mono } from "@/lib/theme";

const LANG_NAMES: Record<Lang, string> = { uz: "O'zbek", ru: "Русский", en: "English" };

function OrderRow({ order }: { order: Order }) {
  const t = useT();
  const currency = useStore((s) => s.currency);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/order/[id]", params: { id: order.id } })}
      className="min-h-[64px] flex-row items-center gap-item px-inset active:bg-secondary"
    >
      <View className="flex-1 gap-inline">
        <Text className="text-[17px] font-semibold leading-[22px] text-foreground" style={{ fontFamily: mono }}>{order.id}</Text>
        <T v="cap">{orderDate(order.at)} · {money(order.totals.total, currency)}{order.sample ? ` · ${t("sample")}` : ""}</T>
      </View>
      <Text className={`text-[15px] font-medium leading-[20px] ${order.status === "cancelled" ? "text-destructive" : order.status === "delivered" ? "text-success" : "text-primary"}`}>
        {t(`st.${order.status}`)}
      </Text>
      <Icon name="chevron.right" size={16} color="mutedForeground" />
    </Pressable>
  );
}

export default function MeScreen() {
  const t = useT();
  const pad = useTabInsets();
  const orders = useStore((s) => s.orders);
  const favorites = useStore((s) => s.favorites);
  const lang = useStore((s) => s.lang);
  const currency = useStore((s) => s.currency);
  const country = useStore((s) => s.country);
  const theme = useStore((s) => s.theme);
  const [number, setNumber] = useState("");
  const [missing, setMissing] = useState(false);
  const favs = favorites.map(product).filter((p): p is Product => !!p);
  const hasSamples = orders.some((o) => o.sample);

  const track = () => {
    const digits = number.replace(/\D/g, "");
    const found = digits && orders.find((o) => o.id.endsWith(digits));
    setMissing(!found);
    if (found) router.push({ pathname: "/order/[id]", params: { id: found.id } });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        data={orders}
        keyExtractor={(o) => o.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { paddingTop: pad.top + 8, paddingBottom: pad.bottom }]}
        ItemSeparatorComponent={() => <View className="ml-inset h-hairline bg-border" />}
        ListHeaderComponent={
          <View className="gap-item pb-stack">
            <T v="title" accessibilityRole="header" className="px-inset">{t("orders")}</T>
            <View className="gap-inline px-inset">
              <View className="flex-row gap-stack">
                <Input
                  value={number}
                  onChangeText={(v) => { setNumber(v); setMissing(false); }}
                  onSubmitEditing={track}
                  placeholder={`${t("trackHint")}: UPG-204817`}
                  accessibilityLabel={t("trackHint")}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  returnKeyType="search"
                  className="min-h-[48px] flex-1 text-[17px]"
                />
                <QuietButton label={t("track")} onPress={track} />
              </View>
              {missing ? <Text className="text-[13px] leading-[18px] text-destructive">{t("orderMissing")}</Text> : null}
            </View>
          </View>
        }
        ListEmptyComponent={<T v="sub" className="px-inset py-inset text-muted-foreground">{t("noOrders")}</T>}
        renderItem={({ item }) => <OrderRow order={item} />}
        ListFooterComponent={
          <View className="gap-group pt-stack">
            {hasSamples ? (
              <Pressable accessibilityRole="button" onPress={actions.clearSamples} className="min-h-[44px] justify-center px-inset active:opacity-60">
                <Text className="text-[15px] font-semibold leading-[20px] text-primary">{t("clearSamples")}</Text>
              </Pressable>
            ) : null}

            <View>
              <SectionHead title={t("favorites")} />
              {favs.length ? (
                <Shelf data={favs} keyExtractor={(p) => p.id} itemWidth={156} inset={16} renderItem={(p) => <ProductCard p={p} width={156} />} />
              ) : (
                <T v="sub" className="px-inset text-muted-foreground">{t("noFavorites")}</T>
              )}
            </View>

            <View className="gap-inset px-inset">
              <T v="section">{t("settings")}</T>
              <View className="gap-stack">
                <T v="cap">{t("language")}</T>
                <SegmentedControl value={lang} onChange={actions.setLang} options={LANGS.map((l) => ({ value: l, label: LANG_NAMES[l] }))} />
              </View>
              <View className="gap-stack">
                <T v="cap">{t("currency")} · {t("demoRates")}</T>
                <SegmentedControl value={currency} onChange={actions.setCurrency} options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
              </View>
              <View className="gap-stack">
                <T v="cap">{t("country")}</T>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
                  {COUNTRY_IDS.map((id) => (
                    <Chip key={id} label={t(`co.${id}`)} selected={country === id} onPress={() => actions.setCountry(id)} />
                  ))}
                </ScrollView>
              </View>
              <View className="gap-stack">
                <T v="cap">{t("theme")}</T>
                <SegmentedControl value={theme} onChange={actions.setTheme} options={[{ value: "dark", label: t("theme.dark") }, { value: "light", label: t("theme.light") }]} />
              </View>
            </View>

            <View className="items-center gap-stack pb-inset">
              <Logo size={40} />
              <Text className="font-display text-[22px] leading-[30px] text-foreground" style={{ letterSpacing: 3 }}>UPG</Text>
              <Spec>{t("slogan")}</Spec>
            </View>
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
}
