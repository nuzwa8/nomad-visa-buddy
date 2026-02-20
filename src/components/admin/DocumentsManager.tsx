import { useState, useEffect } from "react";
import { documentFormSchema, validateForm } from "@/lib/admin-validation";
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

interface Document {
  id: string;
  program_id: string;
  document_name: string;
  description: string | null;
  is_required: boolean;
  sample_file_link: string | null;
  display_order: number | null;
  program_name?: string;
  country_name?: string;
}

interface VisaProgram {
  id: string;
  visa_name: string;
  country_name: string;
}

const DocumentsManager = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [programs, setPrograms] = useState<VisaProgram[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Document | null>(null);
  const [formData, setFormData] = useState({
    program_id: "",
    document_name: "",
    description: "",
    is_required: true,
    sample_file_link: "",
    display_order: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchDocuments();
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

  const fetchDocuments = async () => {
    const { data, error } = await supabase
      .from("documents")
      .select(`
        *,
        visa_programs (
          visa_name,
          countries (name)
        )
      `)
      .order("display_order", { ascending: true });

    if (error) {
      toast({ title: "Error fetching documents", variant: "destructive" });
      return;
    }

    setDocuments(
      data?.map((d: any) => ({
        ...d,
        program_name: d.visa_programs?.visa_name,
        country_name: d.visa_programs?.countries?.name,
      })) || []
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm(documentFormSchema, formData);
    if (validationError) {
      toast({ title: "Validation Error", description: validationError, variant: "destructive" });
      return;
    }

    const payload = {
      program_id: formData.program_id,
      document_name: formData.document_name,
      description: formData.description || null,
      is_required: formData.is_required,
      sample_file_link: formData.sample_file_link || null,
      display_order: formData.display_order ? parseInt(formData.display_order) : null,
    };

    if (editingDoc) {
      const { error } = await supabase
        .from("documents")
        .update(payload)
        .eq("id", editingDoc.id);

      if (error) {
        toast({ title: "Error updating document", variant: "destructive" });
        return;
      }
      toast({ title: "Document updated successfully" });
    } else {
      const { error } = await supabase.from("documents").insert(payload);

      if (error) {
        toast({ title: "Error creating document", variant: "destructive" });
        return;
      }
      toast({ title: "Document created successfully" });
    }

    setIsOpen(false);
    resetForm();
    fetchDocuments();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document?")) return;

    const { error } = await supabase.from("documents").delete().eq("id", id);

    if (error) {
      toast({ title: "Error deleting document", variant: "destructive" });
      return;
    }

    toast({ title: "Document deleted successfully" });
    fetchDocuments();
  };

  const resetForm = () => {
    setFormData({
      program_id: "",
      document_name: "",
      description: "",
      is_required: true,
      sample_file_link: "",
      display_order: "",
    });
    setEditingDoc(null);
  };

  const openEditDialog = (doc: Document) => {
    setEditingDoc(doc);
    setFormData({
      program_id: doc.program_id,
      document_name: doc.document_name,
      description: doc.description || "",
      is_required: doc.is_required,
      sample_file_link: doc.sample_file_link || "",
      display_order: doc.display_order?.toString() || "",
    });
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Documents Manager</h2>
        <Dialog open={isOpen} onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Document
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingDoc ? "Edit Document" : "Add Document"}</DialogTitle>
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
                <Label htmlFor="document_name">Document Name</Label>
                <Input
                  id="document_name"
                  value={formData.document_name}
                  onChange={(e) => setFormData({ ...formData, document_name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="is_required"
                  checked={formData.is_required}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_required: checked })}
                />
                <Label htmlFor="is_required">Required Document</Label>
              </div>
              <div>
                <Label htmlFor="sample_file_link">Sample File Link</Label>
                <Input
                  id="sample_file_link"
                  type="url"
                  value={formData.sample_file_link}
                  onChange={(e) => setFormData({ ...formData, sample_file_link: e.target.value })}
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
                {editingDoc ? "Update Document" : "Create Document"}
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
            <TableHead>Document</TableHead>
            <TableHead>Required</TableHead>
            <TableHead>Order</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((doc) => (
            <TableRow key={doc.id}>
              <TableCell>{doc.country_name}</TableCell>
              <TableCell>{doc.program_name}</TableCell>
              <TableCell>{doc.document_name}</TableCell>
              <TableCell>{doc.is_required ? "Yes" : "No"}</TableCell>
              <TableCell>{doc.display_order}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(doc)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(doc.id)}>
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

export default DocumentsManager;
