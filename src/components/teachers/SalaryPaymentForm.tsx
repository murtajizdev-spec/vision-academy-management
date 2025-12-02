"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { salaryPaymentSchema } from "@/lib/validators/salary";
import { z } from "zod";
import { SalaryPaymentDTO, TeacherDTO } from "@/types/models";

type FormValues = z.infer<typeof salaryPaymentSchema>;

interface Props {
  teachers: TeacherDTO[];
  onSuccess: (record: SalaryPaymentDTO) => void;
}

export const SalaryPaymentForm = ({ teachers, onSuccess }: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(salaryPaymentSchema),
    defaultValues: {
      teacherId: "",
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      amount: 0,
      remarks: "",
    } as FormValues,
  });

  const onSubmit = async (values: FormValues) => {
    const teacher = teachers.find((item) => item._id === values.teacherId);
    const payload = {
      ...values,
      amount: values.amount || teacher?.salary || 0,
    };

    const promise = fetch("/api/salaries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(async (res) => {
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error ?? "Unable to record salary");
      }
      return res.json();
    });

    toast.promise(promise, {
      loading: "Recording salary...",
      success: "Salary slip generated",
      error: (err) => err.message,
    });

    try {
      const result = await promise;
      reset();
      onSuccess(result);
    } catch {
      //
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-sm">
      <div>
        <label>Teacher</label>
        <select
          className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-2"
          {...register("teacherId")}
        >
          <option value="">Select teacher</option>
          {teachers.map((teacher) => (
            <option key={teacher._id} value={teacher._id}>
              {teacher.name} ({teacher.salary.toLocaleString()} PKR)
            </option>
          ))}
        </select>
        {errors.teacherId && (
          <p className="text-xs text-rose-400">{errors.teacherId.message}</p>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label>Month</label>
          <input
            type="number"
            min={1}
            max={12}
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-2"
            {...register("month", { valueAsNumber: true })}
          />
        </div>
        <div>
          <label>Year</label>
          <input
            type="number"
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-2"
            {...register("year", { valueAsNumber: true })}
          />
        </div>
        <div>
          <label>Amount</label>
          <input
            type="number"
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-2"
            {...register("amount", { valueAsNumber: true })}
          />
        </div>
      </div>
      <div>
        <label>Remarks</label>
        <textarea
          rows={3}
          className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-2"
          {...register("remarks")}
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center rounded-xl bg-sky-500 px-4 py-3 font-semibold text-white transition hover:bg-sky-400 disabled:opacity-60"
      >
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Pay salary
      </button>
    </form>
  );
};

