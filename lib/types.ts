export type CakeCategory =
  | 'Regular'
  | 'Birthday'
  | 'Wedding'
  | 'Anniversary'
  | 'Official Event'
  | 'Casual Event'
  | 'Custom';

export type CakeStatus = 'in_stock' | 'seasonal' | 'sold_out' | 'draft';

export type DietaryLabel = 'Nut-free' | 'Gluten-free' | 'Vegan' | 'Contains dairy';

export type FulfillmentMethod = 'pickup' | 'delivery';

export interface CakeSizeOption {
  label: string;
  servings: string;
  price: number;
}

export interface Cake {
  id: string;
  slug: string;
  name: string;
  category: CakeCategory;
  shortDescription: string;
  fullDescription: string;
  ingredientsCare: string;
  price: number;
  servings: string;
  tableServings: string;
  status: CakeStatus;
  dietaryLabels: DietaryLabel[];
  imageUrl: string;
  gallery: string[];
  featured: boolean;
  keywords: string[];
}

export interface BagItem {
  key: string;
  cakeId: string;
  slug: string;
  name: string;
  imageUrl: string;
  sizeLabel: string;
  servings: string;
  unitPrice: number;
  quantity: number;
  fulfillment: FulfillmentMethod;
  inscription: string;
}

export interface CustomOrderInquiry {
  id: string;
  name: string;
  email: string;
  eventDate: string;
  guestCount: string;
  flavorPreferences: string;
  notes: string;
  createdAt: string;
}

export interface AdminUser {
  name: string;
  role: string;
  email: string;
  initials: string;
}
