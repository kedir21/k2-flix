import { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

interface MainLayoutProps {
  children: ReactNode;
  hideNav?: boolean;
}

export const MainLayout = ({ children, hideNav = false }: MainLayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
      <main className={!hideNav ? "pb-24" : ""}>{children}</main>
      {!hideNav && <BottomNav />}
    </div>
  );
};
