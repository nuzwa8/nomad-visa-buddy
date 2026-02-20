import { useState, useEffect } from "react";
import { eligibilityFormSchema, validateForm } from "@/lib/admin-validation";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Eligibility {
  id: string;
  program_id: string;
  income_amount: string;
  income_currency: string;
  remote_work_proof: boolean;
  insurance: boolean;
  police_clearance: boolean;
  additional_requirements: string | null;
  program_name?: string;
  country_name?: string;
}

interface VisaProgram {
  id: string;
  visa_name: string;
  country_name: string;
}

const EligibilityManager = () => {
  const [eligibilities, setEligibilities] = useState<Eligibility[]>([]);
  const [programs, setPrograms] = useState<VisaProgram[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingElig, setEditingElig] = useState<Eligibility | null>(null);
  const [formData, setFormData] = useState({
    program_id: "",
    income_amount: "",
    income_currency: "USD",
    remote_work_proof: true,
    insurance: true,
    police_clearance: false,
    additional_requirements: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchEligibilities();
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    const { data, error } = await supabase
      .from("visa_programs")
      .select(`
        id,
        visa_name,
        countries (name)
      `)
      .order("visa_name");

    if (error) {
      toast({ title: "Error fetching programs", variant: "destructive" });
      return;
    }

    setPrograms(
      data?.map((p: any) => ({
        id: p.id,
        visa_name: p.visa_name,
        country_name: p.countries?.name || "Unknown",
      })) || []
    );
  };

  const fetchEligibilities = async () => {
    const { data, error } = await supabase
      .from("eligibility")
      .select(`
        *,
        visa_programs (
          visa_name,
          countries (name)
        )
      `);

    if (error) {
      toast({ title: "Error fetching eligibility", variant: "destructive" });
      return;
    }

    setEligibilities(
      data?.map((e: any) => ({
        ...e,
        program_name: e.visa_programs?.visa_name,
        country_name: e.visa_programs?.countries?.name,
      })) || []
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm(eligibilityFormSchema, formData);
    if (validationError) {
      toast({ title: "Validation Error", description: validationError, variant: "destructive" });
      return;
    }

    const payload = {
      program_id: formData.program_id,
      income_min_amount: formData.income_amount,
      income_min_currency: formData.income_currency,
      remote_work_proof: formData.remote_work_proof,
      insurance: formData.insurance,
      police_clearance: formData.police_clearance,
      additional_requirements: formData.additional_requirements || null,
    };

    if (editingElig) {
      const { error } = await supabase
        .from("eligibility")
        .update(payload)
        .eq("id", editingElig.id);

      if (error) {
        toast({ title: "Error updating eligibility", variant: "destructive" });
        return;
      }
      toast({ title: "Eligibility updated successfully" });
    } else {
      const { error } = await supabase.from("eligibility").insert(payload);

      if (error) {
        toast({ title: "Error creating eligibility", variant: "destructive" });
        return;
      }
      toast({ title: "Eligibility created successfully" });
    }

    setIsOpen(false);
    resetForm();
    fetchEligibilities();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this eligibility?")) return;

    const { error } = await supabase.from("eligibility").delete().eq("id", id);

    if (error) {
      toast({ title: "Error deleting eligibility", variant: "destructive" });
      return;
    }

    toast({ title: "Eligibility deleted successfully" });
    fetchEligibilities();
  };

  const resetForm = () => {
    setFormData({
      program_id: "",
      income_amount: "",
      income_currency: "USD",
      remote_work_proof: true,
      insurance: true,
      police_clearance: false,
      additional_requirements: "",
    });
    setEditingElig(null);
  };

  const openEditDialog = (elig: Eligibility) => {
    setEditingElig(elig);
    setFormData({
      program_id: elig.program_id,
      income_amount: elig.income_amount,
      income_currency: elig.income_currency,
      remote_work_proof: elig.remote_work_proof,
      insurance: elig.insurance,
      police_clearance: elig.police_clearance,
      additional_requirements: elig.additional_requirements || "",
    });
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Eligibility Manager</h2>
        <Dialog open={isOpen} onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Eligibility
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingElig ? "Edit Eligibility" : "Add Eligibility"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="program_id">Visa Program</Label>
                <Select value={formData.program_id} onValueChange={(value) => setFormData({ ...formData, program_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select program" />
                  </SelectTrigger>
                  <SelectContent>
                    {programs.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.country_name} - {p.visa_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="income_amount">Income Amount</Label>
                  <Input
                    id="income_amount"
                    value={formData.income_amount}
                    onChange={(e) => setFormData({ ...formData, income_amount: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="income_currency">Currency</Label>
                  <Input
                    id="income_currency"
                    value={formData.income_currency}
                    onChange={(e) => setFormData({ ...formData, income_currency: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="remote_work_proof"
                    checked={formData.remote_work_proof}
                    onCheckedChange={(checked) => setFormData({ ...formData, remote_work_proof: checked })}
                  />
                  <Label htmlFor="remote_work_proof">Remote Work Proof Required</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="insurance"
                    checked={formData.insurance}
                    onCheckedChange={(checked) => setFormData({ ...formData, insurance: checked })}
                  />
                  <Label htmlFor="insurance">Insurance Required</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="police_clearance"
                    checked={formData.police_clearance}
                    onCheckedChange={(checked) => setFormData({ ...formData, police_clearance: checked })}
                  />
                  <Label htmlFor="police_clearance">Police Clearance Required</Label>
                </div>
              </div>
              <div>
                <Label htmlFor="additional_requirements">Additional Requirements</Label>
                <Textarea
                  id="additional_requirements"
                  value={formData.additional_requirements}
                  onChange={(e) => setFormData({ ...formData, additional_requirements: e.target.value })}
                />
              </div>
              <Button type="submit" className="w-full">
                {editingElig ? "Update Eligibility" : "Create Eligibility"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Country</TableHead>
            <TableHead>Program</TableHead>
            <TableHead>Income</TableHead>
            <TableHead>Requirements</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {eligibilities.map((elig) => (
            <TableRow key={elig.id}>
              <TableCell>{elig.country_name}</TableCell>
              <TableCell>{elig.program_name}</TableCell>
              <TableCell>{elig.income_amount} {elig.income_currency}</TableCell>
              <TableCell>
                {[
                  elig.remote_work_proof && "Work Proof",
                  elig.insurance && "Insurance",
                  elig.police_clearance && "Police Clearance",
                ].filter(Boolean).join(", ")}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(elig)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(elig.id)}>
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

export default EligibilityManager;
