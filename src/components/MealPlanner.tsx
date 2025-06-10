
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useApp } from '@/contexts/AppContext';
import { MealPlan, Dish } from '@/types';
import { Calendar, Plus, Trash2, Users, ChefHat, Clock, Copy, RotateCcw, TrendingUp, Calculator } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const MealPlanner: React.FC = () => {
  const { dishes, mealPlans, addMealPlan, deleteMealPlan, people } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedMealType, setSelectedMealType] = useState<'breakfast' | 'lunch' | 'dinner'>('lunch');
  const [selectedDish, setSelectedDish] = useState('');
  const [servings, setServings] = useState(people.length || 1);
  const [notes, setNotes] = useState('');
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date());

  const mealTypes = [
    { value: 'breakfast', label: 'Petit-déjeuner', emoji: '🌅', color: 'bg-orange-100 text-orange-800' },
    { value: 'lunch', label: 'Déjeuner', emoji: '☀️', color: 'bg-blue-100 text-blue-800' },
    { value: 'dinner', label: 'Dîner', emoji: '🌙', color: 'bg-purple-100 text-purple-800' },
  ];

  const handleAddMeal = () => {
    if (!selectedDate || !selectedDish) return;

    addMealPlan({
      date: selectedDate,
      mealType: selectedMealType,
      dishId: selectedDish,
      servings,
      notes,
    });

    setIsDialogOpen(false);
    setSelectedDate('');
    setSelectedDish('');
    setServings(people.length || 1);
    setNotes('');
  };

  const getWeekDates = (startDate: Date) => {
    const dates = [];
    const start = new Date(startDate);
    start.setDate(start.getDate() - start.getDay() + 1); // Commencer le lundi
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      dates.push(date);
    }
    
    return dates;
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const getDateLabel = (date: Date) => {
    const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`;
  };

  const getMealsForDate = (date: string) => {
    return mealPlans.filter(plan => plan.date === date);
  };

  const getDish = (dishId: string): Dish | undefined => {
    return dishes.find(dish => dish.id === dishId);
  };

  const weekDates = getWeekDates(currentWeekStart);

  // Calculs nutritionnels avancés
  const weeklyNutrition = useMemo(() => {
    let totalCalories = 0;
    let totalCost = 0;
    let dishVariety = new Set();
    let categoryDistribution: { [key: string]: number } = {};

    weekDates.forEach(date => {
      const dateStr = formatDate(date);
      const meals = getMealsForDate(dateStr);
      
      meals.forEach(meal => {
        const dish = getDish(meal.dishId);
        if (dish) {
          // Calcul des calories (estimation)
          const dishCalories = dish.ingredients.reduce((sum, ing) => {
            const caloriesPerGram: { [key: string]: number } = {
              'Légumes': 0.25, 'Fruits': 0.5, 'Viandes': 2.5, 'Poissons': 1.8,
              'Céréales': 3.5, 'Légumineuses': 3.0, 'Produits laitiers': 0.6,
              'Huiles': 9.0, 'Condiments': 1.0, 'Épices': 2.0
            };
            return sum + (ing.quantity * (caloriesPerGram[ing.category || 'Légumes'] || 1));
          }, 0);
          
          totalCalories += dishCalories * (meal.servings / dish.servings);
          dishVariety.add(dish.id);
          
          categoryDistribution[dish.category] = (categoryDistribution[dish.category] || 0) + 1;
        }
      });
    });

    return {
      totalCalories: Math.round(totalCalories),
      averageCaloriesPerDay: Math.round(totalCalories / 7),
      dishVariety: dishVariety.size,
      categoryDistribution,
      totalMeals: mealPlans.filter(plan => 
        weekDates.some(date => formatDate(date) === plan.date)
      ).length
    };
  }, [mealPlans, dishes, weekDates]);

  const copyWeek = () => {
    const currentWeekPlans = mealPlans.filter(plan => 
      weekDates.some(date => formatDate(date) === plan.date)
    );
    
    const nextWeekStart = new Date(currentWeekStart);
    nextWeekStart.setDate(nextWeekStart.getDate() + 7);
    const nextWeekDates = getWeekDates(nextWeekStart);
    
    currentWeekPlans.forEach((plan, index) => {
      const originalDate = new Date(plan.date);
      const dayIndex = weekDates.findIndex(date => formatDate(date) === plan.date);
      if (dayIndex !== -1) {
        const newDate = formatDate(nextWeekDates[dayIndex]);
        addMealPlan({
          date: newDate,
          mealType: plan.mealType,
          dishId: plan.dishId,
          servings: plan.servings,
          notes: plan.notes,
        });
      }
    });
  };

  const clearWeek = () => {
    const weekPlans = mealPlans.filter(plan => 
      weekDates.some(date => formatDate(date) === plan.date)
    );
    weekPlans.forEach(plan => deleteMealPlan(plan.id));
  };

  const suggestBalancedMeals = () => {
    // Logique de suggestion intelligente basée sur la variété et l'équilibre
    const categories = ['Petit-déjeuner', 'Déjeuner', 'Dîner', 'Végétarien'];
    const suggestions = [];
    
    weekDates.forEach(date => {
      const dateStr = formatDate(date);
      const existingMeals = getMealsForDate(dateStr);
      
      mealTypes.forEach(mealType => {
        const existingMeal = existingMeals.find(m => m.mealType === mealType.value);
        if (!existingMeal) {
          const availableDishes = dishes.filter(dish => 
            dish.category.toLowerCase().includes(mealType.value === 'breakfast' ? 'petit' : 
            mealType.value === 'lunch' ? 'déjeuner' : 'dîner')
          );
          
          if (availableDishes.length > 0) {
            const randomDish = availableDishes[Math.floor(Math.random() * availableDishes.length)];
            suggestions.push({
              date: dateStr,
              mealType: mealType.value as 'breakfast' | 'lunch' | 'dinner',
              dishId: randomDish.id,
              servings: people.length || 2,
            });
          }
        }
      });
    });
    
    suggestions.forEach(suggestion => addMealPlan(suggestion));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold gradient-text mb-2">
            Planification des repas
          </h2>
          <p className="text-muted-foreground">Organisez vos repas avec des outils avancés</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={copyWeek}>
            <Copy className="mr-2 h-4 w-4" />
            Copier la semaine
          </Button>
          <Button variant="outline" onClick={clearWeek}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Effacer
          </Button>
          <Button variant="outline" onClick={suggestBalancedMeals}>
            <TrendingUp className="mr-2 h-4 w-4" />
            Suggestions IA
          </Button>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="elegant-gradient text-white shadow-md hover:shadow-lg">
                <Plus className="mr-2 h-4 w-4" />
                Planifier un repas
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ajouter un repas au planning</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Date</Label>
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={formatDate(new Date())}
                  />
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Type de repas</Label>
                  <Select value={selectedMealType} onValueChange={(value: 'breakfast' | 'lunch' | 'dinner') => 
                    setSelectedMealType(value)
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {mealTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.emoji} {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Plat</Label>
                  <Select value={selectedDish} onValueChange={setSelectedDish}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un plat" />
                    </SelectTrigger>
                    <SelectContent>
                      {dishes.map(dish => (
                        <SelectItem key={dish.id} value={dish.id}>
                          <div className="flex items-center gap-2">
                            <span>{dish.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {dish.category}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Nombre de portions</Label>
                  <Input
                    type="number"
                    value={servings}
                    onChange={(e) => setServings(parseInt(e.target.value) || 1)}
                    min="1"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium">Notes (optionnel)</Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ajoutez des notes sur ce repas..."
                    className="h-20"
                  />
                </div>
                
                <div className="flex gap-2 pt-4">
                  <Button onClick={handleAddMeal} className="flex-1 elegant-gradient">
                    Ajouter au planning
                  </Button>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Annuler
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="planning" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="planning">Planning</TabsTrigger>
          <TabsTrigger value="analytics">Analyses</TabsTrigger>
        </TabsList>

        <TabsContent value="planning" className="space-y-6">
          {/* Navigation semaine */}
          <div className="flex justify-between items-center">
            <Button 
              variant="outline" 
              onClick={() => {
                const newDate = new Date(currentWeekStart);
                newDate.setDate(newDate.getDate() - 7);
                setCurrentWeekStart(newDate);
              }}
            >
              ← Semaine précédente
            </Button>
            <h3 className="text-lg font-semibold">
              Semaine du {getDateLabel(weekDates[0])} au {getDateLabel(weekDates[6])}
            </h3>
            <Button 
              variant="outline"
              onClick={() => {
                const newDate = new Date(currentWeekStart);
                newDate.setDate(newDate.getDate() + 7);
                setCurrentWeekStart(newDate);
              }}
            >
              Semaine suivante →
            </Button>
          </div>

          {/* Planning hebdomadaire */}
          <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
            {weekDates.map((date) => {
              const dateStr = formatDate(date);
              const mealsForDate = getMealsForDate(dateStr);
              const isToday = formatDate(new Date()) === dateStr;
              
              return (
                <Card key={dateStr} className={`border-border ${isToday ? 'ring-2 ring-primary' : ''}`}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-center text-sm font-medium">
                      {getDateLabel(date)}
                      {isToday && <span className="text-primary text-xs block">Aujourd'hui</span>}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {mealTypes.map(mealType => {
                      const meal = mealsForDate.find(m => m.mealType === mealType.value);
                      const dish = meal ? getDish(meal.dishId) : null;
                      
                      return (
                        <div key={mealType.value} className="min-h-[80px] border rounded-lg p-3 bg-muted/30 hover:bg-muted/50 transition-colors">
                          <div className="text-xs font-medium text-muted-foreground mb-2">
                            {mealType.emoji} {mealType.label}
                          </div>
                          {meal && dish ? (
                            <div className="group relative">
                              <div className="text-xs font-medium text-foreground mb-1">{dish.name}</div>
                              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                                <span className="flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  {meal.servings}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {dish.prepTime || 30}min
                                </span>
                              </div>
                              {meal.notes && (
                                <div className="text-xs text-muted-foreground italic truncate">
                                  {meal.notes}
                                </div>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => deleteMealPlan(meal.id)}
                                className="opacity-0 group-hover:opacity-100 absolute top-0 right-0 h-auto p-1"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          ) : (
                            <div className="text-xs text-muted-foreground italic">
                              Aucun plat planifié
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Analyses nutritionnelles */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Calories totales</p>
                    <p className="text-2xl font-bold text-foreground">{weeklyNutrition.totalCalories}</p>
                    <p className="text-xs text-muted-foreground">~{weeklyNutrition.averageCaloriesPerDay}/jour</p>
                  </div>
                  <Calculator className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Repas planifiés</p>
                    <p className="text-2xl font-bold text-foreground">{weeklyNutrition.totalMeals}</p>
                    <p className="text-xs text-muted-foreground">sur 21 possibles</p>
                  </div>
                  <Calendar className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Variété des plats</p>
                    <p className="text-2xl font-bold text-foreground">{weeklyNutrition.dishVariety}</p>
                    <p className="text-xs text-muted-foreground">plats différents</p>
                  </div>
                  <ChefHat className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Équilibre</p>
                    <p className="text-2xl font-bold text-foreground">
                      {Object.keys(weeklyNutrition.categoryDistribution).length}
                    </p>
                    <p className="text-xs text-muted-foreground">catégories</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Distribution par catégorie */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Distribution des catégories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(weeklyNutrition.categoryDistribution).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{category}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ 
                            width: `${(count / weeklyNutrition.totalMeals) * 100}%` 
                          }}
                        />
                      </div>
                      <span className="text-sm text-muted-foreground">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MealPlanner;
