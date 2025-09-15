import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LanguageSelector } from '@/components/LanguageSelector';
import { 
  Home, 
  Activity, 
  Droplets, 
  AlertTriangle, 
  BarChart3, 
  GraduationCap, 
  Users,
  MessageSquare,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function Navigation() {
  const { t } = useTranslation();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { to: '/', icon: Home, label: t('home') },
    { to: '/symptoms', icon: Activity, label: t('symptoms') },
    { to: '/water-quality', icon: Droplets, label: t('waterQuality') },
    { to: '/alerts', icon: AlertTriangle, label: t('alerts') },
    { to: '/sms-alerts', icon: MessageSquare, label: 'SMS Alerts' },
    { to: '/dashboard', icon: BarChart3, label: t('dashboard') },
    { to: '/education', icon: GraduationCap, label: t('education') },
    { to: '/community', icon: Users, label: t('community') },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-primary rounded-full flex items-center justify-center">
              <Activity className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              HealthMonitor
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Button
                key={item.to}
                asChild
                variant={isActive(item.to) ? "default" : "ghost"}
                size="sm"
                className="gap-2"
              >
                <Link to={item.to}>
                  <item.icon className="h-4 w-4" />
                  <span className="hidden lg:inline">{item.label}</span>
                </Link>
              </Button>
            ))}
          </div>

          {/* Language Selector & Mobile Menu */}
          <div className="flex items-center space-x-2">
            <LanguageSelector />
            
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-border/50">
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <Button
                  key={item.to}
                  asChild
                  variant={isActive(item.to) ? "default" : "ghost"}
                  size="sm"
                  className="justify-start gap-3"
                  onClick={() => setIsOpen(false)}
                >
                  <Link to={item.to}>
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}