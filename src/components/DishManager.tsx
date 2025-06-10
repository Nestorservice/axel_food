
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/contexts/AppContext';
import { Dish, Ingredient } from '@/types';
import { Plus, Edit, Trash2, X, Clock, Users, ChefHat, Search, Filter, Star } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

const DishManager: React.FC = () => {
  const { dishes, addDish, updateDish, deleteDish } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    servings: 1,
    instructions: '',
    imageUrl: '',
    prepTime: 30,
    rating: 0,
  });
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);

  const categories = ['Petit-déjeuner', 'Déjeuner', 'Dîner', 'Collation', 'Dessert', 'Végétarien', 'Vegan'];

  const ingredientCategories = [
    'Légumes', 'Fruits', 'Viandes', 'Poissons', 'Céréales', 'Légumineuses', 
    'Produits laitiers', 'Épices', 'Huiles', 'Condiments'
  ];

  const resetForm = () => {
    setFormData({ 
      name: '', 
      category: '', 
      servings: 1, 
      instructions: '', 
      imageUrl: '', 
      prepTime: 30, 
      rating: 0 
    });
    setIngredients([]);
    setEditingDish(null);
  };

  const addIngredient = () => {
    setIngredients([...ingredients, { 
      id: Date.now().toString(), 
      name: '', 
      quantity: 0, 
      unit: 'g',
      category: 'Légumes',
      imageUrl: ''
    }]);
  };

  const updateIngredient = (id: string, field: keyof Ingredient, value: string | number) => {
    setIngredients(ingredients.map(ing => 
      ing.id === id ? { ...ing, [field]: value } : ing
    ));
  };

  const removeIngredient = (id: string) => {
    setIngredients(ingredients.filter(ing => ing.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || ingredients.length === 0) return;

    const dishData = {
      ...formData,
      ingredients: ingredients.filter(ing => ing.name && ing.quantity > 0),
    };

    if (editingDish) {
      updateDish(editingDish.id, dishData);
    } else {
      addDish(dishData);
    }

    resetForm();
    setIsDialogOpen(false);
  };

  const handleEdit = (dish: Dish) => {
    setEditingDish(dish);
    setFormData({
      name: dish.name,
      category: dish.category,
      servings: dish.servings,
      instructions: dish.instructions,
      imageUrl: dish.imageUrl || '',
      prepTime: dish.prepTime || 30,
      rating: dish.rating || 0,
    });
    setIngredients(dish.ingredients);
    setIsDialogOpen(true);
  };

  const getImageUrl = (dish: Dish) => {
    if (dish.imageUrl) return dish.imageUrl;
    const defaultImages: { [key: string]: string } = {
      'Petit-déjeuner': 'https://images.unsplash.com/photo-1506084868230-bb9d95c24759?w=400&h=300&fit=crop',
      'Déjeuner': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
      'Dîner': 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400&h=300&fit=crop',
      'Collation': 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop',
      'Dessert': 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400&h=300&fit=crop',
    };
    return defaultImages[dish.category] || 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=400&h=300&fit=crop';
  };

  const renderStars = (rating: number, interactive = false, onChange?: (rating: number) => void) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
            } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
            onClick={interactive && onChange ? () => onChange(star) : undefined}
          />
        ))}
      </div>
    );
  };

  const filteredDishes = dishes.filter(dish => {
    const matchesSearch = dish.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dish.ingredients.some(ing => ing.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || dish.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Gestion des plats
          </h2>
          <p className="text-muted-foreground">Créez et organisez vos recettes favorites</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="bg-primary text-primary-foreground shadow-md hover:bg-primary/90"
              onClick={resetForm}
            >
              <Plus className="mr-2 h-4 w-4" />
              Ajouter un plat
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingDish ? 'Modifier le plat' : 'Ajouter un plat'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Informations générales */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Informations générales</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Nom du plat</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Ex: Spaghetti Bolognaise"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="category">Catégorie</Label>
                      <Select value={formData.category} onValueChange={(value) => 
                        setFormData({ ...formData, category: value })
                      }>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner une catégorie" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="servings">Portions</Label>
                      <Input
                        id="servings"
                        type="number"
                        value={formData.servings}
                        onChange={(e) => setFormData({ ...formData, servings: parseInt(e.target.value) || 1 })}
                        min="1"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="prepTime">Temps (min)</Label>
                      <Input
                        id="prepTime"
                        type="number"
                        value={formData.prepTime}
                        onChange={(e) => setFormData({ ...formData, prepTime: parseInt(e.target.value) || 30 })}
                        min="1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Note du plat</Label>
                    <div className="mt-2">
                      {renderStars(formData.rating, true, (rating) => 
                        setFormData({ ...formData, rating })
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="imageUrl">URL de l'image (optionnel)</Label>
                    <Input
                      id="imageUrl"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>

                  <div>
                    <Label htmlFor="instructions">Instructions de préparation</Label>
                    <Textarea
                      id="instructions"
                      value={formData.instructions}
                      onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                      placeholder="Décrivez les étapes de préparation..."
                      className="h-32"
                    />
                  </div>
                </div>

                {/* Gestion des ingrédients */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">Ingrédients</h3>
                    <Button type="button" onClick={addIngredient} variant="outline" size="sm">
                      <Plus className="mr-1 h-3 w-3" />
                      Ajouter
                    </Button>
                  </div>
                  
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {ingredients.map((ingredient) => (
                      <Card key={ingredient.id} className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 space-y-2">
                              <Input
                                placeholder="Nom de l'ingrédient"
                                value={ingredient.name}
                                onChange={(e) => updateIngredient(ingredient.id, 'name', e.target.value)}
                              />
                              <Select 
                                value={ingredient.category || 'Légumes'} 
                                onValueChange={(value) => updateIngredient(ingredient.id, 'category', value)}
                              >
                                <SelectTrigger className="text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {ingredientCategories.map(cat => (
                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <Button 
                              type="button" 
                              variant="outline" 
                              size="sm"
                              onClick={() => removeIngredient(ingredient.id)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <Input
                              type="number"
                              placeholder="Quantité"
                              value={ingredient.quantity}
                              onChange={(e) => updateIngredient(ingredient.id, 'quantity', parseFloat(e.target.value) || 0)}
                            />
                            <Select 
                              value={ingredient.unit} 
                              onValueChange={(value) => updateIngredient(ingredient.id, 'unit', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="g">g</SelectItem>
                                <SelectItem value="kg">kg</SelectItem>
                                <SelectItem value="ml">ml</SelectItem>
                                <SelectItem value="l">l</SelectItem>
                                <SelectItem value="pièce">pièce</SelectItem>
                                <SelectItem value="c. à soupe">c. à soupe</SelectItem>
                                <SelectItem value="c. à café">c. à café</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1 bg-primary text-primary-foreground">
                  {editingDish ? 'Modifier' : 'Ajouter'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                >
                  Annuler
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtres et recherche */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Rechercher un plat ou ingrédient..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full md:w-[200px]">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Toutes catégories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes catégories</SelectItem>
            {categories.map(cat => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Liste des plats */}
      {filteredDishes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDishes.map((dish) => (
            <Card key={dish.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video relative overflow-hidden">
                <img 
                  src={getImageUrl(dish)} 
                  alt={dish.name}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
                <div className="absolute top-2 right-2">
                  <Badge className="bg-primary text-primary-foreground text-xs">
                    {dish.category}
                  </Badge>
                </div>
              </div>
              
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg text-foreground">{dish.name}</CardTitle>
                  {renderStars(dish.rating || 0)}
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {dish.servings} portion{dish.servings > 1 ? 's' : ''}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {dish.prepTime || 30} min
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-sm text-foreground mb-2">Ingrédients principaux:</h4>
                    <div className="flex flex-wrap gap-1">
                      {dish.ingredients.slice(0, 4).map(ing => (
                        <Badge key={ing.id} variant="outline" className="text-xs">
                          {ing.name}
                        </Badge>
                      ))}
                      {dish.ingredients.length > 4 && (
                        <Badge variant="outline" className="text-xs">
                          +{dish.ingredients.length - 4}
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleEdit(dish)}
                      className="flex-1"
                    >
                      <Edit className="mr-1 h-3 w-3" />
                      Modifier
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => deleteDish(dish.id)}
                      className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-border">
          <CardContent className="text-center py-12">
            <ChefHat className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              {searchTerm || selectedCategory !== 'all' ? 'Aucun plat trouvé' : 'Aucun plat enregistré'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || selectedCategory !== 'all'
                ? 'Essayez de modifier vos critères de recherche' 
                : 'Commencez par ajouter vos recettes favorites'
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DishManager;
