
import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Calendar, 
  List, 
  Users, 
  ShoppingCart,
  Package,
  Utensils,
  Menu,
  ChefHat,
  LogOut
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: string;
  onViewChange: (view: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, onViewChange }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, signOut } = useAuth();

  const navigationItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: Calendar },
    { id: 'people', label: 'Personnes', icon: Users },
    { id: 'dishes', label: 'Plats', icon: Utensils },
    { id: 'planning', label: 'Planning', icon: Calendar },
    { id: 'shopping', label: 'Liste de courses', icon: ShoppingCart },
    { id: 'stock', label: 'Stock', icon: Package },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 elegant-gradient rounded-lg flex items-center justify-center">
                <ChefHat className="text-white h-4 w-4" />
              </div>
              <h1 className="text-xl font-bold gradient-text">
                Meal Planner
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-muted-foreground">
                Bonjour, {user?.name}
              </span>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={signOut}
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Déconnexion
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={cn(
          "bg-white/60 backdrop-blur-sm border-r border-border transition-all duration-300 ease-in-out",
          sidebarOpen ? "w-64" : "w-0 overflow-hidden",
          "lg:w-64 lg:overflow-visible"
        )}>
          <nav className="p-4 space-y-2">
            {navigationItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <Button
                  key={item.id}
                  variant={currentView === item.id ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start text-left font-medium transition-all duration-200",
                    currentView === item.id 
                      ? "elegant-gradient text-white shadow-md" 
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                  onClick={() => onViewChange(item.id)}
                >
                  <IconComponent className="mr-3 h-4 w-4" />
                  {item.label}
                </Button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
