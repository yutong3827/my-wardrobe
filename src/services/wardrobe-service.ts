import { decode } from 'base64-arraybuffer';

import { wardrobeItems } from '@/data/mock-wardrobe';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type WardrobeItemRecord = {
  id: string;
  name: string;
  category: string;
  color: string;
  image_url?: string | null;
  created_at?: string;
};

export type OutfitRecord = {
  id: string;
  core_item_id: string;
  title: string;
  image_url: string;
  color: string;
  item_ids: string[];
  pieces: string[];
  created_at: string;
};

export const MOCK_TRY_ON_IMAGE_URL =
  'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=75';

function assertSupabase() {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.');
  }

  return supabase;
}

export async function fetchItems(): Promise<WardrobeItemRecord[]> {
  const client = assertSupabase();
  console.log('[SUPABASE][ITEMS][FETCH_START] Fetching items from items table');

  const { data, error } = await client
    .from('items')
    .select('id, name, category, color, image_url, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    console.log('[SUPABASE][ITEMS][FETCH_ERROR]', error);
    throw error;
  }

  console.log('[SUPABASE][ITEMS][FETCH_SUCCESS]', { count: data?.length ?? 0 });
  return data ?? [];
}

export async function fetchOutfitsByItemId(itemId: string): Promise<OutfitRecord[]> {
  const client = assertSupabase();
  console.log('[SUPABASE][OUTFITS][FETCH_START] Fetching outfits containing item', { itemId });

  const { data, error } = await client
    .from('outfits')
    .select('id, core_item_id, title, image_url, color, item_ids, pieces, created_at')
    .contains('item_ids', [itemId])
    .order('created_at', { ascending: false });

  if (error) {
    console.log('[SUPABASE][OUTFITS][FETCH_ERROR]', error);
    throw error;
  }

  console.log('[SUPABASE][OUTFITS][FETCH_SUCCESS]', { itemId, count: data?.length ?? 0 });
  return data ?? [];
}

export async function saveOutfit(input: {
  coreItemId: string;
  title: string;
  color: string;
  itemIds: string[];
  pieces: string[];
  imageUrl?: string;
}): Promise<OutfitRecord> {
  const client = assertSupabase();
  const imageUrl = input.imageUrl ?? MOCK_TRY_ON_IMAGE_URL;
  console.log('[SUPABASE][OUTFITS][INSERT_START] Saving outfit', {
    coreItemId: input.coreItemId,
    itemIds: input.itemIds,
    imageUrl,
  });

  const { data, error } = await client
    .from('outfits')
    .insert({
      core_item_id: input.coreItemId,
      title: input.title,
      image_url: imageUrl,
      color: input.color,
      item_ids: input.itemIds,
      pieces: input.pieces,
    })
    .select('id, core_item_id, title, image_url, color, item_ids, pieces, created_at')
    .single();

  if (error) {
    console.log('[SUPABASE][OUTFITS][INSERT_ERROR]', error);
    throw error;
  }

  console.log('[SUPABASE][OUTFITS][INSERT_SUCCESS]', data);
  return data;
}

export async function uploadWardrobeImage(params: {
  fileName: string;
  base64: string;
  contentType: string;
}) {
  const client = assertSupabase();
  const path = `${Date.now()}-${params.fileName}`;
  console.log('[SUPABASE][STORAGE][UPLOAD_START] Uploading wardrobe image', {
    bucket: 'wardrobe-images',
    path,
    contentType: params.contentType,
  });

  const { error } = await client.storage
    .from('wardrobe-images')
    .upload(path, decode(params.base64), {
      contentType: params.contentType,
      upsert: false,
    });

  if (error) {
    console.log('[SUPABASE][STORAGE][UPLOAD_ERROR]', error);
    throw error;
  }

  const { data } = client.storage.from('wardrobe-images').getPublicUrl(path);
  console.log('[SUPABASE][STORAGE][UPLOAD_SUCCESS]', { publicUrl: data.publicUrl });
  return data.publicUrl;
}

export async function createItem(input: {
  name: string;
  category: string;
  color: string;
  imageUrl: string;
}) {
  const client = assertSupabase();
  console.log('[SUPABASE][ITEMS][INSERT_START] Creating item', input);

  const { data, error } = await client
    .from('items')
    .insert({
      name: input.name,
      category: input.category,
      color: input.color,
      image_url: input.imageUrl,
    })
    .select('id, name, category, color, image_url, created_at')
    .single();

  if (error) {
    console.log('[SUPABASE][ITEMS][INSERT_ERROR]', error);
    throw error;
  }

  console.log('[SUPABASE][ITEMS][INSERT_SUCCESS]', data);
  return data;
}
