import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Product, ProductForm } from "@/types";

const URL_REGEX = /^https?:\/\/.+\..+/i;

interface ValidationError {
  field: string;
  message: string;
}

function validateProduct(form: ProductForm): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!form.name.trim()) {
    errors.push({ field: "name", message: "Product name is required" });
  } else if (form.name.length > 100) {
    errors.push({
      field: "name",
      message: "Product name must be 100 characters or fewer",
    });
  }

  if (!form.tagline.trim()) {
    errors.push({ field: "tagline", message: "Tagline is required" });
  } else if (form.tagline.length > 200) {
    errors.push({
      field: "tagline",
      message: "Tagline must be 200 characters or fewer",
    });
  }

  if (!form.description.trim()) {
    errors.push({ field: "description", message: "Description is required" });
  } else if (form.description.length > 2000) {
    errors.push({
      field: "description",
      message: "Description must be 2000 characters or fewer",
    });
  }

  if (!form.website_url.trim()) {
    errors.push({ field: "website_url", message: "Website URL is required" });
  } else if (!URL_REGEX.test(form.website_url.trim())) {
    errors.push({
      field: "website_url",
      message: "Please enter a valid URL (e.g., https://example.com)",
    });
  }

  if (form.icon_url.trim() && !URL_REGEX.test(form.icon_url.trim())) {
    errors.push({
      field: "icon_url",
      message: "Please enter a valid URL or leave this field empty",
    });
  }

  if (!form.launch_date) {
    errors.push({ field: "launch_date", message: "Launch date is required" });
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const launchDate = new Date(form.launch_date + "T00:00:00");
    if (launchDate.getTime() < today.getTime()) {
      errors.push({
        field: "launch_date",
        message: "Launch date cannot be in the past",
      });
    }
  }

  return errors;
}

async function submitProduct(form: ProductForm): Promise<Product> {
  const errors = validateProduct(form);
  if (errors.length > 0) {
    throw { validationErrors: errors };
  }

  const payload = {
    name: form.name.trim(),
    tagline: form.tagline.trim(),
    description: form.description.trim(),
    website_url: form.website_url.trim(),
    icon_url: form.icon_url.trim() || null,
    launch_date: form.launch_date,
  };

  const { data, error } = await supabase
    .from("products")
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Product;
}

export function useSubmitProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (form: ProductForm) => submitProduct(form),
    onSuccess: (product) => {
      // Invalidate products queries to refresh the list
      queryClient.invalidateQueries({ queryKey: ["products"] });
      // Set the new product in the individual cache
      queryClient.setQueryData(["product", product.id], product);
    },
  });
}

export { validateProduct };
export type { ValidationError };
