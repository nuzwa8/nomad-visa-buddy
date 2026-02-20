import { useState, useEffect } from "react";
import { costOfLivingFormSchema, validateForm } from "@/lib/admin-validation";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CostOfLiving {
  id: string;
  country_id: string;
  city: string;
  rent_1br: number | null;
  groceries: number | null;
  internet: number | null;
  transport: number | null;
  lifestyle_score: number | null;
  weather_score: number | null;
  safety_score: number | null;
  country_name?: string;
}

interface Country {
  id: string;
  name: string;
}

const CostOfLivingManager = () => {
  const [costData, setCostData] = useState<CostOfLiving[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingCost, setEditingCost] = useState<CostOfLiving | null>(null);
  const [formData, setFormData] = useState({
    country_id: "",
    city: "",
    rent_1br: "",
    groceries: "",
    internet: "",
    transport: "",
    lifestyle_score: "",
    weather_score: "",
    safety_score: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchCostData();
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

  const fetchCostData = async () => {
    const { data, error } = await supabase
      .from("cost_of_living")
      .select(`
        *,
        countries (name)
      `)
      .order("city");

    if (error) {
      toast({ title: "Error fetching cost data", variant: "destructive" });
      return;
    }

    setCostData(
      data?.map((c: any) => ({
        ...c,
        country_name: c.countries?.name,
      })) || []
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm(costOfLivingFormSchema, formData);
    if (validationError) {
      toast({ title: "Validation Error", description: validationError, variant: "destructive" });
      return;
    }

    const payload = {
      country_id: formData.country_id,
      city: formData.city,
      rent_1br: formData.rent_1br ? parseInt(formData.rent_1br) : null,
      groceries: formData.groceries ? parseInt(formData.groceries) : null,
      internet: formData.internet ? parseInt(formData.internet) : null,
      transport: formData.transport ? parseInt(formData.transport) : null,
      lifestyle_score: formData.lifestyle_score ? parseInt(formData.lifestyle_score) : null,
      weather_score: formData.weather_score ? parseInt(formData.weather_score) : null,
      safety_score: formData.safety_score ? parseInt(formData.safety_score) : null,
    };

    if (editingCost) {
      const { error } = await supabase
        .from("cost_of_living")
        .update(payload)
        .eq("id", editingCost.id);

      if (error) {
        toast({ title: "Error updating cost data", variant: "destructive" });
        return;
      }
      toast({ title: "Cost data updated successfully" });
    } else {
      const { error } = await supabase.from("cost_of_living").insert(payload);

      if (error) {
        toast({ title: "Error creating cost data", variant: "destructive" });
        return;
      }
      toast({ title: "Cost data created successfully" });
    }

    setIsOpen(false);
    resetForm();
    fetchCostData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this cost data?")) return;

    const { error } = await supabase.from("cost_of_living").delete().eq("id", id);

    if (error) {
      toast({ title: "Error deleting cost data", variant: "destructive" });
      return;
    }

    toast({ title: "Cost data deleted successfully" });
    fetchCostData();
  };

  const resetForm = () => {
    setFormData({
      country_id: "",
      city: "",
      rent_1br: "",
      groceries: "",
      internet: "",
      transport: "",
      lifestyle_score: "",
      weather_score: "",
      safety_score: "",
    });
    setEditingCost(null);
  };

  const openEditDialog = (cost: CostOfLiving) => {
    setEditingCost(cost);
    setFormData({
      country_id: cost.country_id,
      city: cost.city,
      rent_1br: cost.rent_1br?.toString() || "",
      groceries: cost.groceries?.toString() || "",
      internet: cost.internet?.toString() || "",
      transport: cost.transport?.toString() || "",
      lifestyle_score: cost.lifestyle_score?.toString() || "",
      weather_score: cost.weather_score?.toString() || "",
      safety_score: cost.safety_score?.toString() || "",
    });
    setIsOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Cost of Living Manager</h2>
        <Dialog open={isOpen} onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Cost Data
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCost ? "Edit Cost Data" : "Add Cost Data"}</DialogTitle>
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
              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="rent_1br">Rent (1BR) - USD</Label>
                  <Input
                    id="rent_1br"
                    type="number"
                    value={formData.rent_1br}
                    onChange={(e) => setFormData({ ...formData, rent_1br: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="groceries">Groceries - USD</Label>
                  <Input
                    id="groceries"
                    type="number"
                    value={formData.groceries}
                    onChange={(e) => setFormData({ ...formData, groceries: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="internet">Internet - USD</Label>
                  <Input
                    id="internet"
                    type="number"
                    value={formData.internet}
                    onChange={(e) => setFormData({ ...formData, internet: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="transport">Transport - USD</Label>
                  <Input
                    id="transport"
                    type="number"
                    value={formData.transport}
                    onChange={(e) => setFormData({ ...formData, transport: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="lifestyle_score">Lifestyle Score (1-10)</Label>
                  <Input
                    id="lifestyle_score"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.lifestyle_score}
                    onChange={(e) => setFormData({ ...formData, lifestyle_score: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="weather_score">Weather Score (1-10)</Label>
                  <Input
                    id="weather_score"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.weather_score}
                    onChange={(e) => setFormData({ ...formData, weather_score: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="safety_score">Safety Score (1-10)</Label>
                  <Input
                    id="safety_score"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.safety_score}
                    onChange={(e) => setFormData({ ...formData, safety_score: e.target.value })}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                {editingCost ? "Update Cost Data" : "Create Cost Data"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Country</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Rent (1BR)</TableHead>
            <TableHead>Groceries</TableHead>
            <TableHead>Lifestyle</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {costData.map((cost) => (
            <TableRow key={cost.id}>
              <TableCell>{cost.country_name}</TableCell>
              <TableCell>{cost.city}</TableCell>
              <TableCell>${cost.rent_1br || "N/A"}</TableCell>
              <TableCell>${cost.groceries || "N/A"}</TableCell>
              <TableCell>{cost.lifestyle_score ? `${cost.lifestyle_score}/10` : "N/A"}</TableCell>
              <TableCell>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(cost)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(cost.id)}>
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

export default CostOfLivingManager;
