import type { Metadata } from "next";
import { PublicPage, Section } from "@/components/common/public-page";

export const metadata: Metadata = { title: "Security" };

export default function Page() {
  return (
    <PublicPage href="/security">
      <Section title="Security model">
        <ul>
          <li><strong>Deny by default.</strong> Server workspace APIs refuse all requests until authentication is configured. Roles chosen in the browser grant nothing on the server.</li>
          <li><strong>No server-side user data</strong> in v1.0.0, so there is no database to breach.</li>
          <li><strong>Strict headers:</strong> Content-Security-Policy, frame-ancestors none, no-sniff, strict referrer policy, permissions policy and HSTS.</li>
          <li><strong>Untrusted input:</strong> every request body and every imported file is schema-validated; generated CSV neutralizes spreadsheet formulas; rendered text never injects HTML.</li>
          <li><strong>AI endpoint:</strong> same-origin check, size limits, rate limiting, personal-data redaction, prompt-injection screening and output filtering. Secrets stay on the server.</li>
          <li><strong>Labs are simulations.</strong> No network scanning, exploitation or execution of user-supplied code occurs in the application.</li>
          <li><strong>Supply chain:</strong> CI runs type checks, linting, tests, dependency audit and secret scanning on every change.</li>
        </ul>
      </Section>
      <Section title="Known limitations">
        <ul>
          <li>Rate limiting is per server instance and best-effort.</li>
          <li>The Content-Security-Policy allows inline scripts required by the framework; a nonce-based policy is planned.</li>
          <li>Browser local storage is readable by anyone with access to the device. Do not store sensitive data in the demo.</li>
        </ul>
      </Section>
      <Section title="Reporting a vulnerability">
        <p>
          Please report suspected vulnerabilities privately to the maintainer through the repository&apos;s private security advisory feature
          rather than a public issue. Do not test against other users or attempt to access data that is not yours.
        </p>
      </Section>
    </PublicPage>
  );
}
