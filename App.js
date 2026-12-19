import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

// Measures the time between setInterval callbacks. On Android the timer queue
// is polled once per display frame, so every step is rounded up to a frame.
const CASES = [
  { interval: 100, steps: 200 },
  { interval: 16, steps: 200 },
  { interval: 1000, steps: 20 },
];

function measure({ interval, steps }) {
  return new Promise((resolve) => {
    const deltas = [];
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      deltas.push(now - last);
      last = now;
      if (deltas.length === steps) {
        clearInterval(id);
        const sorted = [...deltas].sort((a, b) => a - b);
        const mean = deltas.reduce((a, b) => a + b, 0) / steps;
        const p95 = sorted[Math.floor(steps * 0.95)];
        resolve(
          `setInterval(${interval}): mean ${mean.toFixed(1)} ms, ` +
            `p95 ${p95.toFixed(1)} ms, max ${sorted[steps - 1].toFixed(1)} ms`,
        );
      }
    }, interval);
  });
}

export default function App() {
  const [lines, setLines] = useState(['measuring…']);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const out = [];
      for (const c of CASES) {
        const line = await measure(c);
        if (cancelled) return;
        out.push(line);
        console.log(line);
        setLines([...out, out.length < CASES.length ? 'measuring…' : 'done']);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <View style={styles.container}>
      {lines.map((line) => (
        <Text key={line} style={styles.line}>
          {line}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', justifyContent: 'center', padding: 24 },
  line: { fontSize: 15, marginVertical: 4 },
});
