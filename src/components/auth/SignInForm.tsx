
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChefHat } from 'lucide-react';

interface SignInFormProps {
  onSignIn: (email: string, password: string) => void;
  onSwitchToSignUp: () => void;
  onBack: () => void;
}

const SignInForm: React.FC<SignInFormProps> = ({ onSignIn, onSwitchToSignUp, onBack }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSignIn(formData.email, formData.password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md glass-effect shadow-lg">
        <CardHeader className="text-center">
          <div className="w-12 h-12 elegant-gradient rounded-lg flex items-center justify-center mx-auto mb-4">
            <ChefHat className="text-white h-6 w-6" />
          </div>
          <CardTitle className="text-2xl gradient-text">Se connecter</CardTitle>
          <p className="text-muted-foreground">Accédez à votre espace personnel</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="votre@email.com"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Votre mot de passe"
                required
              />
            </div>
            
            <Button 
              type="submit" 
              className="w-full elegant-gradient text-white"
            >
              Se connecter
            </Button>
          </form>
          
          <div className="mt-6 text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              Pas encore de compte ?{' '}
              <button 
                onClick={onSwitchToSignUp}
                className="text-primary hover:underline"
              >
                S'inscrire
              </button>
            </p>
            <button 
              onClick={onBack}
              className="text-sm text-muted-foreground hover:underline"
            >
              Retour à l'accueil
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SignInForm;
