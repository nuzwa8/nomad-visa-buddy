import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import CountriesManager from "@/components/admin/CountriesManager";
import VisaProgramsManager from "@/components/admin/VisaProgramsManager";
import { Loader2 } from "lucide-react";

const Admin = () => {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate("/auth");
    }
  }, [user, isAdmin, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12">
        <div className="container">
          <Card>
            <CardHeader>
              <CardTitle>Admin Dashboard</CardTitle>
              <CardDescription>
                Manage countries, visa programs, and related content
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="countries" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="countries">Countries</TabsTrigger>
                  <TabsTrigger value="programs">Visa Programs</TabsTrigger>
                </TabsList>
                <TabsContent value="countries">
                  <CountriesManager />
                </TabsContent>
                <TabsContent value="programs">
                  <VisaProgramsManager />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Admin;
