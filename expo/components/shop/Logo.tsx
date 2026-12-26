import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

import { brand } from "@/lib/theme";

/** UPG's mark: a U whose base is a power line, on the brand's magenta. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" accessibilityLabel="UPG">
      <Defs>
        <LinearGradient id="upg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={brand.fill} />
          <Stop offset="1" stopColor={brand.pressed} />
        </LinearGradient>
      </Defs>
      <Rect width="32" height="32" rx="9" fill="url(#upg)" />
      <Path d="M10.5 8v8a5.5 5.5 0 0 0 11 0V8" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
      <Path d="M13.5 25h5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </Svg>
  );
}
