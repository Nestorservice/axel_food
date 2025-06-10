
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/contexts/AppContext';
import { Stock } from '@/types';
import { Package, Plus, Edit, Trash2, AlertTriangle, Calendar } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const StockManager: React.FC = () => {
  const { stocks, addStock, updateStock, deleteStock } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStock, setEditingStock] = useState<Stock | null>(null);
  const [formData, setFormData] = useState({
    ingredientName: '',
    quantity: 0,
    unit: 'g',
    expiryDate: '',
  });

  const units = ['g', 'kg', 'ml', 'l', 'pièce', 'c. à soupe', 'c. à café'];

  const resetForm = () => {
    setFormData({ ingredientName: '', quantity: 0, unit: 'g', expiryDate: '' });
    setEditingStock(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.ingredientName || formData.quantity <= 0) return;

    const stockData = {
      ...formData,
      expiryDate: formData.expiryDate || undefined,
    };

    if (editingStock) {
      updateStock(editingStock.id, stockData);
    } else {
      addStock(stockData);
    }

    resetForm();
    setIsDialogOpen(false);
  };

  const handleEdit = (stock: Stock) => {
    setEditingStock(stock);
    setFormData({
      ingredientName: stock.ingredientName,
      quantity: stock.quantity,
      unit: stock.unit,
      expiryDate: stock.expiryDate || '',
    });
    setIsDialogOpen(true);
  };

  const isExpiringSoon = (expiryDate?: string) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    const threeDaysFromNow = new Date(today.getTime() + (3 * 24 * 60 * 60 * 1000));
    return expiry <= threeDaysFromNow;
  };

  const isExpired = (expiryDate?: string) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    return expiry < today;
  };

  const lowStockItems = stocks.filter(stock => stock.quantity < 100); // Seuil arbitraire
  const expiringItems = stocks.filter(stock => isExpiringSoon(stock.expiryDate));
  const expiredItems = stocks.filter(stock => isExpired(stock.expiryDate));

  const getStockStatus = (stock: Stock) => {
    if (isExpired(stock.expiryDate)) return { status: 'expired', color: 'bg-destructive', text: 'Expiré' };
    if (isExpiringSoon(stock.expiryDate)) return { status: 'expiring', color: 'bg-yellow-500', text: 'Expire bientôt' };
    if (stock.quantity < 100) return { status: 'low', color: 'bg-orange-500', text: 'Stock faible' };
    return { status: 'good', color: 'bg-green-500', text: 'En stock' };
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold gradient-text mb-2">
            Gestion de stock
          </h2>
          <p className="text-muted-foreground">Suivez vos ingrédients et leurs dates d'expiration</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="elegant-gradient text-white shadow-md hover:shadow-lg"
              onClick={resetForm}
            >
              <Plus className="mr-2 h-4 w-4" />
              Ajouter au stock
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingStock ? 'Modifier le stock' : 'Ajouter au stock'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="ingredientName">Nom de l'ingrédient</Label>
                <Input
                  id="ingredientName"
                  value={formData.ingredientName}
                  onChange={(e) => setFormData({ ...formData, ingredientName: e.target.value })}
                  placeholder="Ex: Farine, Tomates, Lait..."
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="quantity">Quantité</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                    min="0"
                    step="0.1"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="unit">Unité</Label>
                  <Select value={formData.unit} onValueChange={(value) => 
                    setFormData({ ...formData, unit: value })
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map(unit => (
                        <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="expiryDate">Date d'expiration (optionnel)</Label>
                <Input
                  id="expiryDate"
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1 elegant-gradient">
                  {editingStock ? 'Modifier' : 'Ajouter'}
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

      {/* Alertes */}
      {(expiredItems.length > 0 || expiringItems.length > 0 || lowStockItems.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {expiredItems.length > 0 && (
            <Card className="border-destructive bg-destructive/5">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                  <span className="font-medium">{expiredItems.length} produit(s) expiré(s)</span>
                </div>
              </CardContent>
            </Card>
          )}
          
          {expiringItems.length > 0 && (
            <Card className="border-yellow-500 bg-yellow-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-yellow-700">
                  <Calendar className="h-5 w-5" />
                  <span className="font-medium">{expiringItems.length} produit(s) expire(nt) bientôt</span>
                </div>
              </CardContent>
            </Card>
          )}
          
          {lowStockItems.length > 0 && (
            <Card className="border-orange-500 bg-orange-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-orange-700">
                  <Package className="h-5 w-5" />
                  <span className="font-medium">{lowStockItems.length} produit(s) en stock faible</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total produits</p>
                <p className="text-2xl font-bold text-foreground">{stocks.length}</p>
              </div>
              <Package className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Stock faible</p>
                <p className="text-2xl font-bold text-orange-600">{lowStockItems.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Expire bientôt</p>
                <p className="text-2xl font-bold text-yellow-600">{expiringItems.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Expiré</p>
                <p className="text-2xl font-bold text-destructive">{expiredItems.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste du stock */}
      {stocks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stocks.map((stock) => {
            const status = getStockStatus(stock);
            return (
              <Card key={stock.id} className="border-border shadow-sm hover:shadow-md transition-all">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg text-foreground">{stock.ingredientName}</CardTitle>
                    <div className={`px-2 py-1 rounded-full text-xs text-white ${status.color}`}>
                      {status.text}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Quantité:</span>
                      <span className="font-medium text-foreground">{stock.quantity} {stock.unit}</span>
                    </div>
                    
                    {stock.expiryDate && (
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Expiration:</span>
                        <span className={`font-medium ${isExpired(stock.expiryDate) ? 'text-destructive' : 
                          isExpiringSoon(stock.expiryDate) ? 'text-yellow-600' : 'text-foreground'}`}>
                          {new Date(stock.expiryDate).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                    )}
                    
                    <div className="flex gap-2 pt-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleEdit(stock)}
                        className="flex-1"
                      >
                        <Edit className="mr-1 h-3 w-3" />
                        Modifier
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => deleteStock(stock.id)}
                        className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="border-border">
          <CardContent className="text-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">Aucun stock enregistré</h3>
            <p className="text-muted-foreground mb-4">Commencez par ajouter vos ingrédients en stock</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default StockManager;
