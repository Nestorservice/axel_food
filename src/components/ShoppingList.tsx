
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useApp } from '@/contexts/AppContext';
import { ShoppingItem } from '@/types';
import { ShoppingCart, Plus, Trash2, Download, RotateCcw } from 'lucide-react';

const ShoppingList: React.FC = () => {
  const { shoppingList, generateShoppingList, toggleShoppingItem } = useApp();
  const [newItem, setNewItem] = useState({ name: '', quantity: 1, unit: 'pièce' });

  const handleAddCustomItem = () => {
    if (!newItem.name) return;
    
    // Ajouter directement à la liste actuelle (simulation)
    // Dans une vraie app, on ajouterait cette fonctionnalité au contexte
    setNewItem({ name: '', quantity: 1, unit: 'pièce' });
  };

  const exportList = () => {
    const listText = shoppingList
      .map(item => `${item.checked ? '✓' : '☐'} ${item.name} - ${item.quantity} ${item.unit}`)
      .join('\n');
    
    const blob = new Blob([listText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'liste_de_courses.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const completedItems = shoppingList.filter(item => item.checked);
  const pendingItems = shoppingList.filter(item => !item.checked);
  const completionRate = shoppingList.length > 0 ? (completedItems.length / shoppingList.length) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold gradient-text mb-2">
            Liste de courses
          </h2>
          <p className="text-muted-foreground">Gérez vos achats intelligemment</p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={generateShoppingList}
            className="elegant-gradient text-white shadow-md hover:shadow-lg"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Générer la liste
          </Button>
          
          {shoppingList.length > 0 && (
            <Button variant="outline" onClick={exportList}>
              <Download className="mr-2 h-4 w-4" />
              Exporter
            </Button>
          )}
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total articles</p>
                <p className="text-2xl font-bold text-foreground">{shoppingList.length}</p>
              </div>
              <ShoppingCart className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Complété</p>
                <p className="text-2xl font-bold text-foreground">{completedItems.length}</p>
              </div>
              <div className="text-2xl">✓</div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Restant</p>
                <p className="text-2xl font-bold text-foreground">{pendingItems.length}</p>
              </div>
              <div className="text-2xl">⏳</div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Progression</p>
                <p className="text-2xl font-bold text-foreground">{Math.round(completionRate)}%</p>
              </div>
              <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Barre de progression */}
      {shoppingList.length > 0 && (
        <Card className="border-border">
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Progression des achats</span>
              <span className="text-sm text-muted-foreground">{completedItems.length}/{shoppingList.length}</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-primary to-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${completionRate}%` }}
              ></div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ajouter un article personnalisé */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg">Ajouter un article personnalisé</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Nom de l'article"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              className="flex-1"
            />
            <Input
              type="number"
              placeholder="Qté"
              value={newItem.quantity}
              onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 1 })}
              className="w-20"
            />
            <Input
              placeholder="Unité"
              value={newItem.unit}
              onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
              className="w-24"
            />
            <Button onClick={handleAddCustomItem} className="elegant-gradient">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Liste des courses */}
      {shoppingList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Articles à acheter */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg text-foreground">
                À acheter ({pendingItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        checked={item.checked}
                        onCheckedChange={() => toggleShoppingItem(item.id)}
                      />
                      <div>
                        <p className="font-medium text-foreground">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{item.quantity} {item.unit}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {pendingItems.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Tous les articles sont cochés ! 🎉</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Articles achetés */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg text-muted-foreground">
                Acheté ({completedItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {completedItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg opacity-60">
                    <div className="flex items-center space-x-3">
                      <Checkbox 
                        checked={item.checked}
                        onCheckedChange={() => toggleShoppingItem(item.id)}
                      />
                      <div>
                        <p className="font-medium text-foreground line-through">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{item.quantity} {item.unit}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {completedItems.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Aucun article acheté pour le moment</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="border-border">
          <CardContent className="text-center py-12">
            <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">Aucune liste de courses</h3>
            <p className="text-muted-foreground mb-4">
              Planifiez vos repas et générez automatiquement votre liste de courses
            </p>
            <Button onClick={generateShoppingList} className="elegant-gradient">
              Générer la liste
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ShoppingList;
