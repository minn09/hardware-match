'use client';

import { Button } from "@/components/ui/button";
import { useState } from "react";
import { LoaderCircle, TriangleAlert } from "lucide-react";

interface ErrorProps {
  reset: () => void;
}

export default function Error({ reset }: ErrorProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleRetry = () => {
    setIsLoading(true);
    setTimeout(() => {
      reset();
    }, 300);
  };

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
        <TriangleAlert className="size-6 text-destructive" />
      </div>

      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Algo salió mal</h2>
        <p className="text-sm text-muted-foreground">
          Ocurrió un error al cargar esta sección. Intenta de nuevo.
        </p>
      </div>

      <Button onClick={handleRetry} disabled={isLoading} className="mt-2">
        {isLoading ? (
          <>
            <LoaderCircle className="size-4 animate-spin" />
            Reintentando
          </>
        ) : (
          "Reintentar"
        )}
      </Button>
    </div>
  );
}
