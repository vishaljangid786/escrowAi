import { Card, CardContent, CardHeader, CardTitle } from "../components/ui";
import { Shield, BookOpen, Scale, Lock } from "lucide-react";

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <Card className="glass border-primary/10">
        <CardHeader className="text-center border-b border-border/50 pb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Scale className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-4xl font-black tracking-tight">Terms & Conditions</CardTitle>
          <p className="text-muted-foreground mt-2">Effective Date: April 19, 2026</p>
        </CardHeader>
        <CardContent className="space-y-8 pt-8">
          <section className="space-y-3">
            <h3 className="text-xl font-bold">1. Acceptance of Terms</h3>
            <p className="text-muted-foreground leading-relaxed">
              By accessing or using our platform, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use our services.
            </p>
          </section>
          <section className="space-y-3">
            <h3 className="text-xl font-bold">2. Escrow Services</h3>
            <p className="text-muted-foreground leading-relaxed">
              Our platform provides decentralized escrow services. Funds are held in smart contracts and released based on milestone completion or arbitration. We are not responsible for funds lost due to incorrect wallet addresses or private key loss.
            </p>
          </section>
          <section className="space-y-3">
            <h3 className="text-xl font-bold">3. AI Arbitration</h3>
            <p className="text-muted-foreground leading-relaxed">
              In case of disputes, an AI-powered arbitration system may suggest resolutions. Users agree to abide by these suggestions unless a manual override is requested within the allowed window.
            </p>
          </section>
          <section className="space-y-3">
            <h3 className="text-xl font-bold">4. User Conduct</h3>
            <p className="text-muted-foreground leading-relaxed">
              Users must provide accurate information and complete work as described in project agreements. Fraudulent activity will lead to immediate account termination.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <Card className="glass border-primary/10">
        <CardHeader className="text-center border-b border-border/50 pb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-4xl font-black tracking-tight">Privacy Policy</CardTitle>
          <p className="text-muted-foreground mt-2">Effective Date: April 19, 2026</p>
        </CardHeader>
        <CardContent className="space-y-8 pt-8">
          <section className="space-y-3">
            <h3 className="text-xl font-bold">1. Data Collection</h3>
            <p className="text-muted-foreground leading-relaxed">
              We collect minimal data required to provide our services, including your email address, wallet address, and professional bio.
            </p>
          </section>
          <section className="space-y-3">
            <h3 className="text-xl font-bold">2. Blockchain Transparency</h3>
            <p className="text-muted-foreground leading-relaxed">
              Transaction data and smart contract interactions are recorded on the public blockchain and are visible to everyone. We do not control this data.
            </p>
          </section>
          <section className="space-y-3">
            <h3 className="text-xl font-bold">3. Cookies</h3>
            <p className="text-muted-foreground leading-relaxed">
              We use essential cookies to manage your session and preferences. We do not use tracking cookies for advertising.
            </p>
          </section>
          <section className="space-y-3">
            <h3 className="text-xl font-bold">4. Your Rights</h3>
            <p className="text-muted-foreground leading-relaxed">
              You can request to delete your account and associated off-chain data at any time through your profile settings.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
