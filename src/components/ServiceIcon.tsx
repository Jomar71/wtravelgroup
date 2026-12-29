import { Briefcase, Globe2, Plane, Stamp } from "lucide-react";
import type { Service } from "@/lib/types";

export function ServiceIcon({ name }: { name: Service["icon"] }) {
  switch (name) {
    case "globe":
      return <Globe2 size={20} aria-hidden="true" />;
    case "passport":
      return <Stamp size={20} aria-hidden="true" />;
    case "plane":
      return <Plane size={20} aria-hidden="true" />;
    case "briefcase":
      return <Briefcase size={20} aria-hidden="true" />;
  }
}
