import { useTranslation } from 'react-i18next';
import { HealthCard } from '@/components/ui/health-card';
import { GraduationCap, Droplets, Heart, Shield, Utensils, Users } from 'lucide-react';

export default function EducationPage() {
  const { t } = useTranslation();

  const educationCards = [
    {
      icon: Droplets,
      title: "Water Safety",
      content: "Always boil water before drinking. Look for clear, odorless water. Avoid stagnant water sources.",
      tips: ["Boil water for 5 minutes", "Use water purification tablets", "Store in clean containers"]
    },
    {
      icon: Utensils,
      title: "Food Hygiene",
      content: "Wash hands before eating. Cook food thoroughly. Avoid raw or undercooked food.",
      tips: ["Wash hands with soap", "Cook meat thoroughly", "Eat hot, freshly cooked food"]
    },
    {
      icon: Heart,
      title: "Symptom Recognition",
      content: "Know the early signs of water-borne diseases. Report symptoms immediately.",
      tips: ["Watch for diarrhea", "Monitor fever patterns", "Note vomiting episodes"]
    },
    {
      icon: Shield,
      title: "Prevention Methods",
      content: "Simple steps to prevent disease outbreaks in your community.",
      tips: ["Maintain clean toilets", "Dispose waste properly", "Keep water sources clean"]
    },
    {
      icon: Users,
      title: "Community Health",
      content: "Work together to maintain community health and prevent disease spread.",
      tips: ["Share health information", "Help sick neighbors", "Report health concerns"]
    }
  ];

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {t('education')}
          </h1>
          <p className="text-muted-foreground">
            Essential health knowledge for disease prevention
          </p>
        </div>

        {/* Featured Tip */}
        <HealthCard status="safe" glowing className="mb-8">
          <div className="text-center py-6">
            <GraduationCap className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4 text-foreground">
              Health Tip of the Day
            </h2>
            <p className="text-lg text-muted-foreground mb-4">
              "Washing hands with soap for 20 seconds can prevent up to 50% of diarrheal diseases"
            </p>
            <div className="text-sm text-success font-medium">
              Simple actions save lives! 🌟
            </div>
          </div>
        </HealthCard>

        {/* Education Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {educationCards.map((card, index) => (
            <HealthCard key={index} className="hover:scale-105 transition-transform">
              <div className="text-center">
                <div className="p-4 bg-primary/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <card.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-3 text-foreground">
                  {card.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-4">
                  {card.content}
                </p>
                <div className="space-y-2">
                  {card.tips.map((tip, tipIndex) => (
                    <div key={tipIndex} className="text-xs bg-background/50 p-2 rounded border border-border/30">
                      ✓ {tip}
                    </div>
                  ))}
                </div>
              </div>
            </HealthCard>
          ))}
        </div>

        {/* Emergency Information */}
        <HealthCard status="unsafe" className="mb-8">
          <div className="text-center py-6">
            <Shield className="h-10 w-10 text-destructive mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-4 text-destructive">
              Emergency Symptoms - Seek Help Immediately
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="font-medium">Severe Dehydration Signs:</div>
                <ul className="text-left space-y-1 text-muted-foreground">
                  <li>• Extreme thirst</li>
                  <li>• Dry mouth and skin</li>
                  <li>• Little or no urination</li>
                  <li>• Dizziness or weakness</li>
                </ul>
              </div>
              <div className="space-y-2">
                <div className="font-medium">Danger Signs:</div>
                <ul className="text-left space-y-1 text-muted-foreground">
                  <li>• Blood in stool or vomit</li>
                  <li>• High fever (&gt;39°C)</li>
                  <li>• Severe abdominal pain</li>
                  <li>• Signs of shock</li>
                </ul>
              </div>
            </div>
          </div>
        </HealthCard>

        {/* Multi-language Notice */}
        <HealthCard>
          <div className="text-center py-4">
            <h4 className="font-semibold mb-2">Available in Multiple Languages</h4>
            <p className="text-sm text-muted-foreground">
              This health information is available in English, Hindi (हिंदी), Bengali (বাংলা), and Assamese (অসমীয়া).
              Use the language selector in the navigation to switch languages.
            </p>
          </div>
        </HealthCard>
      </div>
    </div>
  );
}