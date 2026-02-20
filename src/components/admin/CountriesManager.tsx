import { useState, useEffect } from "react";
import { sanitizeError } from "@/lib/sanitize-error";
import { countryFormSchema, validateForm } from "@/lib/admin-validation";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Country {
  id: string;
  name: string;
  iso2: string;
  flag: string;
  region: string;
  slug: string;
}

const CountriesManager = () => {
  const [countries, setCountries] = useState<Country[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState<Country | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    iso2: "",
    flag: "",
    region: "",
    slug: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    const { data, error } = await supabase
      .from("countries")
      .select("*")
      .order("name");

    if (error) {
      toast({
        title: "Error fetching countries",
        description: sanitizeError(error),
        variant: "destructive",
      });
    } else {
      setCountries(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm(countryFormSchema, formData);
    if (validationError) {
      toast({ title: "Validation Error", description: validationError, variant: "destructive" });
      return;
    }

    if (editingCountry) {
      const { error } = await supabase
        .from("countries")
        .update(formData)
        .eq("id", editingCountry.id);

      if (error) {
        toast({
          title: "Error updating country",
          description: sanitizeError(error),
          variant: "destructive",
        });
      } else {
        toast({ title: "Country updated successfully" });
        setIsOpen(false);
        fetchCountries();
        resetForm();
      }
    } else {
      const { error } = await supabase.from("countries").insert([formData]);

      if (error) {
        toast({
          title: "Error adding country",
          description: sanitizeError(error),
          variant: "destructive",
        });
      } else {
        toast({ title: "Country added successfully" });
        setIsOpen(false);
        fetchCountries();
        resetForm();
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this country?")) return;

    const { error } = await supabase.from("countries").delete().eq("id", id);

    if (error) {
      toast({
        title: "Error deleting country",
        description: sanitizeError(error),
        variant: "destructive",
      });
    } else {
      toast({ title: "Country deleted successfully" });
      fetchCountries();
    }
  };

  const resetForm = () => {
    setFormData({ name: "", iso2: "", flag: "", region: "", slug: "" });
    setEditingCountry(null);
  };

  const openEditDialog = (country: Country) => {
    setEditingCountry(country);
    setFormData({
      name: country.name,
      iso2: country.iso2,
      flag: country.flag,
      region: country.region || "",
      slug: country.slug,
    });
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Manage Countries</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Country
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCountry ? "Edit Country" : "Add New Country"}
              </DialogTitle>
              <DialogDescription>
                Fill in the country information below
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Country Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="iso2">ISO2 Code</Label>
                <Input
                  id="iso2"
                  value={formData.iso2}
                  onChange={(e) =>
                    setFormData({ ...formData, iso2: e.target.value.toUpperCase() })
                  }
                  maxLength={2}
                  required
                />
              </div>
              <div>
                <Label htmlFor="flag">Flag Emoji</Label>
                <Input
                  id="flag"
                  value={formData.flag}
                  onChange={(e) =>
                    setFormData({ ...formData, flag: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="region">Region</Label>
                <Input
                  id="region"
                  value={formData.region}
                  onChange={(e) =>
                    setFormData({ ...formData, region: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value })
                  }
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  {editingCountry ? "Update" : "Add"}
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
            <TableHead>Flag</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>ISO2</TableHead>
            <TableHead>Region</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {countries.map((country) => (
            <TableRow key={country.id}>
              <TableCell className="text-2xl">{country.flag}</TableCell>
              <TableCell>{country.name}</TableCell>
              <TableCell>{country.iso2}</TableCell>
              <TableCell>{country.region}</TableCell>
              <TableCell>{country.slug}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEditDialog(country)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(country.id)}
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

export default CountriesManager;
