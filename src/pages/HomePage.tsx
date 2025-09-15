import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { HealthCard } from '@/components/ui/health-card';
import { Activity, Droplets, AlertTriangle, BarChart3, GraduationCap, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-primary opacity-10"></div>
        <div className="relative z-10 max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent animate-glow">
            {t('appName')}
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            {t('tagline')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild variant="hero" size="xl">
              <Link to="/symptoms">{t('reportNow')}</Link>
            </Button>
            <Button asChild variant="neon" size="xl">
              <Link to="/water-quality">{t('checkWater')}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-foreground">
            Quick Access
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <HealthCard className="hover:scale-105 transition-transform">
              <Link to="/symptoms" className="block">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-primary/20 rounded-full">
                    <Activity className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{t('symptoms')}</h3>
                    <p className="text-muted-foreground text-sm">Report health symptoms</p>
                  </div>
                </div>
              </Link>
            </HealthCard>

            <HealthCard className="hover:scale-105 transition-transform">
              <Link to="/water-quality" className="block">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-accent/20 rounded-full">
                    <Droplets className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{t('waterQuality')}</h3>
                    <p className="text-muted-foreground text-sm">Test water safety</p>
                  </div>
                </div>
              </Link>
            </HealthCard>

            <HealthCard className="hover:scale-105 transition-transform">
              <Link to="/alerts" className="block">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-destructive/20 rounded-full">
                    <AlertTriangle className="h-6 w-6 text-destructive" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{t('alerts')}</h3>
                    <p className="text-muted-foreground text-sm">View health alerts</p>
                  </div>
                </div>
              </Link>
            </HealthCard>

            <HealthCard className="hover:scale-105 transition-transform">
              <Link to="/dashboard" className="block">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-primary/20 rounded-full">
                    <BarChart3 className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{t('dashboard')}</h3>
                    <p className="text-muted-foreground text-sm">View analytics</p>
                  </div>
                </div>
              </Link>
            </HealthCard>

            <HealthCard className="hover:scale-105 transition-transform">
              <Link to="/education" className="block">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-success/20 rounded-full">
                    <GraduationCap className="h-6 w-6 text-success" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{t('education')}</h3>
                    <p className="text-muted-foreground text-sm">Health education</p>
                  </div>
                </div>
              </Link>
            </HealthCard>

            <HealthCard className="hover:scale-105 transition-transform">
              <Link to="/community" className="block">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-accent/20 rounded-full">
                    <Users className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{t('community')}</h3>
                    <p className="text-muted-foreground text-sm">Community updates</p>
                  </div>
                </div>
              </Link>
            </HealthCard>
          </div>
        </div>
      </section>

      {/* Status Overview */}
      <section className="py-16 px-6 bg-card/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-8 text-foreground">
            Community Health Status
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <HealthCard status="safe" glowing>
              <div className="text-center">
                <div className="text-3xl font-bold text-health-safe mb-2">95%</div>
                <div className="text-sm text-muted-foreground">Water Safety</div>
              </div>
            </HealthCard>
            <HealthCard status="risky">
              <div className="text-center">
                <div className="text-3xl font-bold text-health-risky mb-2">3</div>
                <div className="text-sm text-muted-foreground">Recent Cases</div>
              </div>
            </HealthCard>
            <HealthCard>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">24/7</div>
                <div className="text-sm text-muted-foreground">Monitoring</div>
              </div>
            </HealthCard>
          </div>
        </div>
      </section>
    </div>
  );
}