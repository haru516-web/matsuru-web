// 起動時の演出。真っ白な画面から始まり、白がロゴの点の大きさまで縮んでいく（残りは黒）。
// 点が収まったら、弧を左から描き、そのあと matsuru が1文字ずつ現れる。色は黒地に白。
// ロゴ画像を部品（点・弧・文字）に切り分けたものを、元の配置のまま重ねている。
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

// 元のロゴ画像（1254px 四方）の中での部品の位置。全体は x 220〜1042, y 381〜872
const ORIGIN = { x: 220, y: 381, w: 822, h: 491 };
const DOT = { src: require('../assets/splash/dot.png'), x: 600, y: 532, w: 55, h: 56 };
const ARC = { src: require('../assets/splash/arc.png'), x: 389, y: 381, w: 476, h: 225 };
const LETTERS = [
  { src: require('../assets/splash/letter-0-m.png'), x: 220, y: 759, w: 195, h: 110 },
  { src: require('../assets/splash/letter-1-a.png'), x: 422, y: 760, w: 104, h: 112 },
  { src: require('../assets/splash/letter-2-t.png'), x: 525, y: 732, w: 77, h: 140 },
  { src: require('../assets/splash/letter-3-s.png'), x: 612, y: 760, w: 81, h: 111 },
  { src: require('../assets/splash/letter-4-u.png'), x: 696, y: 760, w: 129, h: 112 },
  { src: require('../assets/splash/letter-5-r.png'), x: 828, y: 759, w: 86, h: 110 },
  { src: require('../assets/splash/letter-6-u.png'), x: 916, y: 760, w: 126, h: 112 },
];

const BLACK = '#000000';
const WHITE = '#ffffff';
const WHITE_HOLD = 300; // 真っ白のまま待つ（ネイティブの起動画面からつなぐ）
const SHRINK_MS = 1100; // 白が点の大きさまで縮む
const ARC_AT = WHITE_HOLD + SHRINK_MS + 150; // 点が収まったら弧
const ARC_MS = 900;
const TEXT_AT = ARC_AT + ARC_MS + 80; // 弧が描けたら文字
const STAGGER = 95;
const LETTER_MS = 420;
const HOLD = 500; // 全部出てから消えるまで
const REVEAL = 150; // 消え始める少し前に、ホームのカードを登場させ始める（まだ黒に隠れている間に）
const FADE = 400;

export function Splash({ onDone, onReveal }: { onDone: () => void; onReveal: () => void }) {
  const { width, height } = useWindowDimensions();
  const k = Math.min(width * 0.64, 300) / ORIGIN.w; // 元画像 → 画面の倍率
  const [shrink] = useState(() => new Animated.Value(0));
  const [dot] = useState(() => new Animated.Value(0));
  const [arc] = useState(() => new Animated.Value(0));
  const [letters] = useState(() => LETTERS.map(() => new Animated.Value(0)));
  const [out] = useState(() => new Animated.Value(1));
  const done = useRef(false);

  // ロゴは画面の中央。点の中心の画面上の位置と、白が画面を覆い切る大きさを求める
  const left = (width - ORIGIN.w * k) / 2;
  const top = (height - ORIGIN.h * k) / 2;
  const cx = left + (DOT.x + DOT.w / 2 - ORIGIN.x) * k;
  const cy = top + (DOT.y + DOT.h / 2 - ORIGIN.y) * k;
  const small = DOT.w * k; // 点の大きさ
  const big = 2 * Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy)) + 8;

  const finish = () => {
    if (done.current) return;
    done.current = true;
    onDone();
  };

  useEffect(() => {
    const ease = Easing.out(Easing.cubic);
    const at = WHITE_HOLD + SHRINK_MS;
    const draw = Animated.sequence([
      Animated.parallel([
        // 白：画面いっぱいから、点の大きさまで縮む
        Animated.timing(shrink, { toValue: 1, duration: SHRINK_MS, delay: WHITE_HOLD, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
        // 縮み終わったところで、白い円を点の画像に差し替える
        Animated.timing(dot, { toValue: 1, duration: 1, delay: at, useNativeDriver: true }),
        // 弧：左から右へ、なぞるように現れる
        Animated.timing(arc, { toValue: 1, duration: ARC_MS, delay: ARC_AT, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
        // 文字：1文字ずつ、左から滑り込む
        ...letters.map((v, i) => Animated.timing(v, { toValue: 1, duration: LETTER_MS, delay: TEXT_AT + i * STAGGER, easing: ease, useNativeDriver: true })),
      ]),
      Animated.delay(HOLD - REVEAL),
    ]);
    const fade = Animated.sequence([Animated.delay(REVEAL), Animated.timing(out, { toValue: 0, duration: FADE, easing: Easing.inOut(Easing.quad), useNativeDriver: true })]);
    draw.start(({ finished }) => {
      if (!finished) return;
      onReveal();
      fade.start(finish);
    });
    return () => {
      draw.stop();
      fade.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const place = (p: { x: number; y: number; w: number; h: number }) => ({
    position: 'absolute' as const,
    left: (p.x - ORIGIN.x) * k,
    top: (p.y - ORIGIN.y) * k,
    width: p.w * k,
    height: p.h * k,
  });
  const size = shrink.interpolate({ inputRange: [0, 1], outputRange: [big, small] });

  return (
    // ネイティブの起動画面（白地）から切れ目なくつなぐため、描画できたところで起動画面を閉じる
    <Animated.View style={[styles.root, { opacity: out }]} onLayout={() => SplashScreen.hideAsync().catch(() => {})}>
      <Pressable style={styles.root} onPress={finish} accessibilityLabel="matsuru">
        {/* 白い円。最初は画面を覆い、点の位置を中心に縮む */}
        <Animated.View
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: big,
            backgroundColor: WHITE,
            left: Animated.subtract(cx, Animated.divide(size, 2)),
            top: Animated.subtract(cy, Animated.divide(size, 2)),
            opacity: dot.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
          }}
        />
        <View style={{ width: ORIGIN.w * k, height: ORIGIN.h * k }}>
          <Animated.Image source={DOT.src} style={[place(DOT), { tintColor: WHITE, opacity: dot }]} />
          {/* 弧は、幅を 0 から広げる枠で隠して、左から描いているように見せる */}
          <Animated.View style={[place(ARC), { width: arc.interpolate({ inputRange: [0, 1], outputRange: [0, ARC.w * k] }), overflow: 'hidden' }]}>
            <Image source={ARC.src} style={{ width: ARC.w * k, height: ARC.h * k, tintColor: WHITE }} />
          </Animated.View>
          {LETTERS.map((l, i) => (
            <Animated.Image
              key={i}
              source={l.src}
              style={[place(l), { tintColor: WHITE, opacity: letters[i], transform: [{ translateX: letters[i].interpolate({ inputRange: [0, 1], outputRange: [-14 * k, 0] }) }] }]}
            />
          ))}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, backgroundColor: BLACK, alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
});
