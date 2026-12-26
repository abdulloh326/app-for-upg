import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProductArt } from "@/components/shop/ProductArt";
import { TotalsRows } from "@/components/shop/TotalsRows";
import { Icon, QuietButton, Spec, T } from "@/components/shop/ui";
import { useToast } from "@/components/ui/Toast";
import { product } from "@/lib/catalog";
import { orderDate } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { money } from "@/lib/pricing";
import { TRACK, actions, useStore } from "@/lib/store";
import { mono } from "@/lib/theme";

export default function OrderScreen() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const t = useT();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const order = useStore((s) => s.orders.find((o) => o.id === id));
  const currency = useStore((s) => s.currency);

  if (!order)
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background px-inset">
        <T v="h" className="text-center">{t("orderMissing")}</T>
        <QuietButton label={t("back")} onPress={() => router.back()} />
      </View>
    );

  const at = TRACK.indexOf(order.status);
  const cancelled = order.status === "cancelled";
  const cancel = () => {
    actions.setCancelled(order.id, true);
    toast.show({ message: t("cancelled"), action: { label: t("undo"), onPress: () => actions.setCancelled(order.id, false) } });
  };

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[readable, { padding: 16, paddingBottom: insets.bottom + 24, gap: 32 }]}>
      <View className="gap-stack">
        {fresh && !cancelled ? (
          <View className="flex-row items-center gap-stack">
            <Icon name="checkmark.circle.fill" size={24} color="success" />
            <T v="section" className="flex-1">{t("orderDone")}</T>
          </View>
        ) : null}
        <Text selectable className="text-[28px] font-bold leading-[36px] text-foreground" style={{ fontFamily: mono }}>{order.id}</Text>
        <T v="cap">
          {orderDate(order.at)}{order.sample ? ` · ${t("sample")}` : ""}{fresh && !cancelled ? ` · ${t("orderDoneSub")}` : ""}
        </T>
      </View>

      {cancelled ? (
        <Text className="text-[17px] font-semibold leading-[22px] text-destructive">{t("st.cancelled")}</Text>
      ) : (
        <View accessibilityRole="progressbar" accessibilityLabel={t(`st.${order.status}`)}>
          {TRACK.map((s, i) => (
            <View key={s} className="flex-row gap-item">
              <View className="items-center">
                <View className={`h-[24px] w-[24px] items-center justify-center rounded-full ${i <= at ? "bg-brand" : "bg-secondary"}`}>
                  {i <= at ? <Icon name="checkmark" size={14} color="primaryForeground" /> : null}
                </View>
                {i < TRACK.length - 1 ? <View className={`min-h-[24px] w-[2px] flex-1 ${i < at ? "bg-brand" : "bg-secondary"}`} /> : null}
              </View>
              <Text className={`pb-inset text-[17px] leading-[24px] ${i === at ? "font-bold text-foreground" : i < at ? "text-foreground" : "text-muted-foreground"}`}>{t(`st.${s}`)}</Text>
            </View>
          ))}
        </View>
      )}

      <View className="gap-item">
        <T v="section">{t("items")}</T>
        {order.lines.map((l) => {
          const p = product(l.id);
          return p ? (
            <View key={`${l.id}-${l.variant}`} className="flex-row items-center gap-item">
              <View className="h-[56px] w-[56px] rounded-control border-hairline border-border bg-card p-[4px]">
                <ProductArt cat={p.cat} />
              </View>
              <View className="flex-1">
                <T v="sub" className="font-semibold">{p.brand} {p.name}</T>
                <Spec>{l.qty} × {money(l.price, currency)}</Spec>
              </View>
            </View>
          ) : null;
        })}
      </View>

      <TotalsRows t={order.totals} pickup={order.pickup} />

      {at >= 0 && at < 2 ? <QuietButton danger label={t("cancelOrder")} onPress={cancel} /> : null}
      {fresh ? <QuietButton label={t("toCatalog")} onPress={() => router.replace("/catalog")} /> : null}
    </ScrollView>
  );
}
