import { useState, useEffect } from "react";
import { taxRuleFormSchema, validateForm } from "@/lib/admin-validation";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TaxRule {
  id: string;
  country_id: string;
  foreign_income_tax: boolean;
  tax_notes: string | null;
  residency_rules: string | null;
  country_name?: string;
}

interface Country {
  id: string;
  name: string;
}

const TaxRulesManager = () => {
  const [taxRules, setTaxRules] = useState<TaxRule[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<TaxRule | null>(null);
  const [formData, setFormData] = useState({
    country_id: "",
    foreign_income_tax: false,
    tax_notes: "",
    residency_rules: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchTaxRules();
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    const { data, error } = await supabase
      .from("countries")
      .select("id, name")
      .order("name");

    if (error) {
      toast({ title: "Error fetching countries", variant: "destructive" });
      return;
    }

    setCountries(data || []);
  };

  const fetchTaxRules = async () => {
    const { data, error } = await supabase
      .from("tax_rules")
      .select(`
        *,
        countries (name)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      toast({ title: "Error fetching tax rules", variant: "destructive" });
      return;
    }

    setTaxRules(
      data?.map((t: any) => ({
        ...t,
        country_name: t.countries?.name,
      })) || []
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm(taxRuleFormSchema, formData);
    if (validationError) {
      toast({ title: "Validation Error", description: validationError, variant: "destructive" });
      return;
    }

    const payload = {
      country_id: formData.country_id,
      foreign_income_tax: formData.foreign_income_tax,
      tax_notes: formData.tax_notes || null,
      residency_rules: formData.residency_rules || null,
    };

    if (editingRule) {
      const { error } = await supabase
        .from("tax_rules")
        .update(payload)
        .eq("id", editingRule.id);

      if (error) {
        toast({ title: "Error updating tax rule", variant: "destructive" });
        return;
      }
      toast({ title: "Tax rule updated successfully" });
    } else {
      const { error } = await supabase.from("tax_rules").insert(payload);

      if (error) {
        toast({ title: "Error creating tax rule", variant: "destructive" });
        return;
      }
      toast({ title: "Tax rule created successfully" });
    }

    setIsOpen(false);
    resetForm();
    fetchTaxRules();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this tax rule?")) return;

    const { error } = await supabase.from("tax_rules").delete().eq("id", id);

    if (error) {
      toast({ title: "Error deleting tax rule", variant: "destructive" });
      return;
    }

    toast({ title: "Tax rule deleted successfully" });
    fetchTaxRules();
  };

  const resetForm = () => {
    setFormData({
      country_id: "",
      foreign_income_tax: false,
      tax_notes: "",
      residency_rules: "",
    });
    setEditingRule(null);
  };

  const openEditDialog = (rule: TaxRule) => {
    setEditingRule(rule);
    setFormData({
      country_id: rule.country_id,
      foreign_income_tax: rule.foreign_income_tax,
      tax_notes: rule.tax_notes || "",
      residency_rules: rule.residency_rules || "",
    });
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Tax Rules Manager</h2>
        <Dialog open={isOpen} onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Tax Rule
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingRule ? "Edit Tax Rule" : "Add Tax Rule"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="country_id">Country</Label>
                <Select value={formData.country_id} onValueChange={(value) => setFormData({ ...formData, country_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="foreign_income_tax"
                  checked={formData.foreign_income_tax}
                  onCheckedChange={(checked) => setFormData({ ...formData, foreign_income_tax: checked })}
                />
                <Label htmlFor="foreign_income_tax">Foreign Income Tax Required</Label>
              </div>
              <div>
                <Label htmlFor="tax_notes">Tax Notes</Label>
                <Textarea
                  id="tax_notes"
                  value={formData.tax_notes}
                  onChange={(e) => setFormData({ ...formData, tax_notes: e.target.value })}
                  rows={4}
                  placeholder="Details about tax obligations..."
                />
              </div>
              <div>
                <Label htmlFor="residency_rules">Residency Rules</Label>
                <Textarea
                  id="residency_rules"
                  value={formData.residency_rules}
                  onChange={(e) => setFormData({ ...formData, residency_rules: e.target.value })}
                  rows={4}
                  placeholder="Details about tax residency requirements..."
                />
              </div>
              <Button type="submit" className="w-full">
                {editingRule ? "Update Tax Rule" : "Create Tax Rule"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Country</TableHead>
            <TableHead>Foreign Income Tax</TableHead>
            <TableHead>Tax Notes</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {taxRules.map((rule) => (
            <TableRow key={rule.id}>
              <TableCell>{rule.country_name}</TableCell>
              <TableCell>{rule.foreign_income_tax ? "Yes" : "No"}</TableCell>
              <TableCell className="max-w-md truncate">{rule.tax_notes || "N/A"}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(rule)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(rule.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default TaxRulesManager;
