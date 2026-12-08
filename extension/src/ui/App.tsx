import { httpBatchLink } from "@trpc/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Surfaces, useNetlifyExtensionUIFetch } from "@netlify/sdk/ui/react";
import { SurfaceRouter, SurfaceRoute } from "@netlify/sdk/ui/react/components";
import { useState } from "react";
import { GetStartedGuide } from "./surfaces/GetStartedGuide.jsx";
import { ProjectScreen } from "./surfaces/ProjectScreen.jsx";
import { trpc } from "./trpc.js";

export const App = () => {
  const fetch = useNetlifyExtensionUIFetch();
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [httpBatchLink({ url: "/api/trpc", fetch })],
    }),
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <SurfaceRouter>
          {/* Each project's "China Optimizer" item: the form (A5.1), then the status (A5.2) */}
          <SurfaceRoute surface={Surfaces.SiteConfiguration}>
            <ProjectScreen />
          </SurfaceRoute>
          {/* The Configuration tab right after installing: the Get started guide (A5.0, A5.3) */}
          <SurfaceRoute surface={Surfaces.TeamConfiguration}>
            <GetStartedGuide />
          </SurfaceRoute>
        </SurfaceRouter>
      </QueryClientProvider>
    </trpc.Provider>
  );
};
