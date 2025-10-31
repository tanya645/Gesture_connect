import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Home, BookOpen, Settings, Users, History } from "lucide-react";
import { getAvatarGradient } from "@/lib/colors";
import type { Profile } from "@shared/schema";

interface HeaderProps {
  currentProfile?: Profile;
  onProfileClick?: () => void;
}

export function Header({ currentProfile, onProfileClick }: HeaderProps) {
  const [location] = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/profiles", icon: Users, label: "Profiles" },
    { path: "/logs", icon: History, label: "History" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 md:h-20 items-center justify-between px-4 md:px-6 gap-4">
        <Link href="/">
          <div className="flex items-center gap-3 cursor-pointer hover-elevate p-2 rounded-md" data-testid="link-home">
            <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              Gesture Connect
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          {navItems.map((item) => (
            <Link key={item.path} href={item.path}>
              <Button
                variant={location === item.path ? "default" : "ghost"}
                size="default"
                className="gap-2"
                data-testid={`button-nav-${item.label.toLowerCase()}`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Button>
            </Link>
          ))}
        </nav>

        {currentProfile && (
          <div
            className="flex items-center gap-3 cursor-pointer hover-elevate p-2 rounded-md"
            onClick={onProfileClick}
            data-testid="button-current-profile"
          >
            <Avatar className="w-12 h-12">
              <AvatarFallback className={`bg-gradient-to-br ${getAvatarGradient(currentProfile.avatarColor)} text-white font-bold`}>
                {currentProfile.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="hidden md:block font-semibold text-lg">{currentProfile.name}</span>
          </div>
        )}
      </div>

      {/* Mobile navigation */}
      <div className="md:hidden flex items-center justify-around border-t py-2 px-4">
        {navItems.map((item) => (
          <Link key={item.path} href={item.path}>
            <Button
              variant={location === item.path ? "default" : "ghost"}
              size="icon"
              data-testid={`button-nav-mobile-${item.label.toLowerCase()}`}
            >
              <item.icon className="w-5 h-5" />
            </Button>
          </Link>
        ))}
      </div>
    </header>
  );
}
