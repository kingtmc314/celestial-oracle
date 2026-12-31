export type ElementKey = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';

/** Personal "aura" palette keyed by BaZi Day Master element (rgb triplets for canvas/CSS). */
export const ELEMENT_AURA: Record<
  ElementKey,
  { rgb: string; hex: string; zh: string; en: string }
> = {
  Wood: { rgb: '52,211,153', hex: '#34d399', zh: '木・青碧靈氣', en: 'Wood · Jade Aura' },
  Fire: { rgb: '251,113,133', hex: '#fb7185', zh: '火・赤焰靈氣', en: 'Fire · Ember Aura' },
  Earth: { rgb: '245,180,60', hex: '#f5b43c', zh: '土・琥珀靈氣', en: 'Earth · Amber Aura' },
  Metal: { rgb: '203,213,225', hex: '#cbd5e1', zh: '金・銀白靈氣', en: 'Metal · Silver Aura' },
  Water: { rgb: '56,189,248', hex: '#38bdf8', zh: '水・靛藍靈氣', en: 'Water · Indigo Aura' },
};

export const DEFAULT_AURA_RGB = '212,175,99';
