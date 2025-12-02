"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { Loader2, ShieldCheck } from "lucide-react";
import { changePasswordSchema } from "@/lib/validators/account";
import { z } from "zod";

type FormValues = z.infer<typeof changePasswordSchema>;

export const ChangePasswordSheet = () => {
  const [open, setOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    const promise = fetch("/api/account/password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    }).then(async (res) => {
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error ?? "Failed to update password");
      }
      return res.json();
    });

    toast.promise(promise, {
      loading: "Updating password...",
      success: "Password updated",
      error: (err) => err.message,
    });

    try {
      await promise;
      reset();
      setOpen(false);
    } catch {
      // handled in toast
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-sky-400 hover:text-white"
      >
        <ShieldCheck className="h-4 w-4" />
        Change password
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-end bg-black/40 backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              className="h-full w-full max-w-md bg-slate-900/90 p-8 text-sm text-slate-300 shadow-2xl"
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              transition={{ type: "tween" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                    Security
                  </p>
                  <h3 className="text-lg font-semibold text-white">
                    Update password
                  </h3>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="text-slate-500 hover:text-white"
                >
                  Close
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
                <div>
                  <label className="text-xs uppercase text-slate-400">
                    Current password
                  </label>
                  <input
                    type="password"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white focus:border-sky-400 focus:outline-none"
                    {...register("currentPassword")}
                  />
                  {errors.currentPassword && (
                    <p className="mt-1 text-xs text-rose-400">
                      {errors.currentPassword.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs uppercase text-slate-400">
                    New password
                  </label>
                  <input
                    type="password"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white focus:border-sky-400 focus:outline-none"
                    {...register("newPassword")}
                  />
                  {errors.newPassword && (
                    <p className="mt-1 text-xs text-rose-400">
                      {errors.newPassword.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-sky-500 px-4 py-3 font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save password
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

