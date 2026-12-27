import type { BagItem, Cake, CakeCategory, CakeStatus, DietaryLabel } from './types';

export const BAKERY_IMAGES = {
  heroCelebration:
    'https://lh3.googleusercontent.com/aida/ALJJyrAgOZPVWsI-r_MUgrwqRDvnLC9eGSaLXIiiPm8FiweE_schScL13_irTysQ3JJ5b_fXdQo8TGz6tX7QO0KvM0uM2WlulC1WwiGoA3lN1XXbBt0dYJhj_k6Y_kIEwqgRirtsm6zNYOBjhIarzEfWIQUVy4GfDMbGGS0DBf72Ln644_xrS--9l8h8flN313CSvJrwJy0wiEHqgNmPIg6TlaX-d8qOrC51AxCho9d61zYev7lo50oMuCcz9zC2KgZHZ14',
  bakeryCounter:
    'https://lh3.googleusercontent.com/aida/ALJJyrCrpD4lCrLnUWC28sPIF2s_QIEqrdYsuNjP7KRG0kc_6IDmLU_elVxVyjobsC-iORcGWgNz0t47FgQt2NLwrm4Br7enEQuwtanF8J3rHdDNoDgWoz8-BbfI6kgOkYyYMmNeBQcGLW19j7nFJCabWnH_4Yu2B72U4d2uHj-kauZq-eEHcQK7zL3rarvrX_y16ntRZTsY7sAo3SqnK2Vdqfa7x-4Icar9Z9vVcyZJlU31jM2YptUPRCMT1giNdAugFQ',
  strawberryPistachio:
    'https://lh3.googleusercontent.com/aida/ALJJyrBZjs9Tv1QlJ0IyRfDRyIiUDxXW1tC77rNkKsidLuOZuA2UjxMnQmMh0BIB2nmatlWSVP0maSmcDNeXGr6-LKAcNbIQwkm0ANWjJI7jQGy4GU9uXmKFV-Ke8GkO3loqnOfXc-GZmcuOUtfy_iOAVPdZuGFgpNor26s_LWPv7roaVja1GzjwTVN0SNj3AquXrnec-RoA5loeUa2tzkDhZxK9dssUMyBwUOyPzOwj_9ox0byDMUGWDsA9ZS1XMeORjQmLYcFy',
  honeyFig:
    'https://lh3.googleusercontent.com/aida/ALJJyrCqHELBqbKw5kOAFvI6KiesCzBj51mIwzg1baSMLXRC5WSH9TqSp-tVrNmOhZ8Itfy2XDU9cgfhyCPv3Ko2911iP9EJ2isq9ei-GqaGku5Dj8eNcQX_-rvKbzQVHs0i-ftzUuBcnegXfygvy5mgOfI08ZAe6kVxiu97J44yNDfttUTVGQapI4JprddFIixtFbjOW3Cj8yR8lLxccLGIf0WNnYMKQYM8zjcjuhvWi-5zQg2swWQFKuMRPQ',
  lemonElderflower:
    'https://lh3.googleusercontent.com/aida/ALJJyrCNjGziPR92E088DaWNvurlYMTJuPbKOi5j8_EdU6wuASrClVUPb8cpRSiF9KyxOALonuUU6UqnujMDRFHXKTT9841Tzn-qrtFA0E4Hi3Xd6sbHx-x3R5IsO94dFym-Q16m-fzpU7YGm7A31v8_DQnIdzBuhUQekHSF9E-bhr6FWBypleOlLhNtJ5NeJhfdMCY4L0TbSlPgx0jJnM26c-hlkqaksQvEkdXDQ8_X5yIyh3LxR7YI6r-PNmE_MPw8d5S',
  espressoHazelnut:
    'https://lh3.googleusercontent.com/aida/ALJJyrA2vS2J_ZqIh1XF7LHzSyzE-Vwo4Py7k9ykvlIUZow1PzOBfZsX_Fs7t08PuFz36cc58dwuGiTTS5xlWH677rEjAEuIXadHSbeflAmdyfAOVo45Igq4ogZkygwcVgVqufRPl_xPT3S899EIMG7J4oELRYzVTXB6nEnX1HVw6zendrFgH6zJrbRrItU57xqPh5wte1NulB2ESKStDES99YK2YTpCnDVXfQcoP6Vvt38MccLeqBxF2l4JgiotRlxk_-Hj',
  brownButterPear:
    'https://lh3.googleusercontent.com/aida/ALJJyrBwoVuhmRN7xIik7JxZTUFq1_rC6aFjPdkCI7OJ3wAmCz_y9U_joprbLMbFDD3IWmpsyVOkkuTldH_cI8PzoVURB2DblaoOK0wHqEKWRM3LmCLCIERQ0fseSgL9EVJsHeYVgGOQDtYMChTIi5UNeo9m8tBa1qu7hos7Dq1JBkzF2V6Ju9yPuhh1b84ZmPGnIlGDxbjcy028zs8iHNE1kkDk3xfpGDfq6X9n5jK_43XVEGHriSS6W-CE1D8134Oo8vA',
  matchaYuzu:
    'https://lh3.googleusercontent.com/aida/ALJJyrD8rCV9llz7EC_MLZWNi_jbB3GSP34fhW7MbuAV1fInxxuALoo-xK7dlkLDR6kKuZ1zfhctiS0ehpJ2yuyM3sklhbYQiihi2mqqOxlS19xwdpLWilQ2jZHkCXG2BlV7XhzCebqDZpsEfFIdgNkJUSRuin3DKNSUR7payxrYwlCtPvS-MTht9fyz_M--BhZ_hQ9qhlxbuyHuhv5MSNun5AGdO9m9Ipwun56rtk7I0JEEQGs7rzc4cfby3S-b',
};

export const PRESET_CAKE_PHOTOS = [
  { label: 'Strawberry Pistachio', url: BAKERY_IMAGES.strawberryPistachio },
  { label: 'Honeyed Fig', url: BAKERY_IMAGES.honeyFig },
  { label: 'Lemon & Elderflower', url: BAKERY_IMAGES.lemonElderflower },
  { label: 'Espresso Hazelnut', url: BAKERY_IMAGES.espressoHazelnut },
  { label: 'Brown Butter Pear', url: BAKERY_IMAGES.brownButterPear },
  { label: 'Matcha & Yuzu', url: BAKERY_IMAGES.matchaYuzu },
  { label: 'Celebration Tier', url: BAKERY_IMAGES.heroCelebration },
];

// All cakes and bag items are loaded dynamically from MongoDB / user actions.
export const INITIAL_CAKES: Cake[] = [];
export const INITIAL_BAG: BagItem[] = [];

export const CAKE_CATEGORIES: CakeCategory[] = [
  'Regular',
  'Birthday',
  'Wedding',
  'Anniversary',
  'Official Event',
  'Casual Event',
  'Custom',
];

export const DIETARY_OPTIONS: DietaryLabel[] = [
  'Nut-free',
  'Gluten-free',
  'Vegan',
  'Contains dairy',
];

export function formatPrice(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}

export function slugifyCakeName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function getCakeSizeOptions(pricePerPound: number) {
  return [
    { label: '1 Pound', servings: '4–6 slices', price: pricePerPound },
    { label: '2 Pounds', servings: '8–12 slices', price: pricePerPound * 2 },
    { label: '3 Pounds', servings: '12–18 slices', price: pricePerPound * 3 },
  ];
}

export function getStatusMeta(status: CakeStatus): {
  label: string;
  detailLabel: string;
  className: string;
} {
  switch (status) {
    case 'in_stock':
      return {
        label: 'In stock',
        detailLabel: 'In stock for pickup',
        className:
          'bg-light-surface-container-low border border-light-outline-variant text-light-tertiary',
      };
    case 'seasonal':
      return {
        label: 'Seasonal',
        detailLabel: 'Seasonal weekend bake',
        className:
          'bg-light-surface-container-low border border-light-outline-variant text-light-secondary',
      };
    case 'sold_out':
      return {
        label: 'Sold out',
        detailLabel: 'Sold out · Back tomorrow',
        className: 'bg-light-error-container text-light-on-error-container',
      };
    case 'draft':
    default:
      return {
        label: 'Draft',
        detailLabel: 'Hidden from storefront',
        className:
          'bg-light-surface-container border border-light-outline-variant text-light-on-surface-variant',
      };
  }
}
