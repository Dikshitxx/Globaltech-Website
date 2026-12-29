This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Configure `RECAPTCHA_ENCRYPTION_KEY` with a stable, private value before saving reCAPTCHA settings. Generate one with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Keep the generated value in the deployment environment only. Do not use a `NEXT_PUBLIC_` variable or commit the value.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Service image credits

These service images are by BudgetPixel AI under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
They have been cropped to a consistent portrait aspect ratio and converted to WebP.

- “Isometric AI Server Room” ([source](https://budgetpixel.com/images/isometric-ai-server-room-1dae2a06)): `managed-it.webp`
- “Glass Cube With Glowing Neural Network” ([source](https://budgetpixel.com/images/glass-cube-with-glowing-neural-network-c9fcae03)): `software-development.webp`
- “Glowing Growth Bar Chart” ([source](https://budgetpixel.com/images/glowing-growth-bar-chart-6733aebd)): `data-analytics.webp`

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
