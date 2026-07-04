import { Button } from "@ai-starter/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@ai-starter/ui/components/dialog";
import { Input } from "@ai-starter/ui/components/input";
import { Label } from "@ai-starter/ui/components/label";
import { Leaf } from "lucide-react";
import { useCallback, useState } from "react";
import type { ChangeEvent } from "react";

import type { ApiFoodBank } from "../context/FoodBankContext";
import { apiClient } from "../lib/api";

interface Props {
  open: boolean;
  onComplete: (foodBankId: string, name: string) => void;
}

interface FormState {
  name: string;
  address: string;
  phone: string;
  opening_hours: string;
  closing_hours: string;
  opening_date: string;
}

const emptyForm: FormState = {
  name: "",
  address: "",
  phone: "",
  opening_hours: "09:00",
  closing_hours: "17:00",
  opening_date: "Monday-Friday",
};

// Extracted style constants to avoid inline object creation on every render.
const accentBarStyle = { backgroundColor: "#8cc63f" };
const iconWrapStyle = { backgroundColor: "#f0f9e0" };
const iconStyle = { color: "#8cc63f" };
const errorStyle = { backgroundColor: "#fef2f1", color: "#e84c3d" };
const submitStyle = { backgroundColor: "#8cc63f" };
const requiredStyle = { color: "#e84c3d" };

const preventClose = (e: { preventDefault: () => void }) => {
  e.preventDefault();
};

export function FoodBankRegistrationModal({ open, onComplete }: Props) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = useCallback(
    (field: keyof FormState) => (e: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    },
    [],
  );

  const handleSubmit = useCallback(
    async (e: React.SyntheticEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!form.name.trim()) {
        setError("Food bank name is required.");
        return;
      }
      setSubmitting(true);
      setError(null);
      try {
        const result = await apiClient.post("food-bank", { json: form }).json<ApiFoodBank>();
        if (result.exists && result.id !== undefined) {
          onComplete(result.id, form.name.trim());
        } else {
          setError("Registration failed. Please try again.");
        }
      } catch {
        setError("Something went wrong. Please try again.");
      } finally {
        setSubmitting(false);
      }
    },
    [form, onComplete],
  );

  const onSubmit = useCallback(
    (e: React.SyntheticEvent<HTMLFormElement>) => {
      void handleSubmit(e);
    },
    [handleSubmit],
  );

  return (
    <Dialog open={open}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-lg"
        onInteractOutside={preventClose}
        onEscapeKeyDown={preventClose}
      >
        {/* Green top accent bar */}
        <div className="absolute top-0 right-0 left-0 h-1 rounded-t-3xl" style={accentBarStyle} />

        <DialogHeader className="gap-3 pt-2">
          <div className="flex items-center gap-2">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={iconWrapStyle}
            >
              <Leaf className="h-5 w-5" style={iconStyle} />
            </div>
            <DialogTitle className="font-sora text-xl font-bold">Welcome to Nutrensa</DialogTitle>
          </div>
          <DialogDescription className="font-manrope">
            Set up your food bank profile to get started. This only takes a moment.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Food bank name — full width */}
            <div className="sm:col-span-2">
              <Label className="font-manrope mb-1 block text-sm font-semibold">
                Food Bank Name <span style={requiredStyle}>*</span>
              </Label>
              <Input
                value={form.name}
                onChange={set("name")}
                placeholder="e.g. Greenway Community Food Bank"
              />
            </div>

            {/* Address */}
            <div>
              <Label className="font-manrope mb-1 block text-sm font-semibold">Address</Label>
              <Input
                value={form.address}
                onChange={set("address")}
                placeholder="e.g. 123 Main St, Springfield"
              />
            </div>

            {/* Phone */}
            <div>
              <Label className="font-manrope mb-1 block text-sm font-semibold">Phone Number</Label>
              <Input
                type="tel"
                value={form.phone}
                onChange={set("phone")}
                placeholder="e.g. (555) 012-3456"
              />
            </div>

            {/* Opens at */}
            <div>
              <Label className="font-manrope mb-1 block text-sm font-semibold">Opens At</Label>
              <Input type="time" value={form.opening_hours} onChange={set("opening_hours")} />
            </div>

            {/* Closes at */}
            <div>
              <Label className="font-manrope mb-1 block text-sm font-semibold">Closes At</Label>
              <Input type="time" value={form.closing_hours} onChange={set("closing_hours")} />
            </div>

            {/* Days open — full width */}
            <div className="sm:col-span-2">
              <Label className="font-manrope mb-1 block text-sm font-semibold">Days Open</Label>
              <Input
                value={form.opening_date}
                onChange={set("opening_date")}
                placeholder="e.g. Monday-Friday or Mon, Wed, Fri"
              />
            </div>
          </div>

          {error !== null && (
            <p
              className="font-manrope mt-3 rounded-lg px-3 py-2 text-sm font-medium"
              style={errorStyle}
            >
              {error}
            </p>
          )}

          <DialogFooter className="mt-6">
            <Button
              type="submit"
              disabled={submitting}
              className="w-full font-semibold text-white sm:w-auto"
              style={submitStyle}
            >
              {submitting ? "Setting up…" : "Get Started →"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
