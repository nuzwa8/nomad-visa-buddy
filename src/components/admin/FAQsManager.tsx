import { useState, useEffect } from "react";
import { faqFormSchema, validateForm } from "@/lib/admin-validation";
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

interface FAQ {
  id: string;
  program_id: string;
  question: string;
  answer: string;
  display_order: number | null;
  program_name?: string;
  country_name?: string;
}

interface VisaProgram {
  id: string;
  visa_name: string;
  country_name: string;
}

const FAQsManager = () => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [programs, setPrograms] = useState<VisaProgram[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
  const [formData, setFormData] = useState({
    program_id: "",
    question: "",
    answer: "",
    display_order: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchFaqs();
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

  const fetchFaqs = async () => {
    const { data, error } = await supabase
      .from("faqs")
      .select(`
        *,
        visa_programs (
          visa_name,
          countries (name)
        )
      `)
      .order("display_order", { ascending: true });

    if (error) {
      toast({ title: "Error fetching FAQs", variant: "destructive" });
      return;
    }

    setFaqs(
      data?.map((f: any) => ({
        ...f,
        program_name: f.visa_programs?.visa_name,
        country_name: f.visa_programs?.countries?.name,
      })) || []
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm(faqFormSchema, formData);
    if (validationError) {
      toast({ title: "Validation Error", description: validationError, variant: "destructive" });
      return;
    }

    const payload = {
      program_id: formData.program_id,
      question: formData.question,
      answer: formData.answer,
      display_order: formData.display_order ? parseInt(formData.display_order) : null,
    };

    if (editingFaq) {
      const { error } = await supabase
        .from("faqs")
        .update(payload)
        .eq("id", editingFaq.id);

      if (error) {
        toast({ title: "Error updating FAQ", variant: "destructive" });
        return;
      }
      toast({ title: "FAQ updated successfully" });
    } else {
      const { error } = await supabase.from("faqs").insert(payload);

      if (error) {
        toast({ title: "Error creating FAQ", variant: "destructive" });
        return;
      }
      toast({ title: "FAQ created successfully" });
    }

    setIsOpen(false);
    resetForm();
    fetchFaqs();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this FAQ?")) return;

    const { error } = await supabase.from("faqs").delete().eq("id", id);

    if (error) {
      toast({ title: "Error deleting FAQ", variant: "destructive" });
      return;
    }

    toast({ title: "FAQ deleted successfully" });
    fetchFaqs();
  };

  const resetForm = () => {
    setFormData({
      program_id: "",
      question: "",
      answer: "",
      display_order: "",
    });
    setEditingFaq(null);
  };

  const openEditDialog = (faq: FAQ) => {
    setEditingFaq(faq);
    setFormData({
      program_id: faq.program_id,
      question: faq.question,
      answer: faq.answer,
      display_order: faq.display_order?.toString() || "",
    });
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">FAQs Manager</h2>
        <Dialog open={isOpen} onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add FAQ
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingFaq ? "Edit FAQ" : "Add FAQ"}</DialogTitle>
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
                <Label htmlFor="question">Question</Label>
                <Input
                  id="question"
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="answer">Answer</Label>
                <Textarea
                  id="answer"
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  required
                  rows={5}
                />
              </div>
              <div>
                <Label htmlFor="display_order">Display Order</Label>
                <Input
                  id="display_order"
                  type="number"
                  value={formData.display_order}
                  onChange={(e) => setFormData({ ...formData, display_order: e.target.value })}
                />
              </div>
              <Button type="submit" className="w-full">
                {editingFaq ? "Update FAQ" : "Create FAQ"}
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
            <TableHead>Question</TableHead>
            <TableHead>Order</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {faqs.map((faq) => (
            <TableRow key={faq.id}>
              <TableCell>{faq.country_name}</TableCell>
              <TableCell>{faq.program_name}</TableCell>
              <TableCell className="max-w-md truncate">{faq.question}</TableCell>
              <TableCell>{faq.display_order}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(faq)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(faq.id)}>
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

export default FAQsManager;
