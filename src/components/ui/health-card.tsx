import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { ReactNode } from "react";

interface HealthCardProps {
  children: ReactNode;
  status?: "safe" | "risky" | "unsafe";
  className?: string;
  glowing?: boolean;
}

export function HealthCard({ children, status, className, glowing = false }: HealthCardProps) {
  const getStatusClasses = () => {
    switch (status) {
      case "safe":
        return "border-health-safe/30 bg-health-safe/5";
      case "risky":
        return "border-health-risky/30 bg-health-risky/5";
      case "unsafe":
        return "border-health-unsafe/30 bg-health-unsafe/5";
      default:
        return "";
    }
  };

  return (
    <Card 
      className={cn(
        "bg-gradient-card border transition-all duration-300 hover:shadow-lg hover:shadow-primary/10",
        status && getStatusClasses(),
        glowing && "animate-pulse-glow",
        className
      )}
    >
      <CardContent className="p-6">
        {children}
      </CardContent>
    </Card>
  );
}