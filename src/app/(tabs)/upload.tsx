import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { uploadWardrobeImage, createItem } from '@/services/wardrobe-service';
import { Colors, Spacing } from '@/constants/theme';

export default function UploadScreen() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const [name, setName] = useState('新上传单品');
  const [category, setCategory] = useState('春秋上衣');
  const [status, setStatus] = useState('选择图片后会上传到 Supabase Storage。');
  const [isUploading, setIsUploading] = useState(false);

  async function handleWebImageUpload() {
    if (Platform.OS !== 'web') {
      setStatus('当前上传示例优先支持 Web/PWA。Expo Go 原生端后续可接 expo-image-picker。');
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const file = input.files?.[0];

      if (!file) {
        return;
      }

      setIsUploading(true);
      setStatus('正在上传图片...');
      console.log('[UPLOAD_PAGE][START] Selected image for upload', {
        name: file.name,
        type: file.type,
        size: file.size,
      });

      try {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = String(reader.result);
            resolve(result.split(',')[1] ?? '');
          };
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        });

        const imageUrl = await uploadWardrobeImage({
          fileName: file.name,
          base64,
          contentType: file.type,
        });
        console.log('[UPLOAD_PAGE][STORAGE_SUCCESS]', { imageUrl });

        const item = await createItem({
          name,
          category,
          color: '#F0DAD6',
          imageUrl,
        });
        console.log('[UPLOAD_PAGE][ITEM_INSERT_SUCCESS]', item);

        setStatus('上传成功，正在返回衣橱并刷新数据。');
        router.replace('/wardrobe');
      } catch (error) {
        console.log('[UPLOAD_PAGE][ERROR]', error);
        setStatus(error instanceof Error ? error.message : '上传失败，请检查 Supabase 配置。');
      } finally {
        setIsUploading(false);
      }
    };
    input.click();
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>上传单品</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          当前是静态占位页。后续会在这里接入拍照、相册选择和 AI 入库确认。
        </Text>

        <View style={[styles.uploadPanel, { backgroundColor: colors.backgroundElement, borderColor: colors.border }]}>
          <View style={[styles.plusCircle, { backgroundColor: colors.backgroundSelected }]}>
            <Text style={[styles.plus, { color: colors.tint }]}>＋</Text>
          </View>
          <Text style={[styles.panelTitle, { color: colors.text }]}>添加一件新衣服</Text>
          <Text style={[styles.panelText, { color: colors.textSecondary }]}>
            上传后写入 Supabase Storage 与 items 表。
          </Text>

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="单品名称"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
            ]}
          />
          <TextInput
            value={category}
            onChangeText={setCategory}
            placeholder="分类"
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
            ]}
          />

          <Pressable
            onPress={handleWebImageUpload}
            style={({ pressed }) => [
              styles.uploadButton,
              { backgroundColor: colors.tint, opacity: pressed || isUploading ? 0.78 : 1 },
            ]}>
            <Text style={styles.uploadButtonText}>{isUploading ? '上传中...' : '选择图片并上传'}</Text>
          </Pressable>

          <Text style={[styles.statusText, { color: colors.textSecondary }]}>{status}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: Spacing.four,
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
  uploadPanel: {
    marginTop: Spacing.five,
    minHeight: 320,
    borderWidth: 1,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  plusCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: {
    fontSize: 38,
    lineHeight: 42,
    fontWeight: '600',
  },
  panelTitle: {
    marginTop: Spacing.three,
    fontSize: 18,
    fontWeight: '800',
  },
  panelText: {
    marginTop: Spacing.one,
    maxWidth: 240,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 19,
  },
  input: {
    alignSelf: 'stretch',
    height: 46,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.three,
    fontSize: 14,
    fontWeight: '700',
  },
  uploadButton: {
    alignSelf: 'stretch',
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.three,
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  statusText: {
    marginTop: Spacing.three,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
});
