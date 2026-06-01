"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DEMO_USERS } from "@/lib/mock-data";

const ROLE_LABEL = {
  user: "Paciente",
  pharmacy: "Farmacia",
  admin: "Admin",
} as const;

export default function AdminUsuariosPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Usuarios registrados demo</h1>
        <p className="mt-2 text-muted-foreground">Cuentas locales usadas para la demo de hackathon.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        {DEMO_USERS.map((user) => (
          <Card key={user.id} className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold">{user.name}</h2>
              <Badge className="bg-brand-teal-soft text-brand-teal">{ROLE_LABEL[user.role]}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            {user.pharmacyId && (
              <p className="text-xs text-muted-foreground">Farmacia vinculada: {user.pharmacyId}</p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
