import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Bike, MapPinned, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Getting started — KAGE Logistics" },
      { name: "description", content: "How KAGE Logistics delivers your parcels and documents across Lagos." },
      { property: "og:title", content: "Getting started — KAGE Logistics" },
      { property: "og:description", content: "Book, track and receive deliveries in a few simple steps." },
    ],
  }),
  component: Onboarding,
});

const SLIDES = [
  {
    icon: Bike,
    title: "Fast Delivery",
    body: "Get your parcels and documents delivered quickly and reliably.",
  },
  {
    icon: MapPinned,
    title: "Track Your Order",
    body: "Know the status of your delivery from pickup to destination.",
  },
  {
    icon: PackageCheck,
    title: "Delivery Made Simple",
    body: "Book a delivery in a few simple steps.",
  },
];

function Onboarding() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const slide = SLIDES[step]!;
  const Icon = slide.icon;
  const last = step === SLIDES.length - 1;

  return (
    <div className="flex min-h-screen flex-col justify-between bg-background px-6 py-10">
      <div className="mx-auto flex w-full max-w-md justify-end">
        <button className="text-sm text-muted-foreground" onClick={() => navigate({ to: "/auth" })}>
          Skip
        </button>
      </div>

      <div className="mx-auto w-full max-w-md">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-primary/15">
          <Icon className="h-12 w-12 text-primary" />
        </div>
        <h1 className="mt-10 font-display text-4xl font-extrabold leading-tight">{slide.title}</h1>
        <p className="mt-4 text-base text-muted-foreground">{slide.body}</p>

        <div className="mt-8 flex gap-2">
          {SLIDES.map((s, i) => (
            <span
              key={s.title}
              className={cn("h-1.5 rounded-full transition-all", i === step ? "w-8 bg-primary" : "w-3 bg-border")}
            />
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-md">
        <Button
          size="lg"
          className="h-14 w-full text-base font-extrabold tracking-wide"
          onClick={() => (last ? navigate({ to: "/auth" }) : setStep(step + 1))}
        >
          {last ? "GET STARTED" : "NEXT"}
        </Button>
      </div>
    </div>
  );
}
