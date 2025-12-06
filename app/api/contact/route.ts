import { NextResponse } from "next/server";
import { z } from "zod";

// Backend schema matches frontend
const contactSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email().max(100),
  phone: z.string().min(7).max(10).regex(/^[0-9]+$/),
  subject: z.string().max(150).optional(),
  services: z.enum(["Website", "Mobile App", "Digital Marketing"]),
  agree: z
    .object({
      receiveUpdates: z.boolean(),
      dontReceiveUpdates: z.boolean(),
    })
    .refine((data) => data.receiveUpdates !== data.dontReceiveUpdates, {
      message: "Please select exactly one option",
    }),
  message: z.string().max(500).optional().or(z.literal("")),
});

export async function POST(req: Request) {
  const body = await req.json();
  const result = contactSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  console.log("Form data:", result.data);

  return NextResponse.json({ message: "Form submitted successfully!" });
}
