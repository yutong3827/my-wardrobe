import { Link, useFocusEffect } from 'expo-router';
import { Image } from 'expo-image';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { wardrobeCategories } from '@/data/mock-wardrobe';
import { fetchItems, type WardrobeItemRecord } from '@/services/wardrobe-service';
import { BottomTabInset, Colors, Spacing } from '@/constants/theme';

export default function WardrobeScreen() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const [items, setItems] = useState<WardrobeItemRecord[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadItems = useCallback(async () => {
    console.log('[WARDROBE_PAGE][FETCH_START] Loading real items from Supabase');
    setIsLoading(true);
    try {
      const nextItems = await fetchItems();
      setItems(nextItems);
      setErrorMessage(null);
      console.log('[WARDROBE_PAGE][FETCH_SUCCESS]', { count: nextItems.length });
    } catch (error) {
      const message = error instanceof Error ? error.message : '读取衣橱失败。';
      setErrorMessage(message);
      console.log('[WARDROBE_PAGE][FETCH_ERROR]', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function initialLoad() {
      if (mounted) {
        await loadItems();
      }
    }

    initialLoad();

    return () => {
      mounted = false;
    };
  }, [loadItems]);

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [loadItems]),
  );

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>衣橱</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              点击任意单品，查看围绕它生成的搭配与历史。
            </Text>
          </View>
          <View style={[styles.countBadge, { backgroundColor: colors.blush, borderColor: colors.border }]}>
            <Text style={[styles.countText, { color: colors.tint }]}>{items.length}</Text>
          </View>
        </View>

        {errorMessage && (
          <View style={[styles.notice, { backgroundColor: colors.backgroundElement, borderColor: colors.border }]}>
            <Text style={[styles.noticeText, { color: colors.textSecondary }]}>{errorMessage}</Text>
          </View>
        )}

        {isLoading && (
          <View style={[styles.notice, { backgroundColor: colors.backgroundElement, borderColor: colors.border }]}>
            <Text style={[styles.noticeText, { color: colors.textSecondary }]}>正在读取 Supabase 衣橱数据...</Text>
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}>
          {wardrobeCategories.map((category, index) => {
            const active = index === 0;
            return (
              <View
                key={category}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: active ? colors.backgroundSelected : colors.backgroundElement,
                    borderColor: active ? colors.backgroundSelected : colors.border,
                  },
                ]}>
                <Text
                  style={[styles.categoryText, { color: active ? colors.text : colors.textSecondary }]}>
                  {category}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.grid}>
          {items.map((item) => (
            <Link key={item.id} href={`/item/${item.id}`} asChild>
              <View
                style={[
                  styles.itemCard,
                  { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                ]}>
                <View style={[styles.itemImage, { backgroundColor: item.color }]}>
                  {item.image_url ? (
                    <Image source={{ uri: item.image_url }} style={styles.realImage} contentFit="cover" />
                  ) : (
                    <>
                      <View style={styles.hangerLine} />
                      <View style={styles.mockGarment} />
                    </>
                  )}
                </View>
                <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={[styles.itemCategory, { color: colors.textSecondary }]} numberOfLines={1}>
                  {item.category}
                </Text>
              </View>
            </Link>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.five,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingHorizontal: Spacing.one,
    paddingBottom: Spacing.three,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: Spacing.one,
    maxWidth: 270,
    fontSize: 13,
    lineHeight: 19,
  },
  countBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 17,
    fontWeight: '800',
  },
  categories: {
    gap: Spacing.two,
    paddingBottom: Spacing.three,
    paddingHorizontal: Spacing.one,
  },
  notice: {
    borderWidth: 1,
    borderRadius: 18,
    padding: Spacing.three,
    marginBottom: Spacing.three,
  },
  noticeText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  categoryChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  itemCard: {
    width: '31.8%',
    borderWidth: 1,
    borderRadius: 18,
    overflow: 'hidden',
    paddingBottom: 10,
  },
  itemImage: {
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
  },
  realImage: {
    width: '100%',
    height: '100%',
  },
  hangerLine: {
    position: 'absolute',
    top: 14,
    width: 34,
    height: 2,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.76)',
  },
  mockGarment: {
    width: '54%',
    height: '48%',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.72)',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.24)',
  },
  itemName: {
    marginTop: 9,
    paddingHorizontal: 9,
    fontSize: 12,
    fontWeight: '800',
  },
  itemCategory: {
    marginTop: 3,
    paddingHorizontal: 9,
    fontSize: 10,
    fontWeight: '600',
  },
});
