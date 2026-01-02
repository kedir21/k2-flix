import { User, Settings, Heart, Clock, Star, LogIn, ChevronRight } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";

const menuItems = [
  { icon: Heart, label: "My Favorites", count: 0 },
  { icon: Clock, label: "Watch History", count: 0 },
  { icon: Star, label: "My Ratings", count: 0 },
  { icon: Settings, label: "Settings" },
];

const Profile = () => {
  return (
    <MainLayout>
      <div className="min-h-screen pt-8 pb-8 px-4">
        {/* Profile Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4 shadow-glow">
            <User className="w-12 h-12 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Guest User</h1>
          <p className="text-muted-foreground text-sm mb-4">
            Sign in to sync your watchlist and preferences
          </p>
          <Button variant="hero" size="lg">
            <LogIn className="w-5 h-5" />
            Sign In
          </Button>
        </div>

        {/* Menu Items */}
        <div className="space-y-2 max-w-md mx-auto">
          {menuItems.map(({ icon: Icon, label, count }) => (
            <button
              key={label}
              className="w-full flex items-center gap-4 p-4 rounded-xl bg-card hover:bg-secondary transition-colors group"
            >
              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 text-left">
                <span className="font-medium">{label}</span>
              </div>
              {typeof count === "number" && (
                <span className="text-muted-foreground text-sm">{count}</span>
              )}
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
          ))}
        </div>

        {/* App Info */}
        <div className="mt-12 text-center">
          <p className="text-muted-foreground text-sm">
            CineStream v1.0.0
          </p>
          <p className="text-muted-foreground/50 text-xs mt-1">
            Powered by TMDB & PrimeSrc
          </p>
        </div>
      </div>
    </MainLayout>
  );
};

export default Profile;
