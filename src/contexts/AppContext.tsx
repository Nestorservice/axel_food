
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Person, Dish, MealPlan, Stock, ShoppingItem } from '@/types';

interface AppContextType {
  // People management
  people: Person[];
  addPerson: (person: Omit<Person, 'id'>) => void;
  updatePerson: (id: string, person: Partial<Person>) => void;
  deletePerson: (id: string) => void;
  
  // Dishes management
  dishes: Dish[];
  addDish: (dish: Omit<Dish, 'id'>) => void;
  updateDish: (id: string, dish: Partial<Dish>) => void;
  deleteDish: (id: string) => void;
  
  // Meal planning
  mealPlans: MealPlan[];
  addMealPlan: (mealPlan: Omit<MealPlan, 'id'>) => void;
  updateMealPlan: (id: string, mealPlan: Partial<MealPlan>) => void;
  deleteMealPlan: (id: string) => void;
  
  // Stock management
  stocks: Stock[];
  addStock: (stock: Omit<Stock, 'id'>) => void;
  updateStock: (id: string, stock: Partial<Stock>) => void;
  deleteStock: (id: string) => void;
  
  // Shopping list
  shoppingList: ShoppingItem[];
  generateShoppingList: () => void;
  toggleShoppingItem: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [people, setPeople] = useState<Person[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedPeople = localStorage.getItem('mealPlanner_people');
    const savedDishes = localStorage.getItem('mealPlanner_dishes');
    const savedMealPlans = localStorage.getItem('mealPlanner_mealPlans');
    const savedStocks = localStorage.getItem('mealPlanner_stocks');
    const savedShoppingList = localStorage.getItem('mealPlanner_shoppingList');

    if (savedPeople) setPeople(JSON.parse(savedPeople));
    if (savedDishes) setDishes(JSON.parse(savedDishes));
    if (savedMealPlans) setMealPlans(JSON.parse(savedMealPlans));
    if (savedStocks) setStocks(JSON.parse(savedStocks));
    if (savedShoppingList) setShoppingList(JSON.parse(savedShoppingList));
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('mealPlanner_people', JSON.stringify(people));
  }, [people]);

  useEffect(() => {
    localStorage.setItem('mealPlanner_dishes', JSON.stringify(dishes));
  }, [dishes]);

  useEffect(() => {
    localStorage.setItem('mealPlanner_mealPlans', JSON.stringify(mealPlans));
  }, [mealPlans]);

  useEffect(() => {
    localStorage.setItem('mealPlanner_stocks', JSON.stringify(stocks));
  }, [stocks]);

  useEffect(() => {
    localStorage.setItem('mealPlanner_shoppingList', JSON.stringify(shoppingList));
  }, [shoppingList]);

  // People management
  const addPerson = (person: Omit<Person, 'id'>) => {
    const newPerson: Person = {
      ...person,
      id: Date.now().toString(),
    };
    setPeople(prev => [...prev, newPerson]);
  };

  const updatePerson = (id: string, updates: Partial<Person>) => {
    setPeople(prev => prev.map(person => 
      person.id === id ? { ...person, ...updates } : person
    ));
  };

  const deletePerson = (id: string) => {
    setPeople(prev => prev.filter(person => person.id !== id));
  };

  // Dishes management
  const addDish = (dish: Omit<Dish, 'id'>) => {
    const newDish: Dish = {
      ...dish,
      id: Date.now().toString(),
    };
    setDishes(prev => [...prev, newDish]);
  };

  const updateDish = (id: string, updates: Partial<Dish>) => {
    setDishes(prev => prev.map(dish => 
      dish.id === id ? { ...dish, ...updates } : dish
    ));
  };

  const deleteDish = (id: string) => {
    setDishes(prev => prev.filter(dish => dish.id !== id));
  };

  // Meal planning
  const addMealPlan = (mealPlan: Omit<MealPlan, 'id'>) => {
    const newMealPlan: MealPlan = {
      ...mealPlan,
      id: Date.now().toString(),
    };
    setMealPlans(prev => [...prev, newMealPlan]);
  };

  const updateMealPlan = (id: string, updates: Partial<MealPlan>) => {
    setMealPlans(prev => prev.map(plan => 
      plan.id === id ? { ...plan, ...updates } : plan
    ));
  };

  const deleteMealPlan = (id: string) => {
    setMealPlans(prev => prev.filter(plan => plan.id !== id));
  };

  // Stock management
  const addStock = (stock: Omit<Stock, 'id'>) => {
    const newStock: Stock = {
      ...stock,
      id: Date.now().toString(),
    };
    setStocks(prev => [...prev, newStock]);
  };

  const updateStock = (id: string, updates: Partial<Stock>) => {
    setStocks(prev => prev.map(stock => 
      stock.id === id ? { ...stock, ...updates } : stock
    ));
  };

  const deleteStock = (id: string) => {
    setStocks(prev => prev.filter(stock => stock.id !== id));
  };

  // Shopping list generation
  const generateShoppingList = () => {
    const requiredIngredients: { [key: string]: { quantity: number; unit: string } } = {};

    // Calculate total required ingredients from meal plans
    mealPlans.forEach(plan => {
      const dish = dishes.find(d => d.id === plan.dishId);
      if (dish) {
        const multiplier = plan.servings / dish.servings;
        dish.ingredients.forEach(ingredient => {
          const key = ingredient.name.toLowerCase();
          if (requiredIngredients[key]) {
            requiredIngredients[key].quantity += ingredient.quantity * multiplier;
          } else {
            requiredIngredients[key] = {
              quantity: ingredient.quantity * multiplier,
              unit: ingredient.unit
            };
          }
        });
      }
    });

    // Subtract available stock
    stocks.forEach(stock => {
      const key = stock.ingredientName.toLowerCase();
      if (requiredIngredients[key]) {
        requiredIngredients[key].quantity = Math.max(0, requiredIngredients[key].quantity - stock.quantity);
      }
    });

    // Create shopping list
    const newShoppingList: ShoppingItem[] = Object.entries(requiredIngredients)
      .filter(([_, data]) => data.quantity > 0)
      .map(([name, data]) => ({
        id: Date.now().toString() + Math.random(),
        name: name.charAt(0).toUpperCase() + name.slice(1),
        quantity: Math.ceil(data.quantity),
        unit: data.unit,
        checked: false
      }));

    setShoppingList(newShoppingList);
  };

  const toggleShoppingItem = (id: string) => {
    setShoppingList(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const value: AppContextType = {
    people,
    addPerson,
    updatePerson,
    deletePerson,
    dishes,
    addDish,
    updateDish,
    deleteDish,
    mealPlans,
    addMealPlan,
    updateMealPlan,
    deleteMealPlan,
    stocks,
    addStock,
    updateStock,
    deleteStock,
    shoppingList,
    generateShoppingList,
    toggleShoppingItem,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
