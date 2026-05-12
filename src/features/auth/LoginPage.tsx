import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate, Link } from "react-router-dom";
import { loginMock } from "@/lib/api/auth-api";
import { useAuthStore } from "@/stores/auth-store";

const schema = z.object({ email: z.string().email(), password: z.string().min(6), remember: z.boolean().optional() });
type Values = z.infer<typeof schema>;

export function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  const onSubmit = async () => {
    await loginMock();
    login();
    navigate("/app/dashboard");
  };

  return (
    <div className="grid min-h-screen bg-white md:grid-cols-2">
      <div className="flex items-center justify-center p-8">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl">Plateful</CardTitle>
            <p className="text-sm text-muted-foreground">Forecast. Order. Reduce waste. Grow margin.</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
              <Input placeholder="Email" {...form.register("email")} />
              <Input placeholder="Password" type="password" {...form.register("password")} />
              <Button type="submit" className="w-full">Sign in</Button>
              <Button type="button" variant="outline" className="w-full">Continue with Google</Button>
            </form>
            <p className="mt-3 text-sm">No account? <Link to="/signup" className="text-primary underline">Sign up</Link></p>
          </CardContent>
        </Card>
      </div>
      <div className="hidden bg-brand-gradient p-10 text-white md:flex md:flex-col md:justify-end">
        <h2 className="font-serif text-5xl italic">Operational Intelligence</h2>
        <p className="mt-3 text-white/90">Forecast confidence 88% • Food cost 29% • Waste down 12%</p>
      </div>
    </div>
  );
}
