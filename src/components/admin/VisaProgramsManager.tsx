import { useState, useEffect } from "react";
import { sanitizeError } from "@/lib/sanitize-error";
import { visaProgramFormSchema, validateForm } from "@/lib/admin-validation";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";

interface Country {
  id: string;
  name: string;
  flag: string;
}

interface VisaProgram {
  id: string;
  country_id: string;
  visa_name: string;
  visa_type: string;
  duration: string;
  renewal: boolean;
  family_allowed: boolean;
  processing_time: string;
  application_fee: string;
  overview: string;
  countries: { name: string; flag: string };
}

const VisaProgramsManager = () => {
  const [programs, setPrograms] = useState<VisaProgram[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<VisaProgram | null>(null);
  const [formData, setFormData] = useState({
    country_id: "",
    visa_name: "",
    visa_type: "",
    duration: "",
    renewal: false,
    family_allowed: false,
    processing_time: "",
    application_fee: "",
    overview: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchPrograms();
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    const { data } = await supabase.from("countries").select("id, name, flag").order("name");
    if (data) setCountries(data);
  };

  const fetchPrograms = async () => {
    const { data, error } = await supabase
      .from("visa_programs")
      .select("*, countries(name, flag)")
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        title: "Error fetching programs",
        description: sanitizeError(error),
        variant: "destructive",
      });
    } else {
      setPrograms(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm(visaProgramFormSchema, formData);
    if (validationError) {
      toast({ title: "Validation Error", description: validationError, variant: "destructive" });
      return;
    }

    if (editingProgram) {
      const { error } = await supabase
        .from("visa_programs")
        .update(formData)
        .eq("id", editingProgram.id);

      if (error) {
        toast({
          title: "Error updating program",
          description: sanitizeError(error),
          variant: "destructive",
        });
      } else {
        toast({ title: "Visa program updated successfully" });
        setIsOpen(false);
        fetchPrograms();
        resetForm();
      }
    } else {
      const { error } = await supabase.from("visa_programs").insert([formData]);

      if (error) {
        toast({
          title: "Error adding program",
          description: sanitizeError(error),
          variant: "destructive",
        });
      } else {
        toast({ title: "Visa program added successfully" });
        setIsOpen(false);
        fetchPrograms();
        resetForm();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this visa program?")) return;

    const { error } = await supabase.from("visa_programs").delete().eq("id", id);

    if (error) {
      toast({
        title: "Error deleting program",
        description: sanitizeError(error),
        variant: "destructive",
      });
    } else {
      toast({ title: "Visa program deleted successfully" });
      fetchPrograms();
    }
  };

  const resetForm = () => {
    setFormData({
      country_id: "",
      visa_name: "",
      visa_type: "",
      duration: "",
      renewal: false,
      family_allowed: false,
      processing_time: "",
      application_fee: "",
      overview: "",
    });
    setEditingProgram(null);
  };

  const openEditDialog = (program: VisaProgram) => {
    setEditingProgram(program);
    setFormData({
      country_id: program.country_id,
      visa_name: program.visa_name,
      visa_type: program.visa_type,
      duration: program.duration,
      renewal: program.renewal,
      family_allowed: program.family_allowed,
      processing_time: program.processing_time || "",
      application_fee: program.application_fee || "",
      overview: program.overview || "",
    });
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Manage Visa Programs</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Program
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProgram ? "Edit Visa Program" : "Add New Visa Program"}
              </DialogTitle>
              <DialogDescription>
                Fill in the visa program information below
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="country">Country</Label>
                <Select
                  value={formData.country_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, country_id: value })
                  }
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country.id} value={country.id}>
                        {country.flag} {country.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="visa_name">Visa Name</Label>
                <Input
                  id="visa_name"
                  value={formData.visa_name}
                  onChange={(e) =>
                    setFormData({ ...formData, visa_name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="visa_type">Visa Type</Label>
                <Input
                  id="visa_type"
                  value={formData.visa_type}
                  onChange={(e) =>
                    setFormData({ ...formData, visa_type: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="duration">Duration</Label>
                <Input
                  id="duration"
                  value={formData.duration}
                  onChange={(e) =>
                    setFormData({ ...formData, duration: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="processing_time">Processing Time</Label>
                <Input
                  id="processing_time"
                  value={formData.processing_time}
                  onChange={(e) =>
                    setFormData({ ...formData, processing_time: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="application_fee">Application Fee</Label>
                <Input
                  id="application_fee"
                  value={formData.application_fee}
                  onChange={(e) =>
                    setFormData({ ...formData, application_fee: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="overview">Overview</Label>
                <Textarea
                  id="overview"
                  value={formData.overview}
                  onChange={(e) =>
                    setFormData({ ...formData, overview: e.target.value })
                  }
                  rows={3}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="renewal"
                  checked={formData.renewal}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, renewal: checked as boolean })
                  }
                />
                <Label htmlFor="renewal" className="cursor-pointer">
                  Renewable
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="family_allowed"
                  checked={formData.family_allowed}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, family_allowed: checked as boolean })
                  }
                />
                <Label htmlFor="family_allowed" className="cursor-pointer">
                  Family Allowed
                </Label>
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  {editingProgram ? "Update" : "Add"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsOpen(false);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Country</TableHead>
            <TableHead>Visa Name</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Processing Time</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {programs.map((program) => (
            <TableRow key={program.id}>
              <TableCell>
                {program.countries.flag} {program.countries.name}
              </TableCell>
              <TableCell>{program.visa_name}</TableCell>
              <TableCell>{program.duration}</TableCell>
              <TableCell>{program.processing_time}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEditDialog(program)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(program.id)}
                  >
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

export default VisaProgramsManager;
