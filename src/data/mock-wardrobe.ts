export const wardrobeCategories = [
  '全部',
  '春秋上衣',
  '春秋裤子',
  '夏季上衣',
  '夏季裤子',
  '冬季上衣',
  '冬季裤子',
  '裙子',
  '鞋子',
  '包 / 帽子 / 围巾',
];

export const wardrobeItems = [
  { id: 'cream-knit', name: '奶油针织衫', category: '春秋上衣', color: '#F0DAD6' },
  { id: 'mist-shirt', name: '雾粉衬衫', category: '春秋上衣', color: '#E8D6B8' },
  { id: 'champagne-jacket', name: '香槟短外套', category: '春秋上衣', color: '#EFE5DA' },
  { id: 'gray-cardigan', name: '柔灰开衫', category: '春秋上衣', color: '#DED6D4' },
  { id: 'pearl-top', name: '珍珠白上衣', category: '夏季上衣', color: '#F7ECE8' },
  { id: 'rose-shirt', name: '玫瑰米衬衫', category: '春秋上衣', color: '#EED8D0' },
  { id: 'linen-pants', name: '亚麻直筒裤', category: '夏季裤子', color: '#E7D8C6' },
  { id: 'wool-pants', name: '暖灰毛呢裤', category: '冬季裤子', color: '#CFC6C4' },
  { id: 'ivory-skirt', name: '象牙半裙', category: '裙子', color: '#F4E9E0' },
  { id: 'soft-loafers', name: '浅杏乐福鞋', category: '鞋子', color: '#DEC9AE' },
  { id: 'blush-bag', name: '豆沙小方包', category: '包 / 帽子 / 围巾', color: '#DDB8B5' },
  { id: 'silk-scarf', name: '香槟丝巾', category: '包 / 帽子 / 围巾', color: '#E8D6B8' },
];

export const stylingLooks = [
  {
    id: 'commute',
    title: '柔和通勤',
    note: '低饱和上衣配直筒裤，干净、轻盈，适合日常上班。',
    color: '#EED8D0',
    pieces: ['核心单品', '直筒裤', '浅口鞋', '小方包'],
  },
  {
    id: 'weekend',
    title: '周末轻松',
    note: '保留舒适廓形，用浅色鞋包把整体提亮。',
    color: '#E8D6B8',
    pieces: ['核心单品', '牛仔裤', '乐福鞋', '软呢帽'],
  },
  {
    id: 'daily-chic',
    title: '精致日常',
    note: '淡粉和香槟色呼应，适合约会、聚会或轻正式场景。',
    color: '#F3D8D5',
    pieces: ['核心单品', '半裙', '细跟鞋', '丝巾'],
  },
];

export const relatedHistory = [
  { id: 'h1', title: '周一柔和通勤', date: '今天保存', color: '#EED8D0', pieces: '4 件单品' },
  { id: 'h2', title: '咖啡约会搭配', date: '昨天保存', color: '#E8D6B8', pieces: '5 件单品' },
  { id: 'h3', title: '周末浅色出门', date: '上周保存', color: '#F3D8D5', pieces: '4 件单品' },
];

export const savedOutfits = [
  {
    id: 'fixed-1',
    title: '周一柔和通勤',
    date: '今天保存',
    color: '#EED8D0',
    pieces: ['奶油针织衫', '亚麻直筒裤', '浅杏乐福鞋', '豆沙小方包'],
  },
  {
    id: 'fixed-2',
    title: '咖啡约会搭配',
    date: '昨天保存',
    color: '#E8D6B8',
    pieces: ['奶油针织衫', '象牙半裙', '浅杏乐福鞋', '香槟丝巾'],
  },
  {
    id: 'fixed-3',
    title: '周末浅色出门',
    date: '上周保存',
    color: '#F3D8D5',
    pieces: ['奶油针织衫', '暖灰毛呢裤', '豆沙小方包'],
  },
  {
    id: 'fixed-4',
    title: '午后美术馆',
    date: '5 月 28 日',
    color: '#EFE5DA',
    pieces: ['奶油针织衫', '象牙半裙', '香槟丝巾'],
  },
  {
    id: 'fixed-5',
    title: '轻正式晚餐',
    date: '5 月 24 日',
    color: '#DED6D4',
    pieces: ['奶油针织衫', '暖灰毛呢裤', '浅杏乐福鞋'],
  },
  {
    id: 'fixed-6',
    title: '周末短途',
    date: '5 月 20 日',
    color: '#F4E9E0',
    pieces: ['奶油针织衫', '亚麻直筒裤', '豆沙小方包'],
  },
];
