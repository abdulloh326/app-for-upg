import { router } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";

import { ProductArt } from "@/components/shop/ProductArt";
import { TotalsRows } from "@/components/shop/TotalsRows";
import { Icon, IconButton, Price, PrimaryButton, QuietButton, Spec, T, useTabInsets } from "@/components/shop/ui";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { VARIANTS, hasVariants, product } from "@/lib/catalog";
import { tick } from "@/lib/haptics";
import { useT } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { isPromo, money, totals, unitPrice, type Line } from "@/lib/pricing";
import { actions, getState, useStore } from "@/lib/store";

function CartLine({ line }: { line: Line }) {
  const t = useT();
  const toast = useToast();
  const currency = useStore((s) => s.currency);
  const p = product(line.id);
  if (!p) return null;
  const step = (qty: number) => {
    if (actions.setQty(line, qty)) tick();
    else if (qty > line.qty) toast.show({ message: t("maxStock"), symbol: "exclamationmark.triangle" });
  };
  const remove = () => {
    const before = [...getState().cart];
    actions.removeLine(line);
    toast.show({ message: t("removed"), action: { label: t("undo"), onPress: () => actions.restoreCart(before) } });
  };
  return (
    <View className="flex-row gap-item px-inset">
      <Pressable accessibilityRole="button" accessibilityLabel={p.name} onPress={() => router.push({ pathname: "/product/[id]", params: { id: p.id } })} className="h-[84px] w-[84px] rounded-control border-hairline border-border bg-card p-[6px] active:opacity-70">
        <ProductArt cat={p.cat} />
      </Pressable>
      <View className="flex-1 gap-inline">
        <Text className="text-[15px] font-semibold leading-[20px] text-foreground">{p.brand} {p.name}</Text>
        {hasVariants(p) ? <Spec>{t(VARIANTS[line.variant].key)}</Spec> : null}
        <Price usd={unitPrice(line.id, line.variant) * line.qty} />
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <IconButton name="minus" label={t("less")} filled onPress={() => step(line.qty - 1)} />
            <Text className="min-w-[32px] text-center text-[17px] font-semibold leading-[22px] text-foreground" style={{ fontVariant: ["tabular-nums"] }} accessibilityLabel={String(line.qty)}>{line.qty}</Text>
            <IconButton name="plus" label={t("more")} filled onPress={() => step(line.qty + 1)} />
          </View>
          <IconButton name="trash" label={t("remove")} color="mutedForeground" onPress={remove} />
        </View>
      </View>
    </View>
  );
}


export default function CartScreen() {
  const t = useT();
  const pad = useTabInsets();
  const cart = useStore((s) => s.cart);
  const promo = useStore((s) => s.promo);
  const country = useStore((s) => s.country);
  const [code, setCode] = useState(promo);
  const [bad, setBad] = useState(false);
  const sum = totals(cart, promo, country);

  const apply = () => {
    const ok = isPromo(code);
    setBad(!ok && code.trim() !== "");
    actions.setPromo(ok ? code.trim().toUpperCase() : "");
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        data={cart}
        keyExtractor={(l) => `${l.id}-${l.variant}`}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { paddingTop: pad.top + 8, paddingBottom: pad.bottom, gap: 16, flexGrow: 1 }]}
        ListHeaderComponent={<T v="title" accessibilityRole="header" className="px-inset">{t("tab.cart")}</T>}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center gap-stack px-inset py-pause">
            <Icon name="cart" size={44} color="mutedForeground" />
            <T v="h" className="mt-stack text-center">{t("cartEmpty")}</T>
            <T v="sub" className="text-center text-muted-foreground">{t("cartEmptySub")}</T>
            <PrimaryButton className="mt-inset self-stretch" label={t("toCatalog")} onPress={() => router.navigate("/catalog")} />
          </View>
        }
        renderItem={({ item }) => <CartLine line={item} />}
        ListFooterComponent={
          cart.length ? (
            <View className="gap-inset px-inset pt-inset">
              <View className="gap-stack">
                <View className="flex-row gap-stack">
                  <Input
                    value={code}
                    onChangeText={(v) => { setCode(v); setBad(false); }}
                    onSubmitEditing={apply}
                    placeholder={t("promo")}
                    accessibilityLabel={t("promo")}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    returnKeyType="done"
                    className="min-h-[48px] flex-1 text-[17px]"
                  />
                  <QuietButton label={t("apply")} onPress={apply} />
                </View>
                {bad ? <Text className="text-[13px] leading-[18px] text-destructive">{t("promoBad")}</Text> : null}
                {sum.discount ? <Text className="text-[13px] leading-[18px] text-success">{t("promoOk")}</Text> : null}
              </View>
              <TotalsRows t={sum} />
              <PrimaryButton label={t("checkout")} onPress={() => router.push("/checkout")} />
            </View>
          ) : undefined
        }
      />
    </KeyboardAvoidingView>
  );
}
