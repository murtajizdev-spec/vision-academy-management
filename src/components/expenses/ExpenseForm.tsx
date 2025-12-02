"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { expenseSchema } from "@/lib/validators/expense";
import { z } from "zod";

const expenseFormSchema = expenseSchema.extend({
  incurredOn: z.string().optional(),
});

type FormValues = z.infer<typeof expenseFormSchema>;

interface Props {
  onSuccess?: () => void;
}

export const ExpenseForm = ({ onSuccess }: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      title: "",
      category: "operations",
      amount: 0,
      incurredOn: new Date().toISOString().split("T")[0],
      notes: "",
    } as FormValues,
  });

  const onSubmit = async (values: FormValues) => {
    const promise = fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }).then(async (res) => {
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error ?? "Unable to save expense");
      }
      return res.json();
    });

    toast.promise(promise, {
      loading: "Saving expense...",
      success: "Expense saved",
      error: (err) => err.message,
    });

    try {
      await promise;
      reset();
      onSuccess?.();
    } catch {
      //
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-sm">
      <div>
        <label>Title</label>
        <input
          className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/40 px-4 py-2"
          {...register("title")}
        />
        {errors.title && (
          <p className="text-xs text-rose-400">{errors.title.message}</p>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label>Category</label>
          <select
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/40 px-4 py-2"
            {...register("category")}
          >
            <option value="teacher-salary">Teacher salary</option>
            <option value="operations">Operations</option>
            <option value="utilities">Utilities</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label>Amount</label>
          <input
            type="number"
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/40 px-4 py-2"
            {...register("amount", { valueAsNumber: true })}
          />
        </div>
      </div>
      <div>
        <label>Date</label>
        <input
          type="date"
          className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/40 px-4 py-2"
          {...register("incurredOn")}
        />
      </div>
      <div>
        <label>Notes</label>
        <textarea
          rows={3}
          className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/40 px-4 py-2"
          {...register("notes")}
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center rounded-xl bg-rose-500 px-4 py-3 font-semibold text-white transition hover:bg-rose-400 disabled:opacity-60"
      >
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Add expense
      </button>
    </form>
  );
};

