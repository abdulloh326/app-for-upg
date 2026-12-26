import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { ProductArt } from "@/components/shop/ProductArt";
import { Chip, Icon, Price, PrimaryButton, QuietButton, Spec, T, useTabInsets } from "@/components/shop/ui";
import { useToast } from "@/components/ui/Toast";
import { PRESETS, STEPS, buildTotal, isComplete, load, requiredWatts, whyNot, type Step } from "@/lib/builder";
import { PRODUCTS, product, type CategoryId } from "@/lib/catalog";
import { success, tick } from "@/lib/haptics";
import { useT } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { money } from "@/lib/pricing";
import { actions, stockOf, useStore } from "@/lib/store";

export default function BuilderScreen() {
  const t = useT();
  const pad = useTabInsets();
  const toast = useToast();
  const build = useStore((s) => s.build);
  const currency = useStore((s) => s.currency);
  const sold = useStore((s) => s.sold);
  const [open, setOpen] = useState<Step | null>(() => STEPS.find((s) => !build[s]) ?? null);
  const done = STEPS.filter((s) => build[s]).length;
  const complete = isComplete(build);

  const pick = (step: Step, id: string) => {
    const next = { ...build, [step]: build[step] === id ? undefined : id };
    actions.setBuild(next);
    tick();
    setOpen(build[step] === id ? step : STEPS.find((s) => !next[s]) ?? null);
  };
  const preset = (key: keyof typeof PRESETS) => {
    actions.setBuild(PRESETS[key]);
    setOpen(null);
    tick();
  };
  const clear = () => {
    const before = build;
    actions.setBuild({});
    setOpen("cpu");
    toast.show({ message: t("buildCleared"), action: { label: t("undo"), onPress: () => actions.setBuild(before) } });
  };
  const addAll = () => {
    if (!actions.addBuild()) return toast.show({ message: t("maxStock"), symbol: "exclamationmark.triangle" });
    success();
    toast.show({ message: t("buildAdded"), symbol: "cart", action: { label: t("open"), onPress: () => router.navigate("/cart") } });
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={[readable, { paddingTop: pad.top + 8, paddingBottom: pad.bottom, gap: 32 }]} showsVerticalScrollIndicator={false}>
      <View className="gap-item px-inset">
        <T v="title" accessibilityRole="header">{t("buildTitle")}</T>
        <View className="flex-row items-baseline justify-between">
          <Price usd={buildTotal(build)} size={28} />
          <T v="sub" className="text-muted-foreground">{t("parts", { a: done, b: STEPS.length })}</T>
        </View>
        <View className="h-[6px] flex-row gap-[3px]" accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: STEPS.length, now: done }}>
          {STEPS.map((s) => (
            <View key={s} className={`flex-1 rounded-full ${build[s] ? "bg-brand" : "bg-secondary"}`} />
          ))}
        </View>
        <Spec>{t("loadW", { n: load(build) })} · {t("needW", { n: requiredWatts(build) })}</Spec>
      </View>

      <View className="gap-stack">
        <T v="section" className="px-inset">{t("presets")}</T>
        <View className="flex-row flex-wrap gap-stack px-inset">
          {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((k) => (
            <Chip key={k} label={`${t(`pre.${k}`)} · ${money(buildTotal(PRESETS[k]), currency)}`} onPress={() => preset(k)} />
          ))}
        </View>
      </View>

      <View>
        {STEPS.map((step, i) => {
          const chosen = product(build[step]);
          const expanded = open === step;
          return (
            <View key={step} className={i ? "border-t-hairline border-border" : ""}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                onPress={() => setOpen(expanded ? null : step)}
                className="min-h-[64px] flex-row items-center gap-item px-inset py-stack active:bg-secondary"
              >
                <View className={`h-[28px] w-[28px] items-center justify-center rounded-full ${chosen ? "bg-brand" : "bg-secondary"}`}>
                  {chosen ? <Icon name="checkmark" size={14} color="primaryForeground" /> : <Text className="text-[13px] font-bold leading-[18px] text-muted-foreground">{i + 1}</Text>}
                </View>
                <View className="flex-1">
                  <T v="cap">{t(`step.${step}`)}</T>
                  <Text className={`text-[17px] leading-[22px] ${chosen ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                    {chosen ? `${chosen.brand} ${chosen.name}` : t("choose")}
                  </Text>
                </View>
                {chosen ? <Text className="text-[15px] font-semibold leading-[20px] text-foreground" style={{ fontVariant: ["tabular-nums"] }}>{money(chosen.price, currency)}</Text> : null}
                <Icon name={expanded ? "chevron.up" : "chevron.down"} size={16} color="mutedForeground" />
              </Pressable>

              {expanded ? (
                <View className="gap-stack px-inset pb-inset">
                  {PRODUCTS.filter((p) => p.cat === (step as CategoryId)).map((p) => {
                    const reason = build[step] === p.id ? null : whyNot(step, p, build);
                    const out = stockOf(p.id, sold) === 0;
                    const blocked = !!reason || out;
                    const selected = build[step] === p.id;
                    return (
                      <Pressable
                        key={p.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected, disabled: blocked }}
                        disabled={blocked}
                        onPress={() => pick(step, p.id)}
                        className={`flex-row items-center gap-item rounded-control p-item active:opacity-70 ${selected ? "bg-brand/15" : "bg-card"}`}
                      >
                        <View className="h-[56px] w-[56px]" style={{ opacity: blocked ? 0.35 : 1 }}>
                          <ProductArt cat={p.cat} />
                        </View>
                        <View className="flex-1 gap-inline">
                          <Text className={`text-[15px] font-semibold leading-[20px] ${blocked ? "text-muted-foreground" : "text-foreground"}`}>{p.brand} {p.name}</Text>
                          {blocked ? (
                            <Text className="text-[13px] leading-[18px] text-warning">{reason ? t(reason.key, reason.params) : t("soldOut")}</Text>
                          ) : (
                            <Spec>{p.specs.slice(0, 3).join(" · ")}</Spec>
                          )}
                        </View>
                        <Text className={`text-[15px] font-semibold leading-[20px] ${blocked ? "text-muted-foreground" : "text-primary"}`} style={{ fontVariant: ["tabular-nums"] }}>{money(p.price, currency)}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>

      <View className="gap-item px-inset">
        <PrimaryButton label={complete ? t("addAll") : t("addAllLeft", { n: STEPS.length - done })} disabled={!complete} onPress={addAll} />
        {done ? <QuietButton label={t("reset")} onPress={clear} /> : null}
      </View>
    </ScrollView>
  );
}
