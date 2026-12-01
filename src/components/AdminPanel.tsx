import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Settings } from "lucide-react";
import { adminLogin, adminLogout } from "@/lib/adminApi";
import { navigate } from "@/lib/router";
import { useToast } from "@/hooks/use-toast";

interface AdminPanelProps {
  isAdmin: boolean;
  onToggleAdmin: () => void;
}

const AdminPanel = ({ isAdmin, onToggleAdmin }: AdminPanelProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const handleScroll = () => {
      const contactSection = document.getElementById("contact");
      if (contactSection) {
        const rect = contactSection.getBoundingClientRect();
        const windowHeight = window.innerHeight;

        // Show button when contact section is visible in viewport
        setIsVisible(rect.top < windowHeight && rect.bottom > 0);
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Check initial position

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      const admin = await adminLogin(email, password);
      if (admin.passwordChangeRequired) {
        navigate("/login?change=required", { replace: true });
        return;
      }
      onToggleAdmin();
      setShowPasswordDialog(false);
      setEmail("");
      setPassword("");
      toast({ title: "Success", description: "Logged in successfully" });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await adminLogout();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Could not log out",
        variant: "destructive",
      });
      return;
    }
    onToggleAdmin();
    toast({
      title: "Logged out",
      description: "You have been logged out successfully",
    });
  };

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 transition-opacity duration-300 ${
        !isAdmin && isVisible
          ? "opacity-100"
          : isAdmin
          ? "opacity-100"
          : "opacity-0 pointer-events-none"
      }`}
    >
      {!isAdmin ? (
        <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
          <DialogTrigger asChild>
            <Button size="icon" className="rounded-full w-14 h-14 shadow-lg">
              <Settings className="h-6 w-6" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Admin Login</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@natyakshetra.com"
                />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  placeholder="Enter admin password"
                />
              </div>
              <Button
                onClick={handleLogin}
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? "Logging in..." : "Login"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      ) : (
        <Button
          onClick={handleLogout}
          variant="destructive"
          className="rounded-full"
        >
          Exit Admin Mode
        </Button>
      )}
    </div>
  );
};

export default AdminPanel;
