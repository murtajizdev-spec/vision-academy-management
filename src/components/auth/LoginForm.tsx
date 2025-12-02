"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { signIn } from "next-auth/react";
import { z } from "zod";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type FormValues = z.infer<typeof schema>;

const gradients = [
  "from-sky-400 via-blue-500 to-cyan-500",
  "from-indigo-500 via-purple-500 to-sky-500",
  "from-teal-500 via-emerald-500 to-lime-500",
];

export const LoginForm = () => {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: process.env.NEXT_PUBLIC_DEFAULT_ADMIN_EMAIL || "",
      password: "",
    },
  });
  const [loading, setLoading] = useState(false);
  const [gradientIndex, setGradientIndex] = useState(0);

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    const response = await signIn("credentials", {
      ...values,
      redirect: false,
    });
    setLoading(false);

    if (response?.error) {
      toast.error("Invalid credentials");
      return;
    }

    toast.success("Welcome back!");
    router.replace("/dashboard");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="inline-flex items-center rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-widest text-slate-300">
            Vision Academy
          </p>
          <h1 className="text-3xl font-semibold leading-tight text-white">
            Control every part of your academy with confidence.
          </h1>
          <p className="text-sm text-slate-300">
            Admissions · Fee collection · Teacher payroll · Expense tracking
          </p>
        </div>

        <motion.div
          key={gradientIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className={`rounded-2xl bg-gradient-to-br ${gradients[gradientIndex]} p-6 shadow-2xl`}
          onMouseEnter={() =>
            setGradientIndex((prev) => (prev + 1) % gradients.length)
          }
        >
          <p className="text-lg font-medium text-white">
            “All finance, academic and HR data finally lives in one place.”
          </p>
          <p className="mt-4 text-sm text-white/80">– Vision Academy Board</p>
        </motion.div>
      </div>

      <motion.form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-white/10 bg-slate-900/60 p-8 shadow-xl backdrop-blur"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <div className="space-y-6">
          <div>
            <label className="text-sm text-slate-200">Email</label>
            <input
              type="email"
              className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white focus:border-sky-400 focus:outline-none"
              placeholder="admin@visionacademy.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-400">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="text-sm text-slate-200">Password</label>
            <input
              type="password"
              className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white focus:border-sky-400 focus:outline-none"
              placeholder="••••••••"
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-400">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="relative inline-flex w-full items-center justify-center rounded-xl bg-sky-500 px-4 py-3 font-medium text-white shadow-lg shadow-sky-500/20 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              "Access secure panel"
            )}
          </button>
        </div>
        <p className="mt-6 text-center text-xs text-slate-400">
          Passwords are hashed using bcrypt and never stored in plain text.
        </p>
      </motion.form>
    </div>
  );
};

