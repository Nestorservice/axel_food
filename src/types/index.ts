
export interface Person {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  ageGroup: 'child' | 'teenager' | 'adult';
}

export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category?: string;
  imageUrl?: string;
}

export interface Dish {
  id: string;
  name: string;
  ingredients: Ingredient[];
  instructions: string;
  category: string;
  servings: number;
  imageUrl?: string;
  prepTime?: number;
  rating?: number;
}

export interface MealPlan {
  id: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner';
  dishId: string;
  servings: number;
  notes?: string;
}

export interface Stock {
  id: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  expiryDate?: string;
  category?: string;
  minimumStock?: number;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
  category?: string;
  priority?: 'low' | 'medium' | 'high';
}

export interface NutritionalInfo {
  calories: number;
  proteins: number;
  carbs: number;
  fats: number;
}
