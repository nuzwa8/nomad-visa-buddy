import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import CountriesManager from "@/components/admin/CountriesManager";
import VisaProgramsManager from "@/components/admin/VisaProgramsManager";
import DocumentsManager from "@/components/admin/DocumentsManager";
import ApplicationStepsManager from "@/components/admin/ApplicationStepsManager";
import EligibilityManager from "@/components/admin/EligibilityManager";
import FAQsManager from "@/components/admin/FAQsManager";
import CostOfLivingManager from "@/components/admin/CostOfLivingManager";
import TaxRulesManager from "@/components/admin/TaxRulesManager";
import BulkImportManager from "@/components/admin/BulkImportManager";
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
                <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-9 h-auto gap-1">
                  <TabsTrigger value="countries">Countries</TabsTrigger>
                  <TabsTrigger value="programs">Programs</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                  <TabsTrigger value="steps">Steps</TabsTrigger>
                  <TabsTrigger value="eligibility">Eligibility</TabsTrigger>
                  <TabsTrigger value="faqs">FAQs</TabsTrigger>
                  <TabsTrigger value="cost">Cost of Living</TabsTrigger>
                  <TabsTrigger value="tax">Tax Rules</TabsTrigger>
                  <TabsTrigger value="bulk">Bulk Import</TabsTrigger>
                </TabsList>
                <TabsContent value="countries">
                  <CountriesManager />
                </TabsContent>
                <TabsContent value="programs">
                  <VisaProgramsManager />
                </TabsContent>
                <TabsContent value="documents">
                  <DocumentsManager />
                </TabsContent>
                <TabsContent value="steps">
                  <ApplicationStepsManager />
                </TabsContent>
                <TabsContent value="eligibility">
                  <EligibilityManager />
                </TabsContent>
                <TabsContent value="faqs">
                  <FAQsManager />
                </TabsContent>
                <TabsContent value="cost">
                  <CostOfLivingManager />
                </TabsContent>
                <TabsContent value="tax">
                  <TaxRulesManager />
                </TabsContent>
                <TabsContent value="bulk">
                  <BulkImportManager />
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
