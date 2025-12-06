"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const contactSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Max 100 characters")
    .regex(/^[A-Za-z\s]+$/, "Only alphabets and spaces"),
  email: z.string().email("Invalid email").max(100, "Max 100 characters"),
  phone: z
    .string()
    .min(7, "Phone must be at least 7 digits")
    .max(10, "Max 10 digits")
    .regex(/^[0-9]+$/, "Numeric digits only"),
  subject: z.string().max(150, "Max 150 characters").optional(),
  services: z.enum(["Website", "Mobile App", "Digital Marketing"]),
  agree: z
    .object({
      receiveUpdates: z.boolean(),
      dontReceiveUpdates: z.boolean(),
    })
    .refine(
      (data) => data.receiveUpdates !== data.dontReceiveUpdates,
      {
        message: "Please select exactly one option",
        path: ["receiveUpdates"],
      }
    ),
  message: z.string().max(500, "Max 500 characters").optional(),
});

type ContactForm = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [status, setStatus] = useState<null | { ok: boolean; msg: string }>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      services: "Website",
      agree: { receiveUpdates: false, dontReceiveUpdates: false },
      message: "",
    },
  });

  async function onSubmit(data: ContactForm) {
    setStatus(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (res.ok) {
        setStatus({ ok: true, msg: json.message || "Submission successful" });
        reset();
      } else {
        setStatus({ ok: false, msg: json?.error?.message || "Server validation failed" });
      }
    } catch (err) {
      console.error(err);
      setStatus({ ok: false, msg: "Network error. Try again." });
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl mb-4">Contact Us</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Name */}
        <div>
          <label className="block font-medium">Name</label>
          <input {...register("name")} className="w-full border p-2 rounded" />
          <p className="text-sm text-red-600 mt-1">{(errors.name?.message as any) || ""}</p>
        </div>

        {/* Email */}
        <div>
          <label className="block font-medium">Email</label>
          <input {...register("email")} className="w-full border p-2 rounded" />
          <p className="text-sm text-red-600 mt-1">{(errors.email?.message as any) || ""}</p>
        </div>

        {/* Phone */}
        <div>
          <label className="block font-medium">Phone</label>
          <input {...register("phone")} className="w-full border p-2 rounded" />
          <p className="text-sm text-red-600 mt-1">{(errors.phone?.message as any) || ""}</p>
        </div>

        {/* Subject */}
        <div>
          <label className="block font-medium">Subject</label>
          <input {...register("subject")} className="w-full border p-2 rounded" />
          <p className="text-sm text-red-600 mt-1">{(errors.subject?.message as any) || ""}</p>
        </div>

        {/* Services */}
        <div>
          <label className="block font-medium">Services</label>
          <select {...register("services")} className="w-full border p-2 rounded">
            <option value="Website">Website</option>
            <option value="Mobile App">Mobile App</option>
            <option value="Digital Marketing">Digital Marketing</option>
          </select>
          {/* <select {...register("services")} className="w-full border p-2 rounded">
            <option value="Website">Website</option>
            <option value="Mobile App">Mobile App</option>
            <option value="Digital Marketing">Digital Marketing</option>
          </select> */}
          <p className="text-sm text-red-600 mt-1">{(errors.services?.message as any) || ""}</p>
        </div>

        {/* Agree checkboxes (mutually exclusive) */}
        <div>
          <label className="block font-medium mb-1">Updates Preference</label>
          <label className="inline-flex items-center mr-4">
            <input
              type="checkbox"
              {...register("agree.receiveUpdates")}
              className="mr-2"
              onChange={(e) => {
                setValue("agree.receiveUpdates", e.target.checked);
                if (e.target.checked) setValue("agree.dontReceiveUpdates", false);
              }}
            />
            Receive Updates
          </label>
          <label className="inline-flex items-center">
            <input
              type="checkbox"
              {...register("agree.dontReceiveUpdates")}
              className="mr-2"
              onChange={(e) => {
                setValue("agree.dontReceiveUpdates", e.target.checked);
                if (e.target.checked) setValue("agree.receiveUpdates", false);
              }}
            />
            Do Not Receive Updates
          </label>
          <p className="text-sm text-red-600 mt-1">{(errors.agree?.message as any) || ""}</p>
        </div>

        {/* Message */}
        <div>
          <label className="block font-medium">Message</label>
          <textarea {...register("message")} className="w-full border p-2 rounded" rows={6} />
          <p className="text-sm text-red-600 mt-1">{(errors.message?.message as any) || ""}</p>
        </div>

        {/* Submit button */}
        <div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60"
          >
            {isSubmitting ? "Sending..." : "Submit"}
          </button>
        </div>

        {/* Status message */}
        {status && (
          <div
            className={`p-3 mt-2 ${
              status.ok ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
            }`}
          >
            {status.msg}
          </div>
        )}
      </form>
    </div>
  );
}
