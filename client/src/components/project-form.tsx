import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { InsertProject, insertProjectSchema, Project } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

interface ProjectFormProps {
  defaultValues?: Project;
  onSubmit: (data: InsertProject) => void;
  isLoading: boolean;
}

export function ProjectForm({ defaultValues, onSubmit, isLoading }: ProjectFormProps) {
  const form = useForm<InsertProject>({
    resolver: zodResolver(insertProjectSchema),
    defaultValues: defaultValues || {
      title: "",
      description: "",
      imageUrl: "",
      downloadUrl: "",
      tutorialUrl: "",
      optionalInputs: [],
    },
  });

  // Handle converting string input to array for optional inputs
  const optionalInputsValue = form.watch("optionalInputs") || [];
  const optionalInputsString = Array.isArray(optionalInputsValue) 
    ? optionalInputsValue.join(", ") 
    : "";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Project Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Matrix Code Rain" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Describe the project..." className="h-32" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="imageUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Preview Image URL</FormLabel>
              <FormControl>
                <Input placeholder="https://..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="downloadUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Download URL</FormLabel>
                <FormControl>
                  <Input placeholder="https://..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tutorialUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>YouTube Tutorial URL (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="https://youtube.com/..." value={field.value || ""} onChange={field.onChange} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormItem>
          <FormLabel>Optional Inputs (Comma separated labels)</FormLabel>
          <FormControl>
            <Input 
              placeholder="Name, Partner Name, Age" 
              value={optionalInputsString}
              onChange={(e) => {
                const val = e.target.value;
                const arr = val.split(",").map(s => s.trim()).filter(Boolean);
                form.setValue("optionalInputs", arr);
              }}
            />
          </FormControl>
          <p className="text-xs text-muted-foreground">
            Fields user must fill before downloading (e.g. for personalized code)
          </p>
        </FormItem>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {defaultValues ? "Update Project" : "Create Project"}
        </Button>
      </form>
    </Form>
  );
}
