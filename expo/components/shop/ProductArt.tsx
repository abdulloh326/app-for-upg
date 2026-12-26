import { Image } from "expo-image";
import type { ImageStyle, StyleProp } from "react-native";

import type { CategoryId } from "@/lib/catalog";

const art: Record<CategoryId, number> = {
  laptop: require("../../assets/products/laptop.png"),
  gamingpc: require("../../assets/products/gamingpc.png"),
  officepc: require("../../assets/products/officepc.png"),
  monitor: require("../../assets/products/monitor.png"),
  cpu: require("../../assets/products/cpu.png"),
  gpu: require("../../assets/products/gpu.png"),
  motherboard: require("../../assets/products/motherboard.png"),
  ram: require("../../assets/products/ram.png"),
  ssd: require("../../assets/products/ssd.png"),
  psu: require("../../assets/products/psu.png"),
  case: require("../../assets/products/case.png"),
  cooler: require("../../assets/products/cooler.png"),
  keyboard: require("../../assets/products/keyboard.png"),
  mouse: require("../../assets/products/mouse.png"),
  headset: require("../../assets/products/headset.png"),
  router: require("../../assets/products/router.png"),
};

/** The picture of a product's kind; `mirror` turns it the other way so neighbours of one kind differ. */
export function ProductArt({ cat, label, mirror, style }: { cat: CategoryId; label?: string; mirror?: boolean; style?: StyleProp<ImageStyle> }) {
  return (
    <Image
      source={art[cat]}
      contentFit="contain"
      transition={200}
      accessibilityLabel={label}
      accessible={!!label}
      style={[{ width: "100%", aspectRatio: 1, transform: [{ scaleX: mirror ? -1 : 1 }] }, style]}
    />
  );
}
