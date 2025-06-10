
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChefHat, Calendar, ShoppingCart, Users, Star, Clock } from 'lucide-react';

interface LandingPageProps {
  onSignIn: () => void;
  onSignUp: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onSignIn, onSignUp }) => {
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
            <div className="flex items-center space-x-2">
              <Button variant="ghost" onClick={onSignIn}>
                Se connecter
              </Button>
              <Button className="elegant-gradient text-white" onClick={onSignUp}>
                S'inscrire
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold gradient-text mb-6">
            Planifiez vos repas
            <br />
            <span className="text-foreground">en toute simplicité</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Gérez vos plats, planifiez vos menus, générez automatiquement vos listes de courses 
            et optimisez votre stock d'ingrédients. Tout cela dans une interface élégante et intuitive.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="elegant-gradient text-white shadow-lg hover:shadow-xl"
              onClick={onSignUp}
            >
              Commencer gratuitement
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={onSignIn}
            >
              Se connecter
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-lg text-muted-foreground">
              Des fonctionnalités pensées pour simplifier votre quotidien
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="card-hover border-border">
              <CardHeader>
                <div className="w-12 h-12 elegant-gradient rounded-lg flex items-center justify-center mb-4">
                  <Users className="text-white h-6 w-6" />
                </div>
                <CardTitle>Gestion des personnes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Configurez le nombre de personnes et leurs profils pour adapter automatiquement les quantités.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover border-border">
              <CardHeader>
                <div className="w-12 h-12 elegant-gradient rounded-lg flex items-center justify-center mb-4">
                  <ChefHat className="text-white h-6 w-6" />
                </div>
                <CardTitle>Catalogue de plats</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Enregistrez vos recettes favorites avec les ingrédients et instructions de préparation.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover border-border">
              <CardHeader>
                <div className="w-12 h-12 elegant-gradient rounded-lg flex items-center justify-center mb-4">
                  <Calendar className="text-white h-6 w-6" />
                </div>
                <CardTitle>Planification intelligente</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Programmez vos repas sur une semaine et visualisez votre planning en un coup d'œil.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover border-border">
              <CardHeader>
                <div className="w-12 h-12 elegant-gradient rounded-lg flex items-center justify-center mb-4">
                  <ShoppingCart className="text-white h-6 w-6" />
                </div>
                <CardTitle>Liste de courses auto</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Générez automatiquement votre liste de courses basée sur vos menus planifiés.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover border-border">
              <CardHeader>
                <div className="w-12 h-12 elegant-gradient rounded-lg flex items-center justify-center mb-4">
                  <Star className="text-white h-6 w-6" />
                </div>
                <CardTitle>Gestion de stock</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Suivez vos stocks d'ingrédients et évitez les achats redondants.
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover border-border">
              <CardHeader>
                <div className="w-12 h-12 elegant-gradient rounded-lg flex items-center justify-center mb-4">
                  <Clock className="text-white h-6 w-6" />
                </div>
                <CardTitle>Gain de temps</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Automatisez vos tâches répétitives et concentrez-vous sur l'essentiel : cuisiner !
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold gradient-text mb-6">
            Prêt à révolutionner
            <br />
            votre façon de cuisiner ?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Rejoignez des milliers d'utilisateurs qui ont déjà simplifié leur quotidien culinaire.
          </p>
          <Button 
            size="lg" 
            className="elegant-gradient text-white shadow-lg hover:shadow-xl"
            onClick={onSignUp}
          >
            Commencer maintenant
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <div className="w-6 h-6 elegant-gradient rounded-lg flex items-center justify-center">
              <ChefHat className="text-white h-3 w-3" />
            </div>
            <span className="font-semibold text-foreground">Meal Planner</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 Meal Planner. Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
