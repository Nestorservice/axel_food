
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/contexts/AppContext';
import { Person } from '@/types';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const PeopleManager: React.FC = () => {
  const { people, addPerson, updatePerson, deletePerson } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'male' as 'male' | 'female' | 'other',
  });

  const resetForm = () => {
    setFormData({ name: '', age: '', gender: 'male' });
    setEditingPerson(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.age) return;

    const age = parseInt(formData.age);
    const ageGroup = age < 12 ? 'child' : age < 18 ? 'teenager' : 'adult';

    const personData = {
      name: formData.name,
      age,
      gender: formData.gender,
      ageGroup: ageGroup as 'child' | 'teenager' | 'adult',
    };

    if (editingPerson) {
      updatePerson(editingPerson.id, personData);
    } else {
      addPerson(personData);
    }

    resetForm();
    setIsDialogOpen(false);
  };

  const handleEdit = (person: Person) => {
    setEditingPerson(person);
    setFormData({
      name: person.name,
      age: person.age.toString(),
      gender: person.gender,
    });
    setIsDialogOpen(true);
  };

  const getAgeGroupLabel = (ageGroup: string) => {
    switch (ageGroup) {
      case 'child': return 'Enfant';
      case 'teenager': return 'Adolescent';
      case 'adult': return 'Adulte';
      default: return '';
    }
  };

  const getGenderLabel = (gender: string) => {
    switch (gender) {
      case 'male': return 'Homme';
      case 'female': return 'Femme';
      case 'other': return 'Autre';
      default: return '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-green-700 to-amber-600 bg-clip-text text-transparent mb-2">
            Gestion des personnes
          </h2>
          <p className="text-green-600">Configurez les profils pour ajuster les portions</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="bg-gradient-to-r from-green-600 to-amber-500 hover:from-green-700 hover:to-amber-600 text-white shadow-md"
              onClick={resetForm}
            >
              <Plus className="mr-2 h-4 w-4" />
              Ajouter une personne
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingPerson ? 'Modifier la personne' : 'Ajouter une personne'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nom</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Entrez le nom"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="age">Âge</Label>
                <Input
                  id="age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  placeholder="Entrez l'âge"
                  min="0"
                  max="120"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="gender">Genre</Label>
                <Select value={formData.gender} onValueChange={(value: 'male' | 'female' | 'other') => 
                  setFormData({ ...formData, gender: value })
                }>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Homme</SelectItem>
                    <SelectItem value="female">Femme</SelectItem>
                    <SelectItem value="other">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1 bg-gradient-to-r from-green-600 to-amber-500 hover:from-green-700 hover:to-amber-600">
                  {editingPerson ? 'Modifier' : 'Ajouter'}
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

      {/* People List */}
      {people.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {people.map((person) => (
            <Card key={person.id} className="border-green-100 shadow-sm hover:shadow-md transition-all">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-green-800">{person.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-green-600">Âge:</span>
                    <span className="font-medium text-green-800">{person.age} ans</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-green-600">Genre:</span>
                    <span className="font-medium text-green-800">{getGenderLabel(person.gender)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-green-600">Catégorie:</span>
                    <span className="font-medium text-green-800">{getAgeGroupLabel(person.ageGroup)}</span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => handleEdit(person)}
                    className="flex-1 border-green-200 text-green-700 hover:bg-green-50"
                  >
                    <Edit className="mr-1 h-3 w-3" />
                    Modifier
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => deletePerson(person.id)}
                    className="border-red-200 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-green-100">
          <CardContent className="text-center py-12">
            <Edit className="h-12 w-12 text-green-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-green-800 mb-2">Aucune personne ajoutée</h3>
            <p className="text-green-600 mb-4">Commencez par ajouter les personnes de votre foyer</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PeopleManager;
