// "use client"

import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Wallet,
} from "lucide-react"

import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"


export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ canceled?: string }>
}) {
  const { canceled } = await searchParams

  if (canceled) {
    console.log(
      "Order canceled -- continue to shop around and check out when you're ready."
    )
  }

  return (
    <div className="min-h-svh bg-[#09090b] text-zinc-100">
      <Navbar />

      <main className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6 sm:py-16">
        <Link
          href="/browse-jobs"
          className="inline-flex items-center gap-2 rounded text-sm text-zinc-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to jobs
        </Link>

        <section
          aria-labelledby="payment-heading"
          className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#141416]"
        >
          <div className="border-b border-white/5 bg-linear-to-br from-violet-500/10 to-transparent p-6 sm:p-8">
            <div className="flex size-12 items-center justify-center rounded-md border border-violet-400/20 bg-violet-500/10 text-violet-400">
              <Wallet aria-hidden="true" className="size-6" />
            </div>
            <p className="mt-6 text-xs font-semibold tracking-widest text-violet-400 uppercase">
              HireLoop Plus
            </p>
            <h1
              id="payment-heading"
              className="mt-2 text-3xl font-semibold tracking-tight"
            >
              Keep your job search going
            </h1>
            <p className="mt-3 text-sm leading-6 text-zinc-400">
              Your free plan includes 2 applications. Upgrade to Premium to
              continue applying for more opportunities.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <h2 className="text-base font-semibold">Payment summary</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-zinc-500">Plan</dt>
                <dd className="font-medium text-zinc-200">HireLoop Plus</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-zinc-500">Checkout provider</dt>
                <dd className="font-medium text-zinc-200">Stripe</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-white/5 pt-4">
                <dt className="text-zinc-300">Amount</dt>
                <dd className="font-medium text-zinc-200">$35.00</dd>
              </div>
            </dl>

            <div className="mt-6 flex items-start gap-3 rounded-lg border border-white/5 bg-white/3 p-4 text-sm text-zinc-400">
              <Check
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-violet-400"
              />
              <p>
                Apply beyond the free limit and track your applications from
                your dashboard.
              </p>
            </div>

            <form action="/api/checkout_sessions" method="POST">
              <section>
                <Button
                  type="submit" role="link"

                  className="mt-6 h-12 w-full cursor-pointer gap-2 bg-violet-500 text-sm font-semibold text-white hover:bg-violet-400 focus-visible:ring-violet-400/50"
                >
                  <CreditCard aria-hidden="true" className="size-4" />
                  Pay Now
                  <ArrowRight aria-hidden="true" className="ml-auto size-4" />
                </Button>
              </section>
            </form>
          </div>
        </section>
      </main>
    </div>
  )
}
