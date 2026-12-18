import { Button, StyleSheet, Text, View } from "react-native";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SlowCanvas } from "./SlowCanvas";

// What sits behind the navigator. "magenta": the root view is magenta, so a
// frame in which no screen is drawn is unmistakable in a recording.
// "default": nothing set, as an app usually is: the window's own background
// (near-white with the default light theme) shows instead.
const BEHIND = "magenta"; // "magenta" | "default"

// Which screen also draws slow Skia canvases (TextureViews): null for a light
// app where every screen is a plain solid colour; "Home" or "Second". A
// TextureView releases its surface when its screen is detached under the next
// one; when the screen is re-attached on the pop, the canvases are created
// and drawn again on the UI thread inside the next draw (about 200 ms on a
// Galaxy A32), so the returning screen's first animation frame comes late.
const SLOW_SCREEN = "Home"; // null | "Home" | "Second"


const Stack = createNativeStackNavigator();

function Screen({ colour, title, next, navigation, children }) {
  return (
    <View style={[styles.fill, { backgroundColor: colour }]}>
      {children}
      <View style={styles.centre}>
        <Text style={styles.title}>{title}</Text>
        {next ? <Button title={`Open ${next}`} onPress={() => navigation.navigate(next)} /> : null}
      </View>
    </View>
  );
}

function Home(props) {
  return (
    <Screen {...props} colour="#1e88e5" title="Home (first screen)" next="Second">
      {SLOW_SCREEN === "Home" ? <SlowCanvas /> : null}
    </Screen>
  );
}
const Second = (props) => (
  <Screen {...props} colour="#43a047" title="Second" next="Third">
    {SLOW_SCREEN === "Second" ? <SlowCanvas /> : null}
  </Screen>
);
const Third = (props) => <Screen {...props} colour="#fb8c00" title="Third" />;

const theme =
  BEHIND === "magenta"
    ? { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: "transparent" } }
    : DefaultTheme;

export default function App() {
  return (
    <View style={[styles.fill, BEHIND === "magenta" ? { backgroundColor: "#ff00ff" } : null]}>
      <NavigationContainer theme={theme}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Home" component={Home} options={{ animation: "fade" }} />
          <Stack.Screen name="Second" component={Second} options={{ animation: "fade" }} />
          <Stack.Screen name="Third" component={Third} options={{ animation: "fade" }} />
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  centre: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center", gap: 16 },
  title: { color: "white", fontSize: 28, fontWeight: "bold" },
});
