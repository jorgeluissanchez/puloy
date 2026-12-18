import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { Input } from "@/shared/ui/input"
import { Label } from "@/shared/ui/label"

function DesignSystem() {
  return (
    <div className="grid max-w-xl gap-6">
      <div className="flex flex-wrap gap-2">
        <Button>Principal</Button>
        <Button variant="outline">Secundario</Button>
        <Button variant="ghost">Fantasma</Button>
        <Button variant="destructive">Anular</Button>
      </div>
      <div className="flex gap-2">
        <Badge>Etiqueta</Badge>
        <Badge variant="secondary">Secundaria</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Tarjeta</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2">
          <Label htmlFor="ejemplo">Campo</Label>
          <Input id="ejemplo" placeholder="Escribe aquí" />
        </CardContent>
      </Card>
    </div>
  )
}

const meta = { title: "Design system/Componentes base", component: DesignSystem } satisfies Meta<typeof DesignSystem>
export default meta

export const Todos: StoryObj<typeof meta> = {}
