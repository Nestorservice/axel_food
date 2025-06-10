
import React, { useState } from 'react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { AppProvider } from '@/contexts/AppContext';
import Layout from '@/components/Layout';
import Dashboard from '@/components/Dashboard';
import PeopleManager from '@/components/PeopleManager';
import DishManager from '@/components/DishManager';
import MealPlanner from '@/components/MealPlanner';
import ShoppingList from '@/components/ShoppingList';
import StockManager from '@/components/StockManager';
import LandingPage from '@/components/LandingPage';
import SignInForm from '@/components/auth/SignInForm';
import SignUpForm from '@/components/auth/SignUpForm';

const AppContent = () => {
  const { isAuthenticated, signIn, signUp } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');
  const [authView, setAuthView] = useState<'landing' | 'signin' | 'signup'>('landing');

  const handleSignIn = async (email: string, password: string) => {
    try {
      await signIn(email, password);
      setAuthView('landing');
    } catch (error) {
      console.error('Erreur de connexion:', error);
    }
  };

  const handleSignUp = async (name: string, email: string, password: string) => {
    try {
      await signUp(name, email, password);
      setAuthView('landing');
    } catch (error) {
      console.error('Erreur d\'inscription:', error);
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'people':
        return <PeopleManager />;
      case 'dishes':
        return <DishManager />;
      case 'planning':
        return <MealPlanner />;
      case 'shopping':
        return <ShoppingList />;
      case 'stock':
        return <StockManager />;
      default:
        return <Dashboard />;
    }
  };

  if (!isAuthenticated) {
    switch (authView) {
      case 'signin':
        return (
          <SignInForm
            onSignIn={handleSignIn}
            onSwitchToSignUp={() => setAuthView('signup')}
            onBack={() => setAuthView('landing')}
          />
        );
      case 'signup':
        return (
          <SignUpForm
            onSignUp={handleSignUp}
            onSwitchToSignIn={() => setAuthView('signin')}
            onBack={() => setAuthView('landing')}
          />
        );
      default:
        return (
          <LandingPage
            onSignIn={() => setAuthView('signin')}
            onSignUp={() => setAuthView('signup')}
          />
        );
    }
  }

  return (
    <AppProvider>
      <Layout currentView={currentView} onViewChange={setCurrentView}>
        {renderContent()}
      </Layout>
    </AppProvider>
  );
};

const Index = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default Index;
