import { useState, useEffect } from "react";
import { applicationStepFormSchema, validateForm } from "@/lib/admin-validation";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ApplicationStep {
  id: string;
  program_id: string;
  step_no: number;
  step_title: string;
  step_description: string | null;
  external_link: string | null;
  program_name?: string;
  country_name?: string;
}

interface VisaProgram {
  id: string;
  visa_name: string;
  country_name: string;
}

const ApplicationStepsManager = () => {
  const [steps, setSteps] = useState<ApplicationStep[]>([]);
  const [programs, setPrograms] = useState<VisaProgram[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingStep, setEditingStep] = useState<ApplicationStep | null>(null);
  const [formData, setFormData] = useState({
    program_id: "",
    step_no: "",
    step_title: "",
    step_description: "",
    external_link: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchSteps();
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

  const fetchSteps = async () => {
    const { data, error } = await supabase
      .from("application_steps")
      .select(`
        *,
        visa_programs (
          visa_name,
          countries (name)
        )
      `)
      .order("step_no", { ascending: true });

    if (error) {
      toast({ title: "Error fetching steps", variant: "destructive" });
      return;
    }

    setSteps(
      data?.map((s: any) => ({
        ...s,
        program_name: s.visa_programs?.visa_name,
        country_name: s.visa_programs?.countries?.name,
      })) || []
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm(applicationStepFormSchema, formData);
    if (validationError) {
      toast({ title: "Validation Error", description: validationError, variant: "destructive" });
      return;
    }

    const payload = {
      program_id: formData.program_id,
      step_no: parseInt(formData.step_no),
      step_title: formData.step_title,
      step_description: formData.step_description || null,
      external_link: formData.external_link || null,
    };

    if (editingStep) {
      const { error } = await supabase
        .from("application_steps")
        .update(payload)
        .eq("id", editingStep.id);

      if (error) {
        toast({ title: "Error updating step", variant: "destructive" });
        return;
      }
      toast({ title: "Step updated successfully" });
    } else {
      const { error } = await supabase.from("application_steps").insert(payload);

      if (error) {
        toast({ title: "Error creating step", variant: "destructive" });
        return;
      }
      toast({ title: "Step created successfully" });
    }

    setIsOpen(false);
    resetForm();
    fetchSteps();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this step?")) return;

    const { error } = await supabase.from("application_steps").delete().eq("id", id);

    if (error) {
      toast({ title: "Error deleting step", variant: "destructive" });
      return;
    }

    toast({ title: "Step deleted successfully" });
    fetchSteps();
  };

  const resetForm = () => {
    setFormData({
      program_id: "",
      step_no: "",
      step_title: "",
      step_description: "",
      external_link: "",
    });
    setEditingStep(null);
  };

  const openEditDialog = (step: ApplicationStep) => {
    setEditingStep(step);
    setFormData({
      program_id: step.program_id,
      step_no: step.step_no.toString(),
      step_title: step.step_title,
      step_description: step.step_description || "",
      external_link: step.external_link || "",
    });
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Application Steps Manager</h2>
        <Dialog open={isOpen} onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Step
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingStep ? "Edit Step" : "Add Step"}</DialogTitle>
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
              <div>
                <Label htmlFor="step_no">Step Number</Label>
                <Input
                  id="step_no"
                  type="number"
                  value={formData.step_no}
                  onChange={(e) => setFormData({ ...formData, step_no: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="step_title">Step Title</Label>
                <Input
                  id="step_title"
                  value={formData.step_title}
                  onChange={(e) => setFormData({ ...formData, step_title: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="step_description">Description</Label>
                <Textarea
                  id="step_description"
                  value={formData.step_description}
                  onChange={(e) => setFormData({ ...formData, step_description: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="external_link">External Link</Label>
                <Input
                  id="external_link"
                  type="url"
                  value={formData.external_link}
                  onChange={(e) => setFormData({ ...formData, external_link: e.target.value })}
                />
              </div>
              <Button type="submit" className="w-full">
                {editingStep ? "Update Step" : "Create Step"}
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
            <TableHead>Step</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {steps.map((step) => (
            <TableRow key={step.id}>
              <TableCell>{step.country_name}</TableCell>
              <TableCell>{step.program_name}</TableCell>
              <TableCell>{step.step_no}</TableCell>
              <TableCell>{step.step_title}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(step)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(step.id)}>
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

export default ApplicationStepsManager;
