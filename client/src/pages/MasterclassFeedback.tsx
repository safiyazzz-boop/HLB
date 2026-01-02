import { useState } from 'react';
import { useSearchParams } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Star } from 'lucide-react';
import { trpc } from '@/lib/trpc';

export default function MasterclassFeedback() {
  const [searchParams] = useSearchParams();
  const masterclassId = searchParams.get('masterclassId');
  const masterclassTitle = searchParams.get('title') || 'Masterclass';
  const email = searchParams.get('email') || '';

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: email,
    rating: 0,
    contentQuality: 0,
    presenterQuality: 0,
    pacing: 0,
    interactivity: 0,
    wouldRecommend: false,
    comment: '',
    suggestedTopics: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const submitFeedback = trpc.masterclassFeedback.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      setIsLoading(false);
    },
    onError: (error) => {
      console.error('Erreur lors de l\'envoi du feedback:', error);
      setIsLoading(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (!masterclassId) {
      alert('ID de masterclass manquant');
      setIsLoading(false);
      return;
    }

    await submitFeedback.mutateAsync({
      masterclassId: parseInt(masterclassId),
      masterclassTitle: masterclassTitle,
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
      rating: formData.rating,
      contentQuality: formData.contentQuality,
      presenterQuality: formData.presenterQuality,
      pacing: formData.pacing,
      interactivity: formData.interactivity,
      wouldRecommend: formData.wouldRecommend,
      comment: formData.comment,
      suggestedTopics: formData.suggestedTopics,
    });
  };

  const StarRating = ({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) => (
    <div className="mb-4">
      <label className="block text-sm font-medium mb-2">{label}</label>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => onChange(star)}
            className="focus:outline-none transition-transform hover:scale-110"
          >
            <Star
              size={28}
              className={star <= value ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
            />
          </button>
        ))}
      </div>
    </div>
  );

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="text-5xl mb-4">✓</div>
            <CardTitle>Merci pour votre feedback !</CardTitle>
            <CardDescription>
              Votre avis nous aide à améliorer nos masterclass
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-600 mb-6">
              Nous avons bien reçu votre feedback et l'équipe High Level Business l'examinera attentivement.
            </p>
            <Button
              onClick={() => window.location.href = '/'}
              className="w-full bg-blue-900 hover:bg-blue-800"
            >
              Retour à l'accueil
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-800 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Feedback - {masterclassTitle}</CardTitle>
            <CardDescription>
              Aidez-nous à améliorer nos masterclass en partageant votre avis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Informations personnelles */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Prénom</label>
                  <Input
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="Votre prénom"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Nom</label>
                  <Input
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Votre nom"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="votre@email.com"
                  required
                />
              </div>

              {/* Évaluations */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Évaluation</h3>
                
                <StarRating
                  label="Note globale"
                  value={formData.rating}
                  onChange={(v) => setFormData({ ...formData, rating: v })}
                />

                <StarRating
                  label="Qualité du contenu"
                  value={formData.contentQuality}
                  onChange={(v) => setFormData({ ...formData, contentQuality: v })}
                />

                <StarRating
                  label="Qualité de la présentation"
                  value={formData.presenterQuality}
                  onChange={(v) => setFormData({ ...formData, presenterQuality: v })}
                />

                <StarRating
                  label="Rythme et timing"
                  value={formData.pacing}
                  onChange={(v) => setFormData({ ...formData, pacing: v })}
                />

                <StarRating
                  label="Interactivité"
                  value={formData.interactivity}
                  onChange={(v) => setFormData({ ...formData, interactivity: v })}
                />
              </div>

              {/* Recommandation */}
              <div className="border-t pt-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.wouldRecommend}
                    onChange={(e) => setFormData({ ...formData, wouldRecommend: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <span className="text-sm font-medium">
                    Je recommanderais cette masterclass à d'autres entrepreneurs
                  </span>
                </label>
              </div>

              {/* Commentaires */}
              <div className="border-t pt-6">
                <label className="block text-sm font-medium mb-2">Commentaires (optionnel)</label>
                <Textarea
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  placeholder="Partagez vos impressions, points forts, points à améliorer..."
                  rows={4}
                />
              </div>

              {/* Sujets suggérés */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Sujets que vous aimeriez explorer (optionnel)
                </label>
                <Textarea
                  value={formData.suggestedTopics}
                  onChange={(e) => setFormData({ ...formData, suggestedTopics: e.target.value })}
                  placeholder="Quels sujets aimeriez-vous que nous couvrons dans les prochaines masterclass ?"
                  rows={3}
                />
              </div>

              {/* Bouton de soumission */}
              <div className="flex gap-4 pt-6 border-t">
                <Button
                  type="submit"
                  disabled={isLoading || formData.rating === 0}
                  className="flex-1 bg-blue-900 hover:bg-blue-800 text-white"
                >
                  {isLoading ? 'Envoi en cours...' : 'Envoyer mon feedback'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => window.location.href = '/'}
                  className="flex-1"
                >
                  Annuler
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
