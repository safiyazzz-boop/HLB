import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Download, Filter } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface FeedbackItem {
  id: number;
  masterclassId: number;
  masterclassTitle: string;
  email: string;
  firstName?: string;
  lastName?: string;
  rating: number;
  contentQuality?: number;
  presenterQuality?: number;
  pacing?: number;
  interactivity?: number;
  wouldRecommend?: boolean;
  comment?: string;
  suggestedTopics?: string;
  createdAt: string;
}

interface FeedbackStats {
  totalFeedbacks: number;
  averageRating: number;
  averageContentQuality: number;
  averagePresenterQuality: number;
  averagePacing: number;
  averageInteractivity: number;
  recommendationRate: number;
}

export default function AdminFeedback() {
  const [selectedMasterclass, setSelectedMasterclass] = useState<number | null>(null);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [stats, setStats] = useState<FeedbackStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const getAllFeedbacks = trpc.masterclassFeedback.getAll.useQuery(
    { masterclassId: selectedMasterclass || undefined },
    { enabled: false }
  );

  const getFeedbackStats = trpc.masterclassFeedback.getStats.useQuery(
    { masterclassId: selectedMasterclass || 1 },
    { enabled: false }
  );

  const handleLoadFeedbacks = async () => {
    if (!selectedMasterclass) {
      alert('Veuillez sélectionner une masterclass');
      return;
    }

    setIsLoading(true);
    try {
      const [feedbacksData, statsData] = await Promise.all([
        getAllFeedbacks.refetch(),
        getFeedbackStats.refetch(),
      ]);

      if (feedbacksData.data) {
        setFeedbacks(feedbacksData.data as FeedbackItem[]);
      }
      if (statsData.data) {
        setStats(statsData.data as FeedbackStats);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des feedbacks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const StarRating = ({ value }: { value: number }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={16}
          className={star <= Math.round(value) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
        />
      ))}
    </div>
  );

  const exportToCSV = () => {
    if (feedbacks.length === 0) {
      alert('Aucun feedback à exporter');
      return;
    }

    const headers = ['Email', 'Prénom', 'Nom', 'Note', 'Contenu', 'Présentation', 'Rythme', 'Interactivité', 'Recommande', 'Commentaire', 'Sujets suggérés', 'Date'];
    const rows = feedbacks.map(f => [
      f.email,
      f.firstName || '',
      f.lastName || '',
      f.rating,
      f.contentQuality || '',
      f.presenterQuality || '',
      f.pacing || '',
      f.interactivity || '',
      f.wouldRecommend ? 'Oui' : 'Non',
      f.comment || '',
      f.suggestedTopics || '',
      new Date(f.createdAt).toLocaleDateString('fr-FR'),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `feedbacks-${selectedMasterclass}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Feedbacks Masterclass</h1>
          <p className="text-gray-600">Analysez les avis des participants et améliorez vos masterclass</p>
        </div>

        {/* Filtres */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter size={20} />
              Sélectionner une masterclass
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 flex-wrap">
              {[1, 2, 3].map((id) => (
                <Button
                  key={id}
                  onClick={() => setSelectedMasterclass(id)}
                  variant={selectedMasterclass === id ? 'default' : 'outline'}
                  className={selectedMasterclass === id ? 'bg-blue-900' : ''}
                >
                  Masterclass {id}
                </Button>
              ))}
              <Button
                onClick={handleLoadFeedbacks}
                disabled={!selectedMasterclass || isLoading}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {isLoading ? 'Chargement...' : 'Charger les feedbacks'}
              </Button>
              <Button
                onClick={exportToCSV}
                disabled={feedbacks.length === 0}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Download size={16} />
                Exporter CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Statistiques */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Total des feedbacks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalFeedbacks}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold">{stats.averageRating}/5</div>
                  <StarRating value={parseFloat(stats.averageRating as any)} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Taux de recommandation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.recommendationRate}%</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Qualité du contenu</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold">{stats.averageContentQuality}/5</div>
                  <StarRating value={parseFloat(stats.averageContentQuality as any)} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Qualité de la présentation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold">{stats.averagePresenterQuality}/5</div>
                  <StarRating value={parseFloat(stats.averagePresenterQuality as any)} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Rythme et timing</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className="text-2xl font-bold">{stats.averagePacing}/5</div>
                  <StarRating value={parseFloat(stats.averagePacing as any)} />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Liste des feedbacks */}
        {feedbacks.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Feedbacks détaillés ({feedbacks.length})</CardTitle>
              <CardDescription>
                Tous les avis reçus pour cette masterclass
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {feedbacks.map((feedback) => (
                  <div key={feedback.id} className="border rounded-lg p-4 hover:bg-gray-50 transition">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold">
                          {feedback.firstName} {feedback.lastName}
                        </p>
                        <p className="text-sm text-gray-600">{feedback.email}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2 justify-end mb-1">
                          <span className="font-bold">{feedback.rating}/5</span>
                          <StarRating value={feedback.rating} />
                        </div>
                        <p className="text-xs text-gray-500">
                          {new Date(feedback.createdAt).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>

                    {feedback.comment && (
                      <div className="mb-3 p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                        <p className="text-sm"><strong>Commentaire:</strong> {feedback.comment}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm mb-3">
                      {feedback.contentQuality && (
                        <div>
                          <p className="text-gray-600">Contenu</p>
                          <StarRating value={feedback.contentQuality} />
                        </div>
                      )}
                      {feedback.presenterQuality && (
                        <div>
                          <p className="text-gray-600">Présentation</p>
                          <StarRating value={feedback.presenterQuality} />
                        </div>
                      )}
                      {feedback.pacing && (
                        <div>
                          <p className="text-gray-600">Rythme</p>
                          <StarRating value={feedback.pacing} />
                        </div>
                      )}
                      {feedback.interactivity && (
                        <div>
                          <p className="text-gray-600">Interactivité</p>
                          <StarRating value={feedback.interactivity} />
                        </div>
                      )}
                      {feedback.wouldRecommend !== undefined && (
                        <div>
                          <p className="text-gray-600">Recommande</p>
                          <p className="font-semibold">{feedback.wouldRecommend ? '✓ Oui' : '✗ Non'}</p>
                        </div>
                      )}
                    </div>

                    {feedback.suggestedTopics && (
                      <div className="p-3 bg-green-50 rounded border-l-4 border-green-500">
                        <p className="text-sm"><strong>Sujets suggérés:</strong> {feedback.suggestedTopics}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {feedbacks.length === 0 && !isLoading && selectedMasterclass && (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-gray-600">
                Aucun feedback reçu pour cette masterclass pour le moment.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
