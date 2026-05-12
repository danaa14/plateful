import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate, Link } from "react-router-dom";
import { signupMock } from "@/lib/api/auth-api";

const schema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(6), businessName: z.string().min(2), role: z.string().min(2) });
type Values = z.infer<typeof schema>;

export function SignupPage() {
  const navigate = useNavigate();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", password: "", businessName: "", role: "Manager" } });

  const onSubmit = async () => {
    await signupMock();
    navigate("/onboarding");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-8">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Create Plateful account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-3 md:grid-cols-2">
            <Input placeholder="Name" {...form.register("name")} />
            <Input placeholder="Email" {...form.register("email")} />
            <Input placeholder="Password" type="password" {...form.register("password")} />
            <Input placeholder="Business name" {...form.register("businessName")} />
            <Input className="md:col-span-2" placeholder="Role" {...form.register("role")} />
            <Button className="md:col-span-2">Create account</Button>
            <Button type="button" variant="outline" className="md:col-span-2">Continue with Google</Button>
          </form>
          <p className="mt-3 text-sm">Already have an account? <Link to="/login" className="text-primary underline">Login</Link></p>
        </CardContent>
      </Card>
    </div>
  );
}
