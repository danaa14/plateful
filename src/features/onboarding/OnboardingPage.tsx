import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const steps = ["Create Business", "Add Location", "Choose Data Source", "Forecast Settings", "Add Suppliers", "Finish"];

export function OnboardingPage() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-4 h-2 w-full rounded-full bg-muted">
        <div className="h-2 rounded-full bg-brand-gradient" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{steps[step]}</CardTitle>
        </CardHeader>
        <CardContent>
          <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}>
            <div className="grid gap-3 md:grid-cols-2">
              <Input placeholder="Business name" />
              <Input placeholder="Country" />
              <Input placeholder="Currency" />
              <Input placeholder="Timezone" />
            </div>
          </motion.div>
          <div className="mt-4 flex justify-between">
            <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</Button>
            {step < steps.length - 1 ? <Button onClick={() => setStep((s) => s + 1)}>Next</Button> : <Button onClick={() => navigate('/app/dashboard')}>Open Plateful</Button>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
