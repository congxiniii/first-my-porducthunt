import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSubmitProduct, validateProduct } from "@/hooks/useSubmitProduct";
import type { ValidationError } from "@/hooks/useSubmitProduct";
import type { ProductForm } from "@/types";
import { getToday, cn } from "@/lib/utils";

const initialForm: ProductForm = {
  name: "",
  tagline: "",
  description: "",
  website_url: "",
  icon_url: "",
  launch_date: getToday(),
};

export default function SubmitProductPage() {
  const navigate = useNavigate();
  const submitMutation = useSubmitProduct();
  const [form, setForm] = useState<ProductForm>(initialForm);
  const [errors, setErrors] = useState<ValidationError[]>([]);

  const getFieldError = (field: string): string | undefined => {
    return errors.find((e) => e.field === field)?.message;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    setErrors((prev) => prev.filter((e) => e.field !== name));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Front-end validation
    const validationErrors = validateProduct(form);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors([]);

    submitMutation.mutate(form, {
      onSuccess: (product) => {
        navigate(`/product/${product.id}`);
      },
      onError: (err: any) => {
        if (err?.validationErrors) {
          setErrors(err.validationErrors);
        } else {
          setErrors([
            { field: "description", message: err.message || "Something went wrong. Please try again." },
          ]);
        }
      },
    });
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Submit a Product</h1>
        <p className="text-muted-foreground mt-1">
          Share your product with the LaunchPad community. It will be published
          immediately.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-1.5">
            Product Name <span className="text-destructive">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g., LaunchPad"
            maxLength={100}
            className={cn(
              "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none transition-colors",
              "placeholder:text-muted-foreground/60",
              "focus:border-primary focus:ring-1 focus:ring-primary",
              getFieldError("name") && "border-destructive"
            )}
          />
          {getFieldError("name") && (
            <p className="mt-1 text-xs text-destructive">{getFieldError("name")}</p>
          )}
        </div>

        {/* Tagline */}
        <div>
          <label htmlFor="tagline" className="block text-sm font-medium mb-1.5">
            Tagline <span className="text-destructive">*</span>
          </label>
          <input
            id="tagline"
            name="tagline"
            type="text"
            value={form.tagline}
            onChange={handleChange}
            placeholder="e.g., Daily product discovery for makers"
            maxLength={200}
            className={cn(
              "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none transition-colors",
              "placeholder:text-muted-foreground/60",
              "focus:border-primary focus:ring-1 focus:ring-primary",
              getFieldError("tagline") && "border-destructive"
            )}
          />
          {getFieldError("tagline") && (
            <p className="mt-1 text-xs text-destructive">{getFieldError("tagline")}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-1.5">
            Description <span className="text-destructive">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your product — what problem does it solve, who is it for, what makes it special?"
            maxLength={2000}
            className={cn(
              "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none transition-colors resize-y min-h-[120px]",
              "placeholder:text-muted-foreground/60",
              "focus:border-primary focus:ring-1 focus:ring-primary",
              getFieldError("description") && "border-destructive"
            )}
          />
          {getFieldError("description") && (
            <p className="mt-1 text-xs text-destructive">{getFieldError("description")}</p>
          )}
        </div>

        {/* Website URL */}
        <div>
          <label htmlFor="website_url" className="block text-sm font-medium mb-1.5">
            Website URL <span className="text-destructive">*</span>
          </label>
          <input
            id="website_url"
            name="website_url"
            type="url"
            value={form.website_url}
            onChange={handleChange}
            placeholder="https://yourproduct.com"
            className={cn(
              "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none transition-colors",
              "placeholder:text-muted-foreground/60",
              "focus:border-primary focus:ring-1 focus:ring-primary",
              getFieldError("website_url") && "border-destructive"
            )}
          />
          {getFieldError("website_url") && (
            <p className="mt-1 text-xs text-destructive">{getFieldError("website_url")}</p>
          )}
        </div>

        {/* Icon URL (optional) */}
        <div>
          <label htmlFor="icon_url" className="block text-sm font-medium mb-1.5">
            Icon URL <span className="text-muted-foreground">(optional)</span>
          </label>
          <input
            id="icon_url"
            name="icon_url"
            type="url"
            value={form.icon_url}
            onChange={handleChange}
            placeholder="https://yourproduct.com/icon.png"
            className={cn(
              "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none transition-colors",
              "placeholder:text-muted-foreground/60",
              "focus:border-primary focus:ring-1 focus:ring-primary",
              getFieldError("icon_url") && "border-destructive"
            )}
          />
          {getFieldError("icon_url") && (
            <p className="mt-1 text-xs text-destructive">{getFieldError("icon_url")}</p>
          )}
        </div>

        {/* Launch Date */}
        <div>
          <label htmlFor="launch_date" className="block text-sm font-medium mb-1.5">
            Launch Date <span className="text-destructive">*</span>
          </label>
          <input
            id="launch_date"
            name="launch_date"
            type="date"
            value={form.launch_date}
            onChange={handleChange}
            min={getToday()}
            className={cn(
              "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none transition-colors",
              "focus:border-primary focus:ring-1 focus:ring-primary",
              getFieldError("launch_date") && "border-destructive"
            )}
          />
          {getFieldError("launch_date") && (
            <p className="mt-1 text-xs text-destructive">{getFieldError("launch_date")}</p>
          )}
          <p className="mt-1 text-xs text-muted-foreground">
            Cannot be in the past. Future dates are allowed.
          </p>
        </div>

        {/* General error */}
        {errors.length > 0 && !errors.some((e) => getFieldError(e.field)) && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
            Please fix the errors above and try again.
          </div>
        )}

        {/* Submit button */}
        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={submitMutation.isPending}
            className={cn(
              "rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors",
              "hover:bg-primary/90",
              submitMutation.isPending && "opacity-50 cursor-not-allowed"
            )}
          >
            {submitMutation.isPending ? "Submitting..." : "Submit Product"}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-secondary transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
