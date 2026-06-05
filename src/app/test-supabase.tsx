import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

type CheckResult = {
  label: string;
  ok: boolean;
  detail: string;
};

export default function TestSupabaseScreen() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const [results, setResults] = useState<CheckResult[]>([]);
  const [isChecking, setIsChecking] = useState(false);

  async function runChecks() {
    setIsChecking(true);

    const nextResults: CheckResult[] = [
      {
        label: '环境变量',
        ok: isSupabaseConfigured,
        detail: isSupabaseConfigured
          ? '已读取 EXPO_PUBLIC_SUPABASE_URL 和 EXPO_PUBLIC_SUPABASE_ANON_KEY。'
          : '未读取到 Supabase 环境变量，请重启 Expo 开发服务。',
      },
    ];

    if (!supabase) {
      setResults(nextResults);
      setIsChecking(false);
      return;
    }

    const itemsResult = await supabase.from('items').select('id').limit(1);
    nextResults.push({
      label: 'items 表',
      ok: !itemsResult.error,
      detail: itemsResult.error?.message ?? `连接成功，返回 ${itemsResult.data?.length ?? 0} 条测试数据。`,
    });

    const outfitsResult = await supabase.from('outfits').select('id').limit(1);
    nextResults.push({
      label: 'outfits 表',
      ok: !outfitsResult.error,
      detail: outfitsResult.error?.message ?? `连接成功，返回 ${outfitsResult.data?.length ?? 0} 条测试数据。`,
    });

    const storageResult = await supabase.storage.from('wardrobe-images').list('', { limit: 1 });
    nextResults.push({
      label: 'wardrobe-images 存储桶',
      ok: !storageResult.error,
      detail: storageResult.error?.message ?? 'Storage bucket 可访问。',
    });

    setResults(nextResults);
    setIsChecking(false);
  }

  useEffect(() => {
    runChecks();
  }, []);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>Supabase 连接测试</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          用来确认本地环境变量、数据库表和 Storage bucket 是否已经连通。
        </Text>

        <Pressable
          onPress={runChecks}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: colors.tint, opacity: pressed || isChecking ? 0.78 : 1 },
          ]}>
          <Text style={styles.buttonText}>{isChecking ? '检查中...' : '重新检查'}</Text>
        </Pressable>

        <View style={styles.list}>
          {results.map((result) => (
            <View
              key={result.label}
              style={[
                styles.card,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                {result.ok ? '通过' : '失败'} · {result.label}
              </Text>
              <Text style={[styles.cardText, { color: colors.textSecondary }]}>{result.detail}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          正确地址是 /test-supabase，不是 /test-supabase.html。
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
  },
  button: {
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.two,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  list: {
    gap: Spacing.three,
  },
  card: {
    borderWidth: 1,
    borderRadius: 20,
    padding: Spacing.three,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  cardText: {
    marginTop: Spacing.one,
    fontSize: 13,
    lineHeight: 19,
  },
  hint: {
    marginTop: Spacing.two,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
});
