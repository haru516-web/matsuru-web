// 触り心地の部品。ぷるっと揺れる・ふわっと現れる。
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { ReactNode, createContext, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, PressableProps, StyleProp, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { t } from './i18n';

export const native = Platform.OS !== 'web';
const noSelect = { userSelect: 'none' } as ViewStyle; // ブラウザで文字が選択されないように

export function buzz(strength: 'light' | 'medium' = 'light') {
  if (!native) return;
  Haptics.impactAsync(strength === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
}

const spring = (v: Animated.Value, toValue: number, friction = 5, tension = 160, driver = native) =>
  Animated.spring(v, { toValue, friction, tension, useNativeDriver: driver });

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type JellyProps = Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; children?: ReactNode; depth?: number };

// 押すと指の方向へ沈み込み、離すとぷるんと揺れるボタン
export function Jelly({ style, children, depth = 1, onPressIn, onPressOut, ...rest }: JellyProps) {
  const press = useRef(new Animated.Value(0)).current;
  const wobble = useRef(new Animated.Value(0)).current;
  const tiltX = useRef(new Animated.Value(0)).current;
  const tiltY = useRef(new Animated.Value(0)).current;
  const size = useRef({ w: 1, h: 1 });
  const base = StyleSheet.flatten(style)?.transform;

  const scaleX = Animated.add(1, Animated.add(Animated.multiply(press, -0.06 * depth), Animated.multiply(wobble, 0.11 * depth)));
  const scaleY = Animated.add(1, Animated.add(Animated.multiply(press, -0.06 * depth), Animated.multiply(wobble, -0.11 * depth)));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      onLayout={(e) => {
        size.current = { w: e.nativeEvent.layout.width || 1, h: e.nativeEvent.layout.height || 1 };
      }}
      onPressIn={(e) => {
        const { locationX, locationY } = e.nativeEvent;
        const x = Number.isFinite(locationX) ? locationX / size.current.w - 0.5 : 0;
        const y = Number.isFinite(locationY) ? locationY / size.current.h - 0.5 : 0;
        buzz();
        Animated.parallel([spring(press, 1, 7, 300), spring(tiltY, x, 7, 300), spring(tiltX, -y, 7, 300)]).start();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        wobble.setValue(1);
        Animated.parallel([spring(press, 0, 4, 200), spring(wobble, 0, 2.2, 190), spring(tiltX, 0, 3, 120), spring(tiltY, 0, 3, 120)]).start();
        onPressOut?.(e);
      }}
      style={[
        style,
        noSelect,
        {
          transform: [
            { perspective: 600 },
            { rotateX: tiltX.interpolate({ inputRange: [-1, 1], outputRange: [`${-22 * depth}deg`, `${22 * depth}deg`] }) },
            { rotateY: tiltY.interpolate({ inputRange: [-1, 1], outputRange: [`${-22 * depth}deg`, `${22 * depth}deg`] }) },
            { scaleX },
            { scaleY },
            ...((Array.isArray(base) ? base : []) as []),
          ],
        },
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}

// 起動の演出のあとだけ、カードがそれぞれ別のタイミングで一度だけブルッと震える。
// 値は null（まだ）か 1（演出が終わるところ）。タブを移ったときや、あとから現れたカードは震えない。
export const ShiverContext = createContext<number | null>(null);

// 震えの動き：向きと大きさと始まるタイミングをカードごとにばらつかせる。いちど決めたら変えない
function useShiver() {
  const play = useContext(ShiverContext);
  const [early] = useState(play === null); // 演出より前からあったカードだけが震える
  const [v] = useState(() => new Animated.Value(0));
  const [look] = useState(() => ({ deg: (2 + Math.random() * 1.6) * (Math.random() < 0.5 ? -1 : 1), px: 2 + Math.random() * 2.5, wait: 950 + Math.random() * 1100 }));
  useEffect(() => {
    if (play === null || !early) return;
    v.setValue(0);
    // 細かく揺れ続けず、一度だけブルッとなる：ぐっと傾いて、少しだけ戻りすぎて、元に戻る
    const to = (toValue: number, duration: number, easing: (t: number) => number) => Animated.timing(v, { toValue, duration, easing, useNativeDriver: native });
    const a = Animated.sequence([Animated.delay(look.wait), to(1, 90, Easing.out(Easing.cubic)), to(-0.3, 150, Easing.inOut(Easing.quad)), to(0, 180, Easing.out(Easing.quad))]);
    a.start();
    return () => a.stop();
  }, [play, early, v, look]);
  return [
    { rotate: v.interpolate({ inputRange: [-1, 1], outputRange: [`${-look.deg}deg`, `${look.deg}deg`] }) },
    { translateX: v.interpolate({ inputRange: [-1, 1], outputRange: [-look.px, look.px] }) },
    { scale: v.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.03, 1, 1.03] }) },
  ];
}

// カードを包んで、ホームに入ったあとに震えさせる。style の transform（傾きなど）はそのまま残す
export function Shiver({ children, style, pointerEvents }: { children?: ReactNode; style?: StyleProp<ViewStyle>; pointerEvents?: ViewProps['pointerEvents'] }) {
  const shiver = useShiver();
  const base = StyleSheet.flatten(style)?.transform;
  return <Animated.View pointerEvents={pointerEvents} style={[style, { transform: [...(Array.isArray(base) ? base : []), ...shiver] }]}>{children}</Animated.View>;
}

// play の値が変わるたびに、下から弾むように現れる。shiver をつけると、現れたあとにブルッと震える
export function Enter({ children, delay = 0, play = 0, from = 28, style, shiver }: { children: ReactNode; delay?: number; play?: number | string; from?: number; style?: StyleProp<ViewStyle>; shiver?: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    const a = Animated.sequence([Animated.delay(delay), spring(v, 1, 6, 70)]);
    a.start();
    return () => a.stop();
  }, [play, delay, v]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }),
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) },
            { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) },
          ],
        },
      ]}
    >
      {shiver ? <Shiver>{children}</Shiver> : children}
    </Animated.View>
  );
}

// -1 と 1 の間を往復し続ける値。始点と終点を同じにして、繰り返しの継ぎ目で飛ばないようにする
function useSwing(duration: number) {
  const v = useRef(new Animated.Value(-1)).current;
  useEffect(() => {
    const step = (toValue: number) => Animated.timing(v, { toValue, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: native });
    const loop = Animated.loop(Animated.sequence([step(1), step(-1)]));
    loop.start();
    return () => loop.stop();
  }, [duration, v]);
  return v;
}

// 光を漂わせる。縦・横・明るさの周期をずらして、同じ動きに見えないようにする
export function Drift({ children, index = 0, x, y, style }: { children: ReactNode; index?: number; x: number; y: number; style?: StyleProp<ViewStyle> }) {
  const side = useSwing(3400 + index * 700);
  const rise = useSwing(4700 - index * 500);
  const pulse = useSwing(2100 + index * 350);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: pulse.interpolate({ inputRange: [-1, 1], outputRange: [0.55, 1] }),
          transform: [
            { translateX: Animated.multiply(side, index % 2 ? -x : x) },
            { translateY: Animated.multiply(rise, index < 2 ? y : -y) },
            { scale: pulse.interpolate({ inputRange: [-1, 1], outputRange: [0.82, 1.16] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

// ゆっくり浮遊させる
export function Float({ children, index = 0, distance = 5, style }: { children: ReactNode; index?: number; distance?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const step = (toValue: number) => Animated.timing(v, { toValue, duration: 2600 + (index % 4) * 450, easing: Easing.inOut(Easing.sin), useNativeDriver: native });
    const loop = Animated.loop(Animated.sequence([step(1), step(-1)]));
    loop.start();
    return () => loop.stop();
  }, [index, v]);
  return (
    <Animated.View style={[style, { transform: [{ translateY: Animated.multiply(v, index % 2 ? -distance : distance) }] }]}>{children}</Animated.View>
  );
}

type PlacedProps = {
  x: number;
  y: number;
  rotate?: number;
  z?: number;
  label: string;
  onRemove?: () => void; // 渡すと、角に外すボタンを出す
  children: ReactNode;
};

// 決まった場所に置く。見るだけで、指で動かしたりタップしたりはできない。並べ替えで位置が変わると弾んで移動する。
export function Placed({ x, y, rotate = 0, z = 1, label, onRemove, children }: PlacedProps) {
  const position = useRef(new Animated.ValueXY({ x, y })).current;

  useEffect(() => {
    Animated.spring(position, { toValue: { x, y }, friction: 6, tension: 50, useNativeDriver: false }).start();
  }, [x, y, position]);

  return (
    <Animated.View accessible={!onRemove} accessibilityLabel={label} style={[styles.placed, { zIndex: z, transform: [{ translateX: position.x }, { translateY: position.y }, { rotate: `${rotate}deg` }] }]}>
      {children}
      {onRemove && (
        <Jelly accessibilityLabel={t('{v0}をホームから外す', { v0: label })} onPress={onRemove} hitSlop={8} depth={1.8} style={styles.remove}>
          <Ionicons name="close" size={16} color="#FFFFFF" />
        </Jelly>
      )}
    </Animated.View>
  );
}

// 下からぷるんと出るシート
export function Sheet({ width, color, bottom, onClose, children }: { width: number; color: string; bottom: number; onClose: () => void; children: ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    spring(v, 1, 7, 70).start();
  }, [v]);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityLabel={t('閉じる')} style={StyleSheet.absoluteFill} onPress={onClose} />
        <Animated.View
          style={[styles.sheet, { width, backgroundColor: color, paddingBottom: bottom + 44, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [360, 24] }) }] }]}
        >
          <View style={styles.grip} />
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  placed: { position: 'absolute', left: 0, top: 0 },
  remove: { position: 'absolute', left: -8, top: -8, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1B1824', borderWidth: 1.5, borderColor: '#FFFFFF' },
  backdrop: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'rgba(10,6,20,0.62)', overflow: 'hidden' },
  sheet: { borderTopLeftRadius: 34, borderTopRightRadius: 34, padding: 20, paddingTop: 12, gap: 10, borderTopWidth: 1.5, borderColor: 'rgba(255,255,255,0.6)' },
  grip: { alignSelf: 'center', width: 42, height: 5, borderRadius: 3, backgroundColor: 'rgba(128,128,140,0.45)', marginBottom: 6 },
});
