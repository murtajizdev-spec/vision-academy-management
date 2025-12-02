"use client";

import useSWR from "swr";
import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { format } from "date-fns";
import { StudentDTO } from "@/types/models";

export const RecentStudents = () => {
  const { data } = useSWR<StudentDTO[]>("/api/students?limit=5");

  return (
    <div className="rounded-3xl border border-white/5 bg-slate-900/60 p-6 shadow-xl">
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-white/5 p-3 text-sky-300">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
            Admissions
          </p>
          <h3 className="text-xl font-semibold text-white">
            Recent student entries
          </h3>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {(data ?? []).map((student, index) => (
          <motion.div
            key={student._id}
            className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-950/40 p-4"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div>
              <p className="text-sm font-semibold text-white">
                {student.name}
              </p>
              <p className="text-xs text-slate-400">
                {student.classGroup} · {student.className}
              </p>
            </div>
            <p className="text-xs text-slate-400">
              {student.admissionDate
                ? format(new Date(student.admissionDate), "MMM d")
                : "—"}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

