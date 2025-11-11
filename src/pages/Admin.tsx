import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardHeader>
              <CardTitle>Authentication Required</CardTitle>
              <CardDescription>
                You must be logged in to access the admin panel.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-3">
              <Button asChild className="flex-1">
                <Link to="/auth">Login</Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link to="/">Go Home</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardHeader>
              <CardTitle>Access Denied</CardTitle>
              <CardDescription>
                You do not have permission to access the admin panel. Only users with the admin role can access this area.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link to="/">Go Home</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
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
