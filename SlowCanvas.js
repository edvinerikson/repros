import { BlurMask, Canvas, Circle, RoundedRect } from "@shopify/react-native-skia";
import { Dimensions } from "react-native";

// Tall canvases with blurred shapes: slow enough to draw that the screen's
// first draw after a re-attach takes about 200 ms on a Galaxy A32.
const { width } = Dimensions.get("window");
const HEIGHT = 2600;
const items = Array.from({ length: 150 }, (_, i) => i);
// Four stacked canvases (as a long scrolling page might have)
const CANVASES = [0, 1, 2, 3];

export function SlowCanvas() {
  return CANVASES.map((k) => <OneCanvas key={k} />);
}

function OneCanvas() {
  return (
    <Canvas style={{ position: "absolute", left: 0, top: 0, width, height: HEIGHT }}>
      {items.map((i) => (
        <RoundedRect key={`s${i}`} x={20} y={i * 17 + 8} width={width - 40} height={36} r={12} color="rgba(0,0,0,0.35)">
          <BlurMask blur={28} style="normal" />
        </RoundedRect>
      ))}
      {items.map((i) => (
        <Circle key={`c${i}`} cx={(i * 97) % width} cy={i * 17 + 26} r={18} color="rgba(255,255,255,0.6)" />
      ))}
    </Canvas>
  );
}
