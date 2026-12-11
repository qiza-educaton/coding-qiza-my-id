import {
  ArrowRight,
  Clock,
  Compass,
  CopyPlus,
  Crosshair,
  GitBranch,
  Hash,
  ListPlus,
  MessageCircle,
  Palette,
  Radio,
  Repeat,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Split,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import type { BlockCategory, BlockType } from '../types/blocks';

export function BlockTypeIcon({
  type,
  className = 'w-4 h-4 shrink-0',
}: {
  type: BlockType;
  className?: string;
}) {
  switch (type) {
    case 'maju':
      return <ArrowRight className={className} />;
    case 'putar_kanan':
      return <RotateCw className={className} />;
    case 'putar_kiri':
      return <RotateCcw className={className} />;
    case 'hadap_arah':
      return <Compass className={className} />;
    case 'ke_posisi':
      return <Crosshair className={className} />;
    case 'katakan':
      return <MessageCircle className={className} />;
    case 'ganti_kostum':
      return <Smile className={className} />;
    case 'mainkan_suara':
      return <Volume2 className={className} />;
    case 'tunggu':
      return <Clock className={className} />;
    case 'ulangi':
      return <Repeat className={className} />;
    case 'jika_warna':
      return <Palette className={className} />;
    case 'jika_maka':
      return <GitBranch className={className} />;
    case 'jika_maka_sebaliknya':
      return <Split className={className} />;
    case 'atur_variabel':
      return <Hash className={className} />;
    case 'ubah_variabel':
      return <TrendingUp className={className} />;
    case 'siarkan_pesan':
    case 'ketika_terima_pesan':
      return <Radio className={className} />;
    case 'klon_diri':
      return <CopyPlus className={className} />;
    case 'tambah_daftar':
      return <ListPlus className={className} />;
  }
}

export function CategoryIcon({
  category,
  className = 'w-4 h-4 shrink-0',
}: {
  category: BlockCategory;
  className?: string;
}) {
  switch (category) {
    case 'gerak':
      return <ArrowRight className={className} />;
    case 'tampilan_suara':
      return <Volume2 className={className} />;
    case 'kontrol':
      return <Repeat className={className} />;
    case 'variabel':
      return <SlidersHorizontal className={className} />;
    case 'lanjutan_11_20':
      return <Sparkles className={className} />;
  }
}

export function getShortCategoryLabel(category: BlockCategory): string {
  switch (category) {
    case 'gerak':
      return 'Gerak';
    case 'tampilan_suara':
      return 'Suara';
    case 'kontrol':
      return 'Kontrol';
    case 'variabel':
      return 'Skor';
    case 'lanjutan_11_20':
      return 'Lvl 11+';
  }
}
