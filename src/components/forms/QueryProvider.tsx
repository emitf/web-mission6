"use client";
// 'use client': TanStack Query keeps its QueryClient in React context, and
// context only exists in the browser. The layout (a Server Component) wraps
// the app pages with this; the pages inside it stay Server Components.
//
// useState(() => new QueryClient()) creates it once per browser tab, not on
// every render.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
