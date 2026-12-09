// 雑誌のような活字。日本語はしっぽり明朝、欧文と数字は Cormorant Garamond、題字は Bodoni Moda。
import { BarlowCondensed_800ExtraBold } from '@expo-google-fonts/barlow-condensed/800ExtraBold';
import { BarlowCondensed_800ExtraBold_Italic } from '@expo-google-fonts/barlow-condensed/800ExtraBold_Italic';
import { BodoniModa_500Medium } from '@expo-google-fonts/bodoni-moda/500Medium';
import { CormorantGaramond_300Light } from '@expo-google-fonts/cormorant-garamond/300Light';
import { CormorantGaramond_400Regular } from '@expo-google-fonts/cormorant-garamond/400Regular';
import { CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond/600SemiBold';
import { CormorantGaramond_600SemiBold_Italic } from '@expo-google-fonts/cormorant-garamond/600SemiBold_Italic';
import { DancingScript_700Bold } from '@expo-google-fonts/dancing-script/700Bold';
import { ShipporiMincho_400Regular } from '@expo-google-fonts/shippori-mincho/400Regular';
import { ShipporiMincho_600SemiBold } from '@expo-google-fonts/shippori-mincho/600SemiBold';
import { TextStyle } from 'react-native';

export const FONT_FILES = {
  BarlowCondensed_800ExtraBold,
  BarlowCondensed_800ExtraBold_Italic,
  CormorantGaramond_600SemiBold_Italic,
  BodoniModa_500Medium,
  CormorantGaramond_300Light,
  CormorantGaramond_400Regular,
  CormorantGaramond_600SemiBold,
  DancingScript_700Bold,
  ShipporiMincho_400Regular,
  ShipporiMincho_600SemiBold,
};

export const MASTHEAD = 'BodoniModa_500Medium';
export const MINCHO = 'ShipporiMincho_400Regular';

// 太さごとに書体ファイルを選ぶ（独自フォントは fontWeight が効かないため）
export function fontFor(latin: boolean, weight: TextStyle['fontWeight']): string {
  const w = weight === 'bold' ? 700 : Number(weight) || 400;
  if (latin) return w >= 600 ? 'CormorantGaramond_600SemiBold' : w <= 300 ? 'CormorantGaramond_300Light' : 'CormorantGaramond_400Regular';
  return w >= 600 ? 'ShipporiMincho_600SemiBold' : MINCHO;
}
