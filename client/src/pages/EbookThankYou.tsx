import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, BookOpen, Calendar, MessageSquare, Star } from "lucide-react";
import { useLocation } from "wouter";
import Footer from "@/components/Footer";
import { trpc } from "@/lib/trpc";

export default function EbookThankYou() {
  const [, setLocation] = useLocation();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [email, setEmail] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const feedbackMutation = trpc.feedback.submit.useMutation();

  const handleSubmitFeedback = async () => {
    if (rating > 0 && email.trim()) {
      setIsSubmitting(true);
      try {
        await feedbackMutation.mutateAsync({
          email,
          rating,
          comment: comment || undefined,
        });
        setFeedbackSubmitted(true);
        setTimeout(() => {
          setRating(0);
          setComment("");
          setEmail("");
          setFeedbackSubmitted(false);
        }, 3000);
      } catch (error) {
        console.error("Feedback error:", error);
        alert("Erreur lors de l'envoi du feedback. Veuillez réessayer.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-height-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="container flex items-center justify-between py-3 px-4 md:px-0">
          <div className="flex items-center gap-3">
            <picture>
              <source srcSet="/logo-long.webp" type="image/webp" />
              <img src="/logo-long.png" alt="High Level Business" className="h-12 md:h-16 w-auto" width="200" height="64" />
            </picture>
          </div>
          <button
            onClick={() => setLocation("/")}
            className="text-gray-700 hover:text-[#00c4ea] transition text-xs md:text-sm font-medium"
          >
            Retour a l'accueil
          </button>
        </div>
      </nav>

      {/* Hero Section - Thank You */}
      <section className="bg-gradient-to-br from-[#004c85] to-[#0087b2] text-white py-16 md:py-20">
        <div className="container max-w-3xl text-center px-4 md:px-0">
          <div className="mb-6 flex justify-center">
            <CheckCircle className="w-16 md:w-20 h-16 md:h-20 text-[#00c4ea]" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Merci ! 🎉</h1>
          <p className="text-lg md:text-xl text-blue-100 mb-4">
            Votre ebook "D'entrepreneur individuel a EARL ou SASU" a bien ete telecharge.
          </p>
          <p className="text-base md:text-lg text-blue-100">
            Verifiez votre email pour recevoir le lien de telechargement direct.
          </p>
        </div>
      </section>

      {/* Feedback Section */}
      <section className="py-12 md:py-16 bg-blue-50 border-t-4 border-[#00c4ea]">
        <div className="container max-w-2xl px-4 md:px-0">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-[#004c85] mb-8">
            Votre Avis Nous Importe
          </h2>
          
          {feedbackSubmitted ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
              <p className="text-green-700 font-semibold">Merci pour votre retour !</p>
              <p className="text-green-600 text-sm mt-2">Votre avis nous aide a ameliorer nos services.</p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">
              {/* Email Field */}
              <div className="mb-6">
                <label htmlFor="email" className="block text-gray-700 font-semibold mb-3">
                  Votre Email *
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="votre@email.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#004c85] focus:border-transparent"
                />
              </div>

              {/* Rating Stars */}
              <div className="mb-8">
                <p className="text-gray-700 font-semibold mb-4 text-center">Comment evaluez-vous cet ebook ?</p>
                <div className="flex justify-center gap-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="transition transform hover:scale-110"
                    >
                      <Star
                        className={`w-10 h-10 md:w-12 md:h-12 ${
                          star <= (hoveredRating || rating)
                            ? "fill-[#fc8200] text-[#fc8200]"
                            : "text-gray-300"
                        } transition`}
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <p className="text-center text-sm text-gray-600 mt-3">
                    {rating === 1 && "Pas satisfait"}
                    {rating === 2 && "Peu satisfait"}
                    {rating === 3 && "Neutre"}
                    {rating === 4 && "Satisfait"}
                    {rating === 5 && "Tres satisfait"}
                  </p>
                )}
              </div>

              {/* Comment Field */}
              <div className="mb-6">
                <label htmlFor="comment" className="block text-gray-700 font-semibold mb-3">
                  Commentaire (optionnel)
                </label>
                <textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Partagez votre avis sur cet ebook..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#004c85] focus:border-transparent resize-none"
                  rows={4}
                />
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleSubmitFeedback}
                disabled={rating === 0 || !email.trim() || isSubmitting}
                className="w-full bg-[#004c85] hover:bg-[#0087b2] text-white py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                {isSubmitting ? "Envoi en cours..." : "Envoyer mon Avis"}
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Next Steps Section */}
      <section className="py-12 md:py-20 bg-gray-50">
        <div className="container max-w-4xl px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 md:mb-12 text-center text-[#004c85]">
            Prochaines Etapes Recommandees
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {/* Step 1: Read Ebook */}
            <div className="bg-white rounded-lg shadow-lg p-6 md:p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#00c4ea] to-[#0087b2] rounded-lg flex items-center justify-center mb-6">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-[#004c85] mb-4">1. Lire l'ebook</h3>
              <p className="text-sm md:text-base text-gray-600 mb-6">
                Prenez le temps de lire l'ebook pour comprendre les differences entre les statuts et identifier celui qui vous convient.
              </p>
              <p className="text-xs md:text-sm text-gray-500">
                Temps estime : 30-45 minutes
              </p>
            </div>

            {/* Step 2: Attend Masterclass */}
            <div className="bg-white rounded-lg shadow-lg p-6 md:p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#fc8200] to-[#fdb800] rounded-lg flex items-center justify-center mb-6">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-[#004c85] mb-4">2. Assister a une Masterclass</h3>
              <p className="text-sm md:text-base text-gray-600 mb-6">
                Approfondissez vos connaissances avec une masterclass en direct. Chacune coute 49EUR HT et dure environ 2 heures.
              </p>
              <p className="text-xs md:text-sm text-gray-500">
                Prochaines dates disponibles
              </p>
            </div>

            {/* Step 3: Book Consultation */}
            <div className="bg-white rounded-lg shadow-lg p-6 md:p-8 hover:shadow-xl transition">
              <div className="w-12 h-12 bg-gradient-to-br from-[#379a00] to-[#5ac900] rounded-lg flex items-center justify-center mb-6">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg md:text-xl font-bold text-[#004c85] mb-4">3. Consultation Personnalisee</h3>
              <p className="text-sm md:text-base text-gray-600 mb-6">
                Discutez de votre situation specifique lors d'une consultation privee pour un plan d'action sur mesure.
              </p>
              <p className="text-xs md:text-sm text-gray-500">
                30 minutes en visio
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20">
        <div className="container max-w-3xl text-center px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 md:mb-8 text-[#004c85]">
            Pret a Passer a l'Etape Suivante ?
          </h2>
          <p className="text-base md:text-lg text-gray-600 mb-8 md:mb-12">
            Choisissez l'option qui vous convient le mieux pour continuer votre apprentissage et transformer votre entreprise.
          </p>

          <div className="flex flex-col gap-4 max-w-sm mx-auto">
            <Button
              onClick={() => setLocation("/#masterclass")}
              className="bg-[#fc8200] hover:bg-[#fdb800] text-white px-8 py-4 rounded-lg font-semibold text-lg h-auto w-full text-center"
            >
              Decouvrir les Masterclass <ArrowRight className="ml-2 w-5 h-5 hidden md:inline" />
            </Button>
            <Button
              onClick={() => setLocation("/#about")}
              className="bg-[#004c85] hover:bg-[#0087b2] text-white px-8 py-4 rounded-lg font-semibold text-lg h-auto w-full text-center"
            >
              Prendre un Rendez-vous <ArrowRight className="ml-2 w-5 h-5 hidden md:inline" />
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 md:py-20 bg-gray-50">
        <div className="container max-w-3xl px-4 md:px-0">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 md:mb-12 text-center text-[#004c85]">
            Questions Frequentes
          </h2>

          <div className="space-y-4 md:space-y-6">
            <div className="bg-white rounded-lg p-4 md:p-6 shadow">
              <h3 className="text-base md:text-lg font-bold text-[#004c85] mb-3">
                Quand vais-je recevoir l'ebook ?
              </h3>
              <p className="text-sm md:text-base text-gray-600">
                L'ebook est envoye immediatement a l'adresse email que vous avez fournie. Verifiez votre dossier spam si vous ne le trouvez pas dans votre boite de reception.
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 md:p-6 shadow">
              <h3 className="text-base md:text-lg font-bold text-[#004c85] mb-3">
                Puis-je partager l'ebook avec d'autres ?
              </h3>
              <p className="text-sm md:text-base text-gray-600">
                L'ebook est destine a votre usage personnel. Si vous connaissez d'autres entrepreneurs interesses, invitez-les a telecharger leur propre copie sur notre site.
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 md:p-6 shadow">
              <h3 className="text-base md:text-lg font-bold text-[#004c85] mb-3">
                Quel est le format de l'ebook ?
              </h3>
              <p className="text-sm md:text-base text-gray-600">
                L'ebook est au format PDF, compatible avec tous les appareils (ordinateur, tablette, telephone).
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 md:p-6 shadow">
              <h3 className="text-base md:text-lg font-bold text-[#004c85] mb-3">
                Puis-je imprimer l'ebook ?
              </h3>
              <p className="text-sm md:text-base text-gray-600">
                Oui, vous pouvez imprimer l'ebook pour votre usage personnel. Toutefois, pour preserver la planete, nous vous encourageons a privilegier la lecture numerique lorsque cela est possible.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
