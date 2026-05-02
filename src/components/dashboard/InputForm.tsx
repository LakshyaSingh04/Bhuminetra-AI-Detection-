import React from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { InputData } from '@/types/dashboard';
import { Plus } from 'lucide-react';

interface InputFormProps {
  onSubmit: (data: InputData) => void;
  isLoading?: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading = false }) => {
  const form = useForm<InputData>({
    defaultValues: {
      fos: 1.5,
      seismic_events: 5,
      displacement: 10,
      blast_intensity: 3,
      rock_type: 'Granite',
      rainfall: 2,
      soil_moisture: 25,
      temperature: 15,
    },
  });

  const handleSubmit = (data: InputData) => {
    onSubmit({
      ...data,
      timestamp: new Date().toISOString(),
    });
    // Optionally reset form after submission
    // form.reset();
  };

  const rockTypes = ['Granite', 'Limestone', 'Sandstone', 'Shale', 'Basalt'];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Manual Data Input
        </CardTitle>
        <CardDescription>
          Enter monitoring parameters for real-time fusion analysis
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="fos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Factor of Safety (FoS)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="1.50"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seismic_events"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Seismic Events (STA/LTA)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        placeholder="5"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="displacement"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Displacement (mm/day)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        placeholder="10.0"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="blast_intensity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Blast Intensity</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        placeholder="3.0"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rock_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rock Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select rock type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {rockTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rainfall"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rainfall (mm/day)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        placeholder="2.0"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="soil_moisture"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Soil Moisture (%)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        placeholder="25.0"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="temperature"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Temperature (°C)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="15.0"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isLoading} className="min-w-32">
                {isLoading ? 'Processing...' : 'Add Data Point'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};