"use client";

import { useEffect, useState } from "react";
import { Toaster } from "sonner";

export default function AppToaster() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <Toaster
      position={isMobile ? "top-center" : "top-right"}
      visibleToasts={4}
      gap={10}
      offset={16}
      mobileOffset={12}
      expand={false}
      className="!z-[200]"
      toastOptions={{
        unstyled: true,
        className: "w-full sm:w-auto",
      }}
    />
  );
}

