"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { studentSchema } from "@/lib/validators/student";
import { z } from "zod";
import { CLASS_GROUPS } from "@/types/enums";

const studentFormSchema = studentSchema.extend({
  dob: z.string(),
  admissionDate: z.string().optional(),
  status: z.enum(["active", "left"]).optional(),
});

type FormValues = z.infer<typeof studentFormSchema>;

interface Props {
  mode: "create" | "edit";
  studentId?: string;
  initialData?: Partial<FormValues>;
  onSuccess?: () => void;
}

export const StudentForm = ({
  mode,
  initialData,
  studentId,
  onSuccess,
}: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      admissionNo: "",
      name: "",
      classGroup: "Science",
      className: "",
      dob: new Date().toISOString().split("T")[0],
      cellNo: "",
      bFormNo: "",
      fatherName: "",
      fatherCnic: "",
      fatherCellNo: "",
      admissionFee: 0,
      monthlyFee: 0,
      admissionDate: new Date().toISOString().split("T")[0],
      status: "active",
      notes: "",
    } as unknown as FormValues,
  });

  useEffect(() => {
    if (initialData) {
      reset({
        ...initialData,
        dob: initialData.dob
          ? new Date(initialData.dob as unknown as string)
              .toISOString()
              .split("T")[0]
          : new Date().toISOString().split("T")[0],
        admissionDate: initialData.admissionDate
          ? new Date(initialData.admissionDate as unknown as string)
              .toISOString()
              .split("T")[0]
          : new Date().toISOString().split("T")[0],
        className: initialData.className ?? "",
      } as FormValues);
    }
  }, [initialData, reset]);

  const onSubmit = async (values: FormValues) => {
    const payload = {
      ...values,
      admissionFee: Number(values.admissionFee),
      monthlyFee: Number(values.monthlyFee),
    };

    const endpoint =
      mode === "create"
        ? "/api/students"
        : `/api/students/${studentId}`;

    const method = mode === "create" ? "POST" : "PATCH";

    const promise = fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(async (res) => {
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error ?? "Unable to save student");
      }
      return res.json();
    });

    toast.promise(promise, {
      loading: mode === "create" ? "Saving student..." : "Updating...",
      success: mode === "create"
        ? "Student admitted successfully"
        : "Student updated",
      error: (err) => err.message,
    });

    try {
      await promise;
      onSuccess?.();
      if (mode === "create") {
        reset();
      }
    } catch {
      // handled
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-sm">
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label>Admission number</label>
          <input
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            {...register("admissionNo")}
            placeholder="VA-001"
            disabled={mode === "edit"}
          />
          {errors.admissionNo && (
            <p className="text-xs text-rose-400">{errors.admissionNo.message}</p>
          )}
        </div>
        <div>
          <label>Student name</label>
          <input
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            {...register("name")}
          />
          {errors.name && (
            <p className="text-xs text-rose-400">{errors.name.message}</p>
          )}
        </div>
        <div>
          <label>Class / Section</label>
          <input
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            placeholder="e.g. 2nd Year - A"
            {...register("className")}
          />
          {errors.className && (
            <p className="text-xs text-rose-400">{errors.className.message}</p>
          )}
        </div>
        <div>
          <label>Class group</label>
          <select
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            {...register("classGroup")}
          >
            {CLASS_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Date of birth</label>
          <input
            type="date"
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            {...register("dob")}
          />
        </div>
        <div>
          <label>Cell number</label>
          <input
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            {...register("cellNo")}
          />
        </div>
        <div>
          <label>B-Form no</label>
          <input
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            {...register("bFormNo")}
          />
        </div>
        <div>
          <label>Father name</label>
          <input
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            {...register("fatherName")}
          />
        </div>
        <div>
          <label>Father CNIC</label>
          <input
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            {...register("fatherCnic")}
          />
        </div>
        <div>
          <label>Father cell</label>
          <input
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            {...register("fatherCellNo")}
          />
        </div>
        <div>
          <label>Admission fee (PKR)</label>
          <input
            type="number"
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            {...register("admissionFee", { valueAsNumber: true })}
          />
        </div>
        <div>
          <label>Monthly fee (PKR)</label>
          <input
            type="number"
            className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
            {...register("monthlyFee", { valueAsNumber: true })}
          />
        </div>
      </div>

      <div>
        <label>Notes</label>
        <textarea
          rows={3}
          className="mt-1 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2"
          {...register("notes")}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 font-semibold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {mode === "create" ? "Admit student" : "Save changes"}
      </button>
    </form>
  );
};

