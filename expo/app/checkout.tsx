import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { TotalsRows } from "@/components/shop/TotalsRows";
import { Chip, PrimaryButton, QuietButton, T } from "@/components/shop/ui";
import { Input } from "@/components/ui/Input";
import { success } from "@/lib/haptics";
import { useT } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { COUNTRIES, COUNTRY_IDS, money, totals } from "@/lib/pricing";
import { actions, useStore, type Payment } from "@/lib/store";

export default function CheckoutScreen() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const cart = useStore((s) => s.cart);
  const promo = useStore((s) => s.promo);
  const country = useStore((s) => s.country);
  const currency = useStore((s) => s.currency);
  const contact = useStore((s) => s.contact);
  const [receive, setReceive] = useState<"delivery" | "pickup">("delivery");
  const [payment, setPayment] = useState<Payment>("cash");
  const [tried, setTried] = useState(false);
  const [stockError, setStockError] = useState(false);
  const pickup = receive === "pickup";
  const sum = totals(cart, promo, country, pickup);

  const errors = {
    name: contact.name.trim().length < 2,
    phone: contact.phone.replace(/\D/g, "").length < 9,
    address: !pickup && contact.address.trim().length < 5,
  };
  const field = (key: "name" | "phone" | "address", props: object) => (
    <View className="gap-inline">
      <T v="cap">{t(key)}</T>
      <Input
        value={contact[key]}
        onChangeText={(v) => actions.setContact({ ...contact, [key]: v })}
        accessibilityLabel={t(key)}
        className="min-h-[48px] text-[17px]"
        {...props}
      />
      {tried && errors[key] ? <Text className="text-[13px] leading-[18px] text-destructive">{t(`err.${key}`)}</Text> : null}
    </View>
  );

  const place = () => {
    setTried(true);
    if (errors.name || errors.phone || errors.address) return;
    const order = actions.placeOrder(pickup, payment);
    if (!order) return setStockError(true);
    success();
    router.replace({ pathname: "/order/[id]", params: { id: order.id, fresh: "1" } });
  };

  if (cart.length === 0)
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background px-inset">
        <T v="h" className="text-center">{t("cartEmpty")}</T>
        <QuietButton label={t("toCatalog")} onPress={() => router.replace("/catalog")} />
      </View>
    );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { padding: 16, paddingBottom: insets.bottom + 24, gap: 32 }]}
      >
        <View className="gap-item">
          <T v="section">{t("contact")}</T>
          {field("name", { autoComplete: "name", textContentType: "name", autoCapitalize: "words" })}
          {field("phone", { autoComplete: "tel", textContentType: "telephoneNumber", keyboardType: "phone-pad", placeholder: "+998 90 123 45 67" })}
        </View>

        <View className="gap-item">
          <T v="section">{t("receive")}</T>
          <SegmentedControl value={receive} onChange={setReceive} options={[{ value: "delivery", label: t("delivery") }, { value: "pickup", label: t("pickup") }]} />
          {pickup ? null : (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
                {COUNTRY_IDS.map((id) => (
                  <Chip key={id} label={t(`co.${id}`)} selected={country === id} onPress={() => actions.setCountry(id)} />
                ))}
              </ScrollView>
              <T v="cap">{t("deliveryTo", { c: t(`co.${country}`), p: money(COUNTRIES[country].cost, currency), d: COUNTRIES[country].days })}</T>
              {field("address", { autoComplete: "street-address", textContentType: "fullStreetAddress" })}
            </>
          )}
        </View>

        <View className="gap-item">
          <T v="section">{t("payment")}</T>
          <SegmentedControl
            value={payment}
            onChange={setPayment}
            options={[{ value: "cash", label: t("pay.cash") }, { value: "card", label: t("pay.card") }, { value: "parts", label: t("pay.parts") }]}
          />
          <T v="cap">{t("payDemo")}</T>
        </View>

        <View className="gap-inset">
          <TotalsRows t={sum} pickup={pickup} />
          {stockError ? <Text className="text-[15px] leading-[20px] text-destructive">{t("err.stock")}</Text> : null}
          <PrimaryButton label={t("placeOrder")} onPress={place} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
