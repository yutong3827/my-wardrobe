import { Link, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { wardrobeCategories, wardrobeItems as mockWardrobeItems } from '@/data/mock-wardrobe';
import {
  fetchItems,
  fetchOutfitsByItemId,
  MOCK_TRY_ON_IMAGE_URL,
  saveOutfit,
  type WardrobeItemRecord,
} from '@/services/wardrobe-service';
import { Colors, Spacing } from '@/constants/theme';

type WardrobeItem = WardrobeItemRecord;
type DisplayOutfit = {
  id: string;
  title: string;
  date: string;
  color: string;
  pieces: string[];
  itemIds: string[];
  imageUrl: string;
};

const mockTryOnColors = ['#EED8D0', '#E8D6B8', '#F3D8D5', '#EFE5DA', '#DED6D4', '#F4E9E0'];

function waitForMockGeneration() {
  const delay = 3000 + Math.floor(Math.random() * 2000);
  return new Promise((resolve) => setTimeout(resolve, delay));
}

function createMockOutfit(source: 'manual' | 'auto', selectedItems: WardrobeItem[]): DisplayOutfit {
  const color = mockTryOnColors[Math.floor(Math.random() * mockTryOnColors.length)];
  const titlePrefix = source === 'manual' ? '手动搭配' : 'AI 盲盒搭配';

  return {
    id: `${source}-${Date.now()}`,
    title: `${titlePrefix} ${selectedItems.length} 件`,
    date: '刚刚生成',
    color,
    pieces: selectedItems.map((selectedItem) => selectedItem.name),
    itemIds: selectedItems.map((selectedItem) => selectedItem.id),
    imageUrl: MOCK_TRY_ON_IMAGE_URL,
  };
}

function pickAutoItems(coreItem: WardrobeItem, sourceItems: WardrobeItem[]) {
  const requiredCategories = ['春秋裤子', '夏季裤子', '冬季裤子', '裙子', '鞋子', '包 / 帽子 / 围巾'];
  const picked = [coreItem];

  requiredCategories.forEach((category) => {
    const candidates = sourceItems.filter((entry) => entry.category === category && entry.id !== coreItem.id);
    const candidate = candidates[Math.floor(Math.random() * candidates.length)];

    if (candidate && picked.length < 5) {
      picked.push(candidate);
    }
  });

  return picked;
}

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const mockItems = mockWardrobeItems as WardrobeItem[];
  const item = items.find((entry) => entry.id === id) ?? mockItems.find((entry) => entry.id === id) ?? items[0];
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(id ? [id] : []);
  const [outfits, setOutfits] = useState<DisplayOutfit[]>([]);
  const [pendingOutfit, setPendingOutfit] = useState<DisplayOutfit | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [loadMessage, setLoadMessage] = useState<string | null>(null);

  const selectableCategories = useMemo(
    () => wardrobeCategories.filter((category) => category !== '全部'),
    [],
  );

  useEffect(() => {
    let mounted = true;

    async function loadData() {
      try {
        console.log('[ITEM_DETAIL][FETCH_START]', { itemId: id });
        const nextItems = await fetchItems();
        const nextItem = nextItems.find((entry) => entry.id === id);

        if (!nextItem) {
          console.log('[ITEM_DETAIL][FETCH_ITEM_MISSING]', { itemId: id, count: nextItems.length });
          if (mounted) {
            setItems(nextItems);
            setOutfits([]);
            setLoadMessage('没有在 Supabase items 表中找到当前单品。请从衣橱首页点击真实单品进入。');
          }
          return;
        }

        const nextOutfits = await fetchOutfitsByItemId(nextItem.id);

        if (mounted) {
          setItems(nextItems);
          setSelectedIds([nextItem.id]);
          setOutfits(
            nextOutfits.map((outfit) => ({
              id: outfit.id,
              title: outfit.title,
              date: outfit.created_at,
              color: outfit.color,
              pieces: outfit.pieces,
              itemIds: outfit.item_ids,
              imageUrl: outfit.image_url,
            })),
          );
          setLoadMessage(null);
          console.log('[ITEM_DETAIL][FETCH_SUCCESS]', {
            itemId: nextItem.id,
            items: nextItems.length,
            outfits: nextOutfits.length,
          });
        }
      } catch (error) {
        console.log('[ITEM_DETAIL][FETCH_ERROR]', error);
        if (mounted) {
          setItems([]);
          setOutfits([]);
          setLoadMessage(error instanceof Error ? error.message : '读取单品详情失败。');
        }
      }
    }

    loadData();

    return () => {
      mounted = false;
    };
  }, [id]);

  function toggleItem(itemId: string) {
    if (itemId === item.id) {
      return;
    }

    setSelectedIds((current) =>
      current.includes(itemId)
        ? current.filter((selectedId) => selectedId !== itemId)
        : [...current, itemId],
    );
  }

  async function handleManualGenerate() {
    if (!item) {
      return;
    }

    const selectedItems = items.filter((entry) => selectedIds.includes(entry.id));
    console.log('[ITEM_DETAIL][MANUAL_GENERATE_START]', {
      selectedIds,
      selectedNames: selectedItems.map((entry) => entry.name),
    });

    setIsDrawerOpen(false);
    setPendingOutfit(null);
    setSaveMessage(null);
    setIsGenerating(true);
    await waitForMockGeneration();
    setPendingOutfit(createMockOutfit('manual', selectedItems));
    setIsGenerating(false);
    console.log('[ITEM_DETAIL][MANUAL_GENERATE_SUCCESS] Mock outfit generated only; no paid AI called.');
  }

  async function handleAutoGenerate() {
    if (!item) {
      return;
    }

    const autoItems = pickAutoItems(item, items);
    console.log('[ITEM_DETAIL][AUTO_GENERATE_START]', {
      itemId: item.id,
      pickedIds: autoItems.map((entry) => entry.id),
      pickedNames: autoItems.map((entry) => entry.name),
    });

    setSelectedIds(autoItems.map((entry) => entry.id));
    setPendingOutfit(null);
    setSaveMessage(null);
    setIsGenerating(true);
    await waitForMockGeneration();
    setPendingOutfit(createMockOutfit('auto', autoItems));
    setIsGenerating(false);
    console.log('[ITEM_DETAIL][AUTO_GENERATE_SUCCESS] Mock outfit generated only; no paid AI called.');
  }

  async function handleSavePendingOutfit() {
    if (!pendingOutfit) {
      return;
    }

    try {
      console.log('[ITEM_DETAIL][OUTFIT_SAVE_START]', {
        coreItemId: item.id,
        itemIds: pendingOutfit.itemIds,
        imageUrl: pendingOutfit.imageUrl,
      });
      const saved = await saveOutfit({
        coreItemId: item.id,
        title: pendingOutfit.title,
        color: pendingOutfit.color,
        itemIds: pendingOutfit.itemIds,
        pieces: pendingOutfit.pieces,
        imageUrl: pendingOutfit.imageUrl,
      });

      setOutfits((current) => [
        {
          id: saved.id,
          title: saved.title,
          date: saved.created_at,
          color: saved.color,
          pieces: saved.pieces,
          itemIds: saved.item_ids,
          imageUrl: saved.image_url,
        },
        ...current,
      ]);

      setPendingOutfit(null);
      setSaveMessage('已保存为固定穿搭。');
      console.log('[ITEM_DETAIL][OUTFIT_SAVE_SUCCESS]', saved);
    } catch (error) {
      console.log('[ITEM_DETAIL][OUTFIT_SAVE_ERROR]', error);
      setSaveMessage(error instanceof Error ? error.message : '保存失败，请检查 Supabase 配置。');
    }
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <Link href="/wardrobe" style={[styles.backText, { color: colors.tint }]}>
            返回衣橱
          </Link>
          <Text style={[styles.category, { color: colors.textSecondary }]}>{item.category}</Text>
        </View>

        {loadMessage && (
          <View
            style={[
              styles.saveMessage,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <Text style={[styles.saveMessageText, { color: colors.textSecondary }]}>{loadMessage}</Text>
          </View>
        )}

        <View style={[styles.heroImage, { backgroundColor: item.color }]}>
          {item.image_url ? (
            <Image source={{ uri: item.image_url }} style={styles.realHeroImage} contentFit="cover" />
          ) : (
            <>
              <View style={styles.heroHanger} />
              <View style={styles.heroGarment} />
            </>
          )}
        </View>

        <View style={styles.itemHeader}>
          <Text style={[styles.title, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            默认展示已保存的固定搭配。只有你主动选择时，才进入 AI/Mock 生成流程。
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={() => setIsDrawerOpen(true)}
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: colors.tint, opacity: pressed ? 0.82 : 1 },
            ]}>
            <Text style={styles.primaryButtonText}>✨ 自己搭配</Text>
          </Pressable>

          <Pressable
            onPress={handleAutoGenerate}
            style={({ pressed }) => [
              styles.secondaryButton,
              {
                backgroundColor: colors.backgroundElement,
                borderColor: colors.border,
                opacity: pressed ? 0.72 : 1,
              },
            ]}>
            <Text style={[styles.secondaryButtonText, { color: colors.text }]}>🤖 AI 一键穿搭</Text>
          </Pressable>
        </View>

        {isGenerating && (
          <View
            style={[
              styles.generationPanel,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <View style={[styles.loadingOrb, { backgroundColor: colors.backgroundSelected }]}>
              <Text style={[styles.loadingSpark, { color: colors.tint }]}>✨</Text>
            </View>
            <View style={styles.generationTextBlock}>
              <Text style={[styles.generationTitle, { color: colors.text }]}>正在生成 Mock 试穿图</Text>
              <Text style={[styles.generationText, { color: colors.textSecondary }]}>
                模拟 3-5 秒生成过程，不会调用真实 AI，也不会产生费用。
              </Text>
            </View>
          </View>
        )}

        {pendingOutfit && !isGenerating && (
          <View
            style={[
              styles.pendingCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <View style={[styles.pendingImage, { backgroundColor: pendingOutfit.color }]}>
              <View style={styles.mockHead} />
              <View style={styles.mockBody} />
              <View style={styles.mockSkirt} />
            </View>
            <View style={styles.pendingInfo}>
              <Text style={[styles.pendingTitle, { color: colors.text }]}>{pendingOutfit.title}</Text>
              <Text style={[styles.pendingText, { color: colors.textSecondary }]}>
                已根据 {pendingOutfit.pieces.length} 件单品生成。满意后可保存为固定穿搭。
              </Text>
              <View style={styles.thumbRow}>
                {pendingOutfit.pieces.slice(0, 5).map((piece, index) => (
                  <View
                    key={`${pendingOutfit.id}-${piece}`}
                    style={[
                      styles.thumb,
                      {
                        backgroundColor: index === 0 ? item.color : colors.background,
                        borderColor: colors.border,
                      },
                    ]}
                  />
                ))}
              </View>
              <Pressable
                onPress={handleSavePendingOutfit}
                style={({ pressed }) => [
                  styles.savePendingButton,
                  { backgroundColor: colors.tint, opacity: pressed ? 0.82 : 1 },
                ]}>
                <Text style={styles.savePendingText}>保存该搭配</Text>
              </Pressable>
            </View>
          </View>
        )}

        {saveMessage && (
          <View
            style={[
              styles.saveMessage,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <Text style={[styles.saveMessageText, { color: colors.textSecondary }]}>{saveMessage}</Text>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>已保存固定穿搭</Text>
          <Text style={[styles.sectionMeta, { color: colors.textSecondary }]}>{outfits.length} 套</Text>
        </View>

        <View style={styles.outfitGrid}>
          {outfits.map((outfit) => (
            <View
              key={outfit.id}
              style={[
                styles.outfitCard,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <View style={[styles.outfitImage, { backgroundColor: outfit.color }]}>
                {outfit.imageUrl ? (
                  <Image source={{ uri: outfit.imageUrl }} style={styles.realOutfitImage} contentFit="cover" />
                ) : (
                  <>
                    <View style={styles.mockHead} />
                    <View style={styles.mockBody} />
                    <View style={styles.mockSkirt} />
                  </>
                )}
              </View>

              <View style={styles.outfitInfo}>
                <Text style={[styles.outfitTitle, { color: colors.text }]} numberOfLines={1}>
                  {outfit.title}
                </Text>
                <Text style={[styles.outfitDate, { color: colors.textSecondary }]}>{outfit.date}</Text>
                <View style={styles.thumbRow}>
                  {outfit.pieces.slice(0, 4).map((piece, index) => (
                    <View
                      key={`${outfit.id}-${piece}`}
                      style={[
                        styles.thumb,
                        {
                          backgroundColor: index === 0 ? item.color : colors.background,
                          borderColor: colors.border,
                        },
                      ]}
                    />
                  ))}
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal
        visible={isDrawerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsDrawerOpen(false)}>
        <View style={styles.modalLayer}>
          <Pressable style={styles.backdrop} onPress={() => setIsDrawerOpen(false)} />
          <SafeAreaView style={[styles.drawer, { backgroundColor: colors.background }]}>
            <View style={styles.drawerHandle} />
            <View style={styles.drawerHeader}>
              <View>
                <Text style={[styles.drawerTitle, { color: colors.text }]}>自己搭配</Text>
                <Text style={[styles.drawerSubtitle, { color: colors.textSecondary }]}>
                  已固定核心单品，可继续选择裤子、鞋子、包包等。
                </Text>
              </View>
              <Pressable onPress={() => setIsDrawerOpen(false)} hitSlop={10}>
                <Text style={[styles.closeText, { color: colors.tint }]}>关闭</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.drawerContent}>
              {selectableCategories.map((category) => {
                const categoryItems = items.filter((entry) => entry.category === category);

                if (categoryItems.length === 0) {
                  return null;
                }

                return (
                  <View key={category} style={styles.categorySection}>
                    <Text style={[styles.drawerCategoryTitle, { color: colors.text }]}>{category}</Text>
                    <View style={styles.drawerGrid}>
                      {categoryItems.map((entry) => {
                        const selected = selectedIds.includes(entry.id);
                        const core = entry.id === item.id;

                        return (
                          <Pressable
                            key={entry.id}
                            onPress={() => toggleItem(entry.id)}
                            style={({ pressed }) => [
                              styles.selectorCard,
                              {
                                backgroundColor: selected
                                  ? colors.backgroundSelected
                                  : colors.backgroundElement,
                                borderColor: selected ? colors.tint : colors.border,
                                opacity: pressed && !core ? 0.72 : 1,
                              },
                            ]}>
                            <View style={[styles.selectorImage, { backgroundColor: entry.color }]}>
                              <View style={styles.selectorGarment} />
                            </View>
                            <Text style={[styles.selectorName, { color: colors.text }]} numberOfLines={1}>
                              {entry.name}
                            </Text>
                            <Text style={[styles.selectorMeta, { color: colors.textSecondary }]}>
                              {core ? '核心单品' : selected ? '已选中' : '点击选择'}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
            </ScrollView>

            <View style={[styles.drawerFooter, { borderTopColor: colors.border }]}>
              <Text style={[styles.selectedCount, { color: colors.textSecondary }]}>
                已选 {selectedIds.length} 件
              </Text>
              <Pressable
                onPress={handleManualGenerate}
                style={({ pressed }) => [
                  styles.generateButton,
                  { backgroundColor: colors.tint, opacity: pressed ? 0.82 : 1 },
                ]}>
                <Text style={styles.generateButtonText}>确认搭配并生成试穿图</Text>
              </Pressable>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: Spacing.four,
    paddingBottom: Spacing.five,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  backText: {
    fontSize: 14,
    fontWeight: '800',
  },
  category: {
    fontSize: 13,
    fontWeight: '700',
  },
  heroImage: {
    height: 360,
    borderRadius: 32,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  realHeroImage: {
    width: '100%',
    height: '100%',
  },
  heroHanger: {
    position: 'absolute',
    top: 40,
    width: 88,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.78)',
  },
  heroGarment: {
    width: '48%',
    height: '52%',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.72)',
    borderTopLeftRadius: 54,
    borderTopRightRadius: 54,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.24)',
  },
  itemHeader: {
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: Spacing.one,
    fontSize: 14,
    lineHeight: 21,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  primaryButton: {
    flex: 1.1,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButton: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '800',
  },
  generationPanel: {
    marginTop: Spacing.three,
    borderWidth: 1,
    borderRadius: 24,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  loadingOrb: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingSpark: {
    fontSize: 22,
  },
  generationTextBlock: {
    flex: 1,
  },
  generationTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  generationText: {
    marginTop: Spacing.one,
    fontSize: 12,
    lineHeight: 18,
  },
  pendingCard: {
    marginTop: Spacing.three,
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: 26,
  },
  pendingImage: {
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingInfo: {
    padding: Spacing.three,
  },
  pendingTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  pendingText: {
    marginTop: Spacing.one,
    fontSize: 13,
    lineHeight: 19,
  },
  savePendingButton: {
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.three,
  },
  savePendingText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  saveMessage: {
    marginTop: Spacing.three,
    borderWidth: 1,
    borderRadius: 18,
    padding: Spacing.three,
  },
  saveMessageText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: Spacing.five,
    marginBottom: Spacing.three,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  sectionMeta: {
    fontSize: 12,
    fontWeight: '700',
  },
  outfitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  outfitCard: {
    width: '47.7%',
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: 24,
  },
  outfitImage: {
    height: 210,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  realOutfitImage: {
    width: '100%',
    height: '100%',
  },
  mockHead: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.68)',
  },
  mockBody: {
    width: 78,
    height: 88,
    marginTop: 7,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.44)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.72)',
  },
  mockSkirt: {
    width: 94,
    height: 68,
    marginTop: -7,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.32)',
  },
  outfitInfo: {
    padding: Spacing.three,
  },
  outfitTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  outfitDate: {
    marginTop: Spacing.one,
    fontSize: 12,
    fontWeight: '600',
  },
  thumbRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: Spacing.two,
  },
  thumb: {
    width: 26,
    height: 26,
    borderRadius: 9,
    borderWidth: 1,
  },
  modalLayer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(53,45,49,0.36)',
  },
  drawer: {
    maxHeight: '88%',
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    overflow: 'hidden',
  },
  drawerHandle: {
    width: 44,
    height: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(129,114,119,0.32)',
    alignSelf: 'center',
    marginTop: Spacing.two,
    marginBottom: Spacing.three,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  drawerTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
  },
  drawerSubtitle: {
    maxWidth: 260,
    marginTop: Spacing.one,
    fontSize: 13,
    lineHeight: 19,
  },
  closeText: {
    fontSize: 14,
    fontWeight: '800',
  },
  drawerContent: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    gap: Spacing.four,
  },
  categorySection: {
    gap: Spacing.two,
  },
  drawerCategoryTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  drawerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  selectorCard: {
    width: '31.8%',
    borderWidth: 1,
    borderRadius: 18,
    overflow: 'hidden',
    paddingBottom: Spacing.two,
  },
  selectorImage: {
    height: 92,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorGarment: {
    width: '52%',
    height: '48%',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.72)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.24)',
  },
  selectorName: {
    marginTop: 8,
    paddingHorizontal: 8,
    fontSize: 11,
    fontWeight: '800',
  },
  selectorMeta: {
    marginTop: 3,
    paddingHorizontal: 8,
    fontSize: 10,
    fontWeight: '700',
  },
  drawerFooter: {
    borderTopWidth: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.three,
    gap: Spacing.two,
  },
  selectedCount: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  generateButton: {
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
