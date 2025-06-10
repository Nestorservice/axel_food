
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApp } from '@/contexts/AppContext';
import { Calendar, Users, Utensils, ShoppingCart, Package, TrendingUp } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { people, dishes, mealPlans, shoppingList, stocks } = useApp();

  const stats = [
    {
      title: 'Personnes',
      value: people.length,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: 'Plats enregistrés',
      value: dishes.length,
      icon: Utensils,
      color: 'from-primary to-purple-600',
    },
    {
      title: 'Repas planifiés',
      value: mealPlans.length,
      icon: Calendar,
      color: 'from-green-500 to-green-600',
    },
    {
      title: 'Articles à acheter',
      value: shoppingList.filter(item => !item.checked).length,
      icon: ShoppingCart,
      color: 'from-orange-500 to-orange-600',
    },
  ];

  const recentMealPlans = mealPlans
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const lowStockItems = stocks.filter(stock => stock.quantity < 100);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold gradient-text mb-2">
          Tableau de bord
        </h2>
        <p className="text-muted-foreground">Vue d'ensemble de votre planification de repas</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const IconComponent = stat.icon;
          return (
            <Card key={stat.title} className="overflow-hidden border-border shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-lg flex items-center justify-center`}>
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Meal Plans */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Prochains repas planifiés
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentMealPlans.length > 0 ? (
              <div className="space-y-3">
                {recentMealPlans.map((plan) => {
                  const dish = dishes.find(d => d.id === plan.dishId);
                  const date = new Date(plan.date);
                  return (
                    <div key={plan.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 elegant-gradient rounded-full"></div>
                        <div>
                          <p className="font-medium text-foreground">{dish?.name || 'Plat inconnu'}</p>
                          <p className="text-sm text-muted-foreground">
                            {date.toLocaleDateString('fr-FR', { 
                              weekday: 'long', 
                              day: 'numeric', 
                              month: 'long' 
                            })} - {plan.mealType === 'breakfast' ? 'Petit-déjeuner' : 
                                 plan.mealType === 'lunch' ? 'Déjeuner' : 'Dîner'}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-primary">{plan.servings} pers.</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">Aucun repas planifié pour le moment</p>
                <p className="text-sm text-muted-foreground">Commencez par ajouter des plats et planifier vos repas</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stock Alerts */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Alertes de stock
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockItems.length > 0 ? (
              <div className="space-y-3">
                {lowStockItems.slice(0, 5).map((stock) => (
                  <div key={stock.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <div>
                        <p className="font-medium text-foreground">{stock.ingredientName}</p>
                        <p className="text-sm text-muted-foreground">Stock faible</p>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-orange-600">{stock.quantity} {stock.unit}</span>
                  </div>
                ))}
                {lowStockItems.length > 5 && (
                  <p className="text-sm text-muted-foreground text-center">
                    Et {lowStockItems.length - 5} autre(s) produit(s)...
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">Stock en bon état</p>
                <p className="text-sm text-muted-foreground">Aucune alerte de stock pour le moment</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
