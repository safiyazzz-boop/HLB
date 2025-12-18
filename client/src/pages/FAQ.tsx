import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Link } from "wouter";

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const faqItems: FAQItem[] = [
  // Masterclass FAQs
  {
    id: "masterclass-1",
    category: "Masterclass",
    question: "Comment accéder à la masterclass après l'achat ?",
    answer:
      "Après votre paiement, vous recevrez un email de confirmation avec le lien Teams pour accéder à la masterclass. Assurez-vous de vérifier votre dossier spam si vous ne le recevez pas dans votre boîte de réception.",
  },
  {
    id: "masterclass-2",
    category: "Masterclass",
    question: "Puis-je assister à la masterclass en retard ?",
    answer:
      "Oui, vous pouvez rejoindre la masterclass à tout moment pendant sa durée. Cependant, nous vous recommandons de vous connecter au début pour ne pas manquer les informations importantes.",
  },
  {
    id: "masterclass-3",
    category: "Masterclass",
    question: "La masterclass est-elle enregistrée ?",
    answer:
      "Oui, toutes les masterclass sont enregistrées et vous aurez accès à la vidéo après l'événement. Un lien de téléchargement vous sera envoyé par email.",
  },
  {
    id: "masterclass-4",
    category: "Masterclass",
    question: "Combien de temps dure une masterclass ?",
    answer:
      "Les masterclass durent généralement entre 60 et 90 minutes, incluant une période de questions-réponses à la fin.",
  },
  {
    id: "masterclass-5",
    category: "Masterclass",
    question: "Puis-je obtenir un remboursement ?",
    answer:
      "Oui, vous pouvez demander un remboursement dans les 7 jours suivant votre achat, sans questions posées. Contactez-nous à direction@highlevel.business pour initier le processus.",
  },

  // Rendez-vous FAQs
  {
    id: "appointment-1",
    category: "Rendez-vous",
    question: "Comment réserver un rendez-vous ?",
    answer:
      "Cliquez sur le bouton 'Prendre rendez-vous' sur notre site. Vous serez redirigé vers notre calendrier Calendly où vous pourrez choisir un créneau disponible.",
  },
  {
    id: "appointment-2",
    category: "Rendez-vous",
    question: "Combien de temps dure un rendez-vous exploratoire ?",
    answer:
      "Les rendez-vous exploratoires durent 20 minutes. C'est le moment idéal pour discuter de votre situation, clarifier vos enjeux et identifier les leviers prioritaires.",
  },
  {
    id: "appointment-3",
    category: "Rendez-vous",
    question: "Puis-je reprogrammer mon rendez-vous ?",
    answer:
      "Oui, vous pouvez reprogrammer votre rendez-vous directement depuis le lien Calendly que vous avez reçu. Si vous avez des difficultés, contactez-nous à direction@highlevel.business.",
  },
  {
    id: "appointment-4",
    category: "Rendez-vous",
    question: "Comment se déroule le rendez-vous ?",
    answer:
      "Le rendez-vous se fait via Teams. Vous recevrez un lien de connexion par email. Assurez-vous d'avoir une bonne connexion internet et un environnement calme pour la discussion.",
  },
  {
    id: "appointment-5",
    category: "Rendez-vous",
    question: "Que se passe-t-il après le rendez-vous ?",
    answer:
      "Après le rendez-vous, nous vous enverrons un récapitulatif des points discutés et des pistes de réflexion. Si cela fait sens, nous pouvons discuter d'un accompagnement plus approfondi.",
  },

  // Ebooks FAQs
  {
    id: "ebook-1",
    category: "Ebooks",
    question: "Comment télécharger les ebooks gratuits ?",
    answer:
      "Remplissez simplement le formulaire sur la page d'accueil avec votre email. Vous recevrez immédiatement un lien de téléchargement pour accéder aux ebooks.",
  },
  {
    id: "ebook-2",
    category: "Ebooks",
    question: "Quels sujets couvrent les ebooks ?",
    answer:
      "Nos ebooks couvrent les sujets clés : statuts juridiques, subventions, financement privé, et fonds d'investissement. Chaque ebook est conçu pour rendre ces mécanismes lisibles et comparables.",
  },
  {
    id: "ebook-3",
    category: "Ebooks",
    question: "Puis-je partager les ebooks avec mon équipe ?",
    answer:
      "Oui, vous pouvez partager les ebooks avec votre équipe. Cependant, nous vous demandons de respecter les droits d'auteur et de ne pas les distribuer publiquement.",
  },
  {
    id: "ebook-4",
    category: "Ebooks",
    question: "Les ebooks sont-ils mis à jour régulièrement ?",
    answer:
      "Oui, nous mettons à jour nos ebooks régulièrement pour refléter les changements légaux et réglementaires. Les utilisateurs reçoivent une notification lorsqu'une nouvelle version est disponible.",
  },

  // Paiement FAQs
  {
    id: "payment-1",
    category: "Paiement",
    question: "Quels modes de paiement acceptez-vous ?",
    answer:
      "Nous acceptons tous les modes de paiement via Stripe : cartes de crédit (Visa, Mastercard, American Express), Apple Pay, et Google Pay.",
  },
  {
    id: "payment-2",
    category: "Paiement",
    question: "Mon paiement a échoué, que dois-je faire ?",
    answer:
      "Vérifiez que votre carte est valide et qu'il y a suffisamment de fonds. Si le problème persiste, essayez un autre mode de paiement ou contactez votre banque. Si vous continuez à rencontrer des problèmes, contactez-nous.",
  },
  {
    id: "payment-3",
    category: "Paiement",
    question: "Est-ce que ma transaction est sécurisée ?",
    answer:
      "Oui, tous les paiements sont traités via Stripe, qui utilise le chiffrement SSL et respecte les normes PCI DSS pour la sécurité des données de paiement.",
  },
  {
    id: "payment-4",
    category: "Paiement",
    question: "Recevrai-je une facture ?",
    answer:
      "Oui, une facture sera envoyée à votre email après le paiement. Vous pouvez également la télécharger depuis votre compte.",
  },
  {
    id: "payment-5",
    category: "Paiement",
    question: "Quel est le délai de remboursement ?",
    answer:
      "Les remboursements sont généralement traités dans les 5 à 10 jours ouvrables. Vous recevrez une confirmation par email une fois le remboursement initié.",
  },

  // Général FAQs
  {
    id: "general-1",
    category: "Général",
    question: "Qui est derrière High Level Business ?",
    answer:
      "High Level Business est dirigé par un consultant en optimisation fiscale et financement d'entreprise avec une expérience entrepreneuriale concrète. Notre objectif est de rendre accessibles les mécanismes complexes de gestion d'entreprise.",
  },
  {
    id: "general-2",
    category: "Général",
    question: "Comment puis-je vous contacter ?",
    answer:
      "Vous pouvez nous contacter via : Email : direction@highlevel.business | Téléphone : +33 7 49 02 83 41 | LinkedIn et Instagram : @HighLevelBusiness",
  },
  {
    id: "general-3",
    category: "Général",
    question: "Proposez-vous des accompagnements personnalisés ?",
    answer:
      "Oui, nous proposons des accompagnements personnalisés adaptés à votre situation. Réservez un rendez-vous exploratoire pour en discuter.",
  },
  {
    id: "general-4",
    category: "Général",
    question: "Quelle est votre politique de confidentialité ?",
    answer:
      "Votre confidentialité est importante pour nous. Nous ne partageons jamais vos données personnelles avec des tiers sans votre consentement. Consultez notre politique de confidentialité pour plus de détails.",
  },
  {
    id: "general-5",
    category: "Général",
    question: "Offrez-vous des formations en groupe ?",
    answer:
      "Oui, nous proposons des masterclass régulières sur des sujets spécifiques. Consultez notre page Masterclass pour voir les prochaines sessions disponibles.",
  },
];

export default function FAQ() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("Tous");

  const categories = ["Tous", ...Array.from(new Set(faqItems.map(item => item.category)))];
  const filteredItems =
    selectedCategory === "Tous"
      ? faqItems
      : faqItems.filter(item => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0087B2] to-[#004c85] text-white py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Questions Fréquemment Posées</h1>
          <p className="text-lg text-blue-100">
            Trouvez les réponses aux questions les plus courantes sur nos services, paiements et
            accompagnements.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto max-w-4xl px-4 py-16">
        {/* Category Filter */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold mb-6 text-foreground">Filtrer par catégorie</h2>
          <div className="flex flex-wrap gap-3">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full font-medium transition-all ${
                  selectedCategory === category
                    ? "bg-[#0087B2] text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {filteredItems.map(item => (
            <div
              key={item.id}
              className="border border-gray-200 rounded-lg overflow-hidden bg-white hover:shadow-md transition-shadow"
            >
              <button
                onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1 text-left">
                  <div className="text-sm font-medium text-[#0087B2] mb-1">{item.category}</div>
                  <h3 className="text-lg font-semibold text-foreground">{item.question}</h3>
                </div>
                <ChevronDown
                  size={24}
                  className={`flex-shrink-0 ml-4 text-[#0087B2] transition-transform ${
                    expandedId === item.id ? "rotate-180" : ""
                  }`}
                />
              </button>

              {expandedId === item.id && (
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                  <p className="text-gray-700 leading-relaxed">{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-16 bg-gradient-to-r from-[#0087B2] to-[#004c85] rounded-lg p-8 text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Vous n'avez pas trouvé votre réponse ?</h2>
          <p className="mb-6 text-blue-100">
            Contactez-nous directement, nous sommes là pour vous aider.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="mailto:direction@highlevel.business"
              className="px-6 py-3 bg-white text-[#0087B2] font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              Envoyer un message
            </a>
            <a
              href="tel:+33749028341"
              className="px-6 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-[#0087B2] transition-colors"
            >
              Nous appeler
            </a>
          </div>
        </div>

        {/* Related Links */}
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2 text-foreground">Découvrir les Masterclass</h3>
            <p className="text-gray-600 mb-4">
              Apprenez directement de nos experts lors de nos masterclass en ligne.
            </p>
            <Link href="/masterclass">
              <a className="text-[#0087B2] font-semibold hover:underline">Voir les masterclass →</a>
            </Link>
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2 text-foreground">Rendez-vous Exploratoire</h3>
            <p className="text-gray-600 mb-4">
              Discutez de votre situation avec un consultant en 20 minutes.
            </p>
            <Link href="/appointment">
              <a className="text-[#0087B2] font-semibold hover:underline">Réserver maintenant →</a>
            </Link>
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2 text-foreground">Ressources Gratuites</h3>
            <p className="text-gray-600 mb-4">
              Téléchargez nos ebooks pour mieux comprendre les mécanismes.
            </p>
            <Link href="/#resources">
              <a className="text-[#0087B2] font-semibold hover:underline">Accéder aux ressources →</a>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
