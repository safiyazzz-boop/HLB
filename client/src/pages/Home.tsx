import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BookOpen, Calendar, DollarSign, TrendingUp } from "lucide-react";
import { useState } from "react";
import MasterclassModal from "@/components/MasterclassModal";
import AppointmentModal from "@/components/AppointmentModal";

export default function Home() {
  const [showMasterclassModal, setShowMasterclassModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="container flex items-center justify-between py-4">
          <div className="text-2xl font-bold bg-gradient-to-r from-[#00c4ea] to-[#0087b2] bg-clip-text text-transparent">
            High Level Business
          </div>
          <div className="flex gap-6">
            <a href="#services" className="text-gray-700 hover:text-[#004c85] transition">Services</a>
            <a href="#masterclass" className="text-gray-700 hover:text-[#004c85] transition">Masterclass</a>
            <a href="#about" className="text-gray-700 hover:text-[#004c85] transition">À propos</a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#004c85] to-[#0087b2] text-white py-20">
        <div className="container">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold mb-6">
              Optimisez votre fiscalité et financez votre croissance
            </h1>
            <p className="text-xl mb-8 text-blue-100">
              Conseil expert en optimisation fiscale, financement privé et levée de fonds pour entrepreneurs en entreprises individuelles, EURL et SARL.
            </p>
            <div className="flex gap-4">
              <Button
                onClick={() => setShowMasterclassModal(true)}
                className="bg-[#379a00] hover:bg-[#5ac900] text-white px-8 py-3 rounded-lg font-semibold"
              >
                S'inscrire à une masterclass <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button
                onClick={() => setShowAppointmentModal(true)}
                className="bg-white text-[#004c85] hover:bg-gray-100 px-8 py-3 rounded-lg font-semibold"
              >
                Prendre un rendez-vous privé
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-gray-50">
        <div className="container">
          <h2 className="text-4xl font-bold mb-4 text-[#004c85]">Nos Services</h2>
          <p className="text-gray-600 mb-12 max-w-2xl">
            Nous accompagnons les entrepreneurs à chaque étape de leur développement avec des solutions fiscales et financières adaptées.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Service 1 */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-[#00c4ea] to-[#0087b2] rounded-lg flex items-center justify-center mb-4">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-[#004c85]">Optimisation Fiscale</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Réduisez votre charge fiscale légalement. Nous analysons votre situation et vous proposons des stratégies adaptées pour payer moins d'impôts tout en restant conforme à la loi.
                </p>
              </CardContent>
            </Card>

            {/* Service 2 */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-[#fc8200] to-[#fdb800] rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-[#004c85]">Financement Privé</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Explorez les opportunités de financement privé. Business angels, capital-risque, crowdfunding : nous vous guidons vers les meilleures sources de financement pour votre projet.
                </p>
              </CardContent>
            </Card>

            {/* Service 3 */}
            <Card className="border-0 shadow-lg hover:shadow-xl transition">
              <CardHeader>
                <div className="w-12 h-12 bg-gradient-to-br from-[#379a00] to-[#5ac900] rounded-lg flex items-center justify-center mb-4">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-[#004c85]">Levée de Fonds</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Structurez votre levée de fonds. De la préparation du dossier à la négociation avec les investisseurs, nous vous accompagnons à chaque étape.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Masterclass Section */}
      <section id="masterclass" className="py-20">
        <div className="container">
          <h2 className="text-4xl font-bold mb-4 text-[#004c85]">Nos Masterclass</h2>
          <p className="text-gray-600 mb-12 max-w-2xl">
            Participez à nos masterclass exclusives pour approfondir vos connaissances en fiscalité et financement d'entreprise.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Masterclass 1 */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-[#004c85]">Optimisation Fiscale pour Entrepreneurs</CardTitle>
                <CardDescription>Réduire légalement vos impôts</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-6">
                  Découvrez les stratégies légales pour optimiser votre fiscalité. Nous couvrons les structures juridiques, les régimes fiscaux et les dispositifs d'aide disponibles.
                </p>
                <div className="flex items-center gap-4 mb-6">
                  <Calendar className="w-5 h-5 text-[#00c4ea]" />
                  <span className="text-gray-700">Dates : À définir selon vos disponibilités</span>
                </div>
                <Button
                  onClick={() => setShowMasterclassModal(true)}
                  className="w-full bg-[#00c4ea] hover:bg-[#0087b2] text-white"
                >
                  S'inscrire
                </Button>
              </CardContent>
            </Card>

            {/* Masterclass 2 */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-[#004c85]">Financement et Levée de Fonds</CardTitle>
                <CardDescription>Financer votre croissance</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-6">
                  Apprenez comment accéder à des financements privés. Nous explorons les différentes sources de financement et comment les approcher efficacement.
                </p>
                <div className="flex items-center gap-4 mb-6">
                  <Calendar className="w-5 h-5 text-[#fc8200]" />
                  <span className="text-gray-700">Dates : À définir selon vos disponibilités</span>
                </div>
                <Button
                  onClick={() => setShowMasterclassModal(true)}
                  className="w-full bg-[#fc8200] hover:bg-[#fdb800] text-white"
                >
                  S'inscrire
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-gray-50">
        <div className="container">
          <h2 className="text-4xl font-bold mb-8 text-[#004c85]">À Propos</h2>
          <div className="max-w-3xl">
            <p className="text-gray-700 text-lg mb-6">
              High Level Business est votre partenaire de confiance pour optimiser votre fiscalité et financer votre croissance. Avec une expertise approfondie en droit fiscal et financement d'entreprise, nous accompagnons les entrepreneurs à transformer leurs défis en opportunités.
            </p>
            <p className="text-gray-700 text-lg mb-6">
              Que vous soyez en entreprise individuelle, EURL ou SARL, nous proposons des solutions personnalisées adaptées à votre situation spécifique. Notre approche combine rigueur fiscale et stratégie financière pour maximiser votre rentabilité.
            </p>
            <p className="text-gray-700 text-lg">
              Nous croyons que chaque entrepreneur mérite un conseil de qualité et accessible. C'est pourquoi nous proposons des masterclass, des consultations privées et un accompagnement personnalisé pour vous aider à atteindre vos objectifs.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-[#379a00] to-[#5ac900]">
        <div className="container text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Prêt à optimiser votre fiscalité ?</h2>
          <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto">
            Prenez un rendez-vous privé pour discuter de votre situation spécifique et découvrir comment nous pouvons vous aider.
          </p>
          <Button
            onClick={() => setShowAppointmentModal(true)}
            className="bg-white text-[#379a00] hover:bg-gray-100 px-8 py-3 rounded-lg font-semibold text-lg"
          >
            Prendre un rendez-vous maintenant
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#004c85] text-white py-12">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-bold mb-4">High Level Business</h3>
              <p className="text-blue-100">
                Conseil en optimisation fiscale et financement d'entreprise pour entrepreneurs.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Liens rapides</h4>
              <ul className="space-y-2 text-blue-100">
                <li><a href="#services" className="hover:text-white transition">Services</a></li>
                <li><a href="#masterclass" className="hover:text-white transition">Masterclass</a></li>
                <li><a href="#about" className="hover:text-white transition">À propos</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Nous contacter</h4>
              <p className="text-blue-100">
                Prenez un rendez-vous privé ou inscrivez-vous à une masterclass pour en savoir plus.
              </p>
            </div>
          </div>
          <div className="border-t border-blue-400 pt-8 text-center text-blue-100">
            <p>&copy; 2025 High Level Business. Tous droits réservés.</p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <MasterclassModal open={showMasterclassModal} onOpenChange={setShowMasterclassModal} />
      <AppointmentModal open={showAppointmentModal} onOpenChange={setShowAppointmentModal} />
    </div>
  );
}
