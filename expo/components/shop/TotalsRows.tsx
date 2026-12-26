import { Text, View } from "react-native";

import { useT } from "@/lib/i18n";
import { money, type totals } from "@/lib/pricing";
import { useStore } from "@/lib/store";

export function TotalsRows({ t: sum, pickup }: { t: ReturnType<typeof totals>; pickup?: boolean }) {
  const t = useT();
  const currency = useStore((s) => s.currency);
  const row = (label: string, value: string, strong?: boolean) => (
    <View className="min-h-[32px] flex-row items-center justify-between">
      <Text className={strong ? "text-[17px] font-bold leading-[22px] text-foreground" : "text-[15px] leading-[20px] text-muted-foreground"}>{label}</Text>
      <Text className={strong ? "text-[22px] font-bold leading-[28px] text-primary" : "text-[15px] leading-[20px] text-foreground"} style={{ fontVariant: ["tabular-nums"] }}>{value}</Text>
    </View>
  );
  return (
    <View>
      {row(t("subtotal"), money(sum.subtotal, currency))}
      {sum.discount ? row(`${t("discount")} UPG10`, `−${money(sum.discount, currency)}`) : null}
      {row(pickup ? t("pickup") : t("delivery"), sum.delivery ? money(sum.delivery, currency) : t("free"))}
      {row(t("total"), money(sum.total, currency), true)}
    </View>
  );
}

