import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { useT } from "@/lib/i18n";
import { cartCount, useStore } from "@/lib/store";
import { accent, tabs } from "@/lib/tabs";

export default function TabsLayout() {
  const t = useT();
  const count = useStore((s) => cartCount(s.cart));
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: accent }} tabBar={(props) => <FloatingTabBar {...props} />}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.title),
            tabBarBadge: tab.name === "cart" && count > 0 ? count : undefined,
            tabBarIcon: ({ color, size }) => <SymbolView name={{ web: tab.web }} tintColor={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
