import { headers } from "next/headers"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  ArrowRight,
  CalendarDays,
  Check,
  CircleAlert,
  CreditCard,
  LayoutDashboard,
  Mail,
  ReceiptText,
  Sparkles,
  type LucideIcon,
} from "lucide-react"
import type Stripe from "stripe"

import { Navbar } from "@/components/navbar"
import { CopyButton } from "@/components/payment/copy-button"
import { buttonVariants } from "@/components/ui/button"
import { paymentVerify } from "@/lib/actions/payments"
import { auth } from "@/lib/auth"
import { stripe } from "@/lib/stripe"
import { DEFAULT_USER_ROLE, isUserRole } from "@/lib/user-roles"
import { cn } from "@/lib/utils"

const primaryCtaClassName =
  "h-11 gap-2 bg-violet-500 px-5 text-sm font-semibold text-white hover:bg-violet-400 focus-visible:ring-violet-400/50"
const secondaryCtaClassName =
  "h-11 gap-2 border-white/10 bg-white/3 px-5 text-sm font-medium text-zinc-200 hover:bg-white/8 hover:text-white dark:border-white/10 dark:bg-white/3 dark:hover:bg-white/8"

function formatAmount(amount: number | null, currency: string | null) {
  if (amount === null) return "—"

  const code = (currency ?? "usd").toUpperCase()

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
    }).format(amount / 100)
  } catch {
    return `${(amount / 100).toFixed(2)} ${code}`
  }
}

function formatDate(created: number | null) {
  if (!created) return "—"

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(created * 1000))
}

function formatCardBrand(brand: string | undefined) {
  if (!brand) return "Card"

  return brand
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="flex items-center gap-2.5 text-sm text-zinc-500">
        <Icon className="size-4 shrink-0" />
        {label}
      </dt>
      <dd className="min-w-0 text-right text-sm font-medium break-words text-zinc-200">
        {children}
      </dd>
    </div>
  )
}

function PaymentProblem({
  title,
  description,
  tone = "destructive",
}: {
  title: string
  description: string
  tone?: "destructive" | "pending"
}) {
  const isPending = tone === "pending"

  return (
    <div className="min-h-svh bg-[#09090b] text-zinc-100">
      <Navbar />
      <main className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#141416] p-6 text-center sm:p-8">
          <div
            className={cn(
              "mx-auto flex size-14 items-center justify-center rounded-full border",
              isPending
                ? "border-amber-400/30 bg-amber-500/10 text-amber-400"
                : "border-red-400/30 bg-red-500/10 text-red-400"
            )}
          >
            <CircleAlert aria-hidden="true" className="size-7" />
          </div>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-zinc-400">
            {description}
          </p>
          <Link
            href="/payment"
            className={cn(buttonVariants(), primaryCtaClassName, "mt-8 w-full")}
          >
            Back to checkout
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </section>
      </main>
    </div>
  )
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const { session_id } = await searchParams

  if (!session_id) {
    redirect("/payment")
  }

  let checkoutSession: Stripe.Checkout.Session

  try {
    checkoutSession = await stripe.checkout.sessions.retrieve(session_id, {
      expand: [
        "line_items",
        "payment_intent.payment_method",
        "payment_intent.latest_charge",
      ],
    })
  } catch (error) {
    console.error("Failed to load checkout session:", error)
    return (
      <PaymentProblem
        title="We couldn't load this payment"
        description="The payment link may have expired or is invalid. Please return to checkout and try again."
      />
    )
  }

  const { status, payment_status, customer_email, customer_details, metadata } =
    checkoutSession

  if (status === "open") {
    redirect("/payment")
  }

  if (status === "complete" && payment_status !== "paid" && payment_status !== "no_payment_required") {
    return (
      <PaymentProblem
        tone="pending"
        title="Payment is still processing"
        description="Your payment hasn't been confirmed yet. This usually takes a moment — check your dashboard or try again shortly."
      />
    )
  }

  if (status !== "complete") {
    return (
      <PaymentProblem
        title="Payment was not completed"
        description="This checkout session has expired. Head back to checkout to complete your upgrade."
      />
    )
  }

  try {
    const result = await paymentVerify(session_id)
    console.log("Payment verification result:", result)
  } catch (error) {
    // The payment already succeeded in Stripe; a verification hiccup should
    // not block the confirmation page.
    console.error("Payment verification failed:", error)
  }

  const paymentIntent =
    typeof checkoutSession.payment_intent === "object" &&
    checkoutSession.payment_intent !== null
      ? checkoutSession.payment_intent
      : null

  const transactionId =
    paymentIntent?.id ??
    (typeof checkoutSession.payment_intent === "string"
      ? checkoutSession.payment_intent
      : null)

  const paymentMethod =
    paymentIntent && typeof paymentIntent.payment_method === "object"
      ? paymentIntent.payment_method
      : null

  const card = paymentMethod?.type === "card" ? paymentMethod.card : null

  const paymentMethodLabel = card
    ? `${formatCardBrand(card.brand)} •••• ${card.last4 ?? "····"}`
    : paymentMethod?.type
      ? formatCardBrand(paymentMethod.type)
      : "—"

  const latestCharge =
    paymentIntent && typeof paymentIntent.latest_charge === "object"
      ? paymentIntent.latest_charge
      : null

  const receiptUrl = latestCharge?.receipt_url ?? null

  const lineItem = checkoutSession.line_items?.data[0]

  const planName =
    metadata?.plan ?? lineItem?.description ?? "HireLoop Plus"
  const amount = formatAmount(
    checkoutSession.amount_total,
    checkoutSession.currency
  )
  const email = customer_details?.email ?? customer_email
  const customerName = customer_details?.name

  let role = DEFAULT_USER_ROLE

  try {
    const authSession = await auth.api.getSession({ headers: await headers() })

    if (isUserRole(authSession?.user?.role)) {
      role = authSession.user.role
    }
  } catch (error) {
    // The confirmation page is public; fall back to the default dashboard.
    console.error("Failed to read the signed-in user:", error)
  }

  return (
    <div className="min-h-svh bg-[#09090b] text-zinc-100">
      <Navbar />

      <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
        <section
          aria-labelledby="success-heading"
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#141416]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(139,92,246,0.16),transparent)]"
          />

          <header className="relative border-b border-white/5 px-6 pt-10 pb-8 text-center sm:px-10">
            <div className="relative mx-auto flex size-16 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/10 text-emerald-400">
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-full bg-emerald-500/20 blur-xl"
              />
              <Check aria-hidden="true" className="size-8" strokeWidth={3} />
            </div>

            <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-300 uppercase">
              <Sparkles aria-hidden="true" className="size-3.5" />
              Payment successful
            </span>

            <h1
              id="success-heading"
              className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              You&apos;re all set{customerName ? `, ${customerName}` : ""}!
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-zinc-400">
              Your <span className="font-medium text-zinc-200">{planName}</span>{" "}
              plan is active. You can keep applying to jobs and tracking your
              progress from your dashboard.
            </p>

            <p className="mt-6 text-4xl font-semibold tracking-tight text-white">
              {amount}
            </p>
            <p className="mt-1 text-xs tracking-widest text-zinc-500 uppercase">
              Total paid
            </p>
          </header>

          <div className="relative p-6 sm:p-8">
            <div className="rounded-xl border border-violet-400/20 bg-violet-500/[0.06] p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-violet-300 uppercase">
                    <ReceiptText aria-hidden="true" className="size-3.5" />
                    Transaction ID
                  </p>
                  <p className="mt-2 font-mono text-sm break-all text-zinc-100">
                    {transactionId ?? "Not available"}
                  </p>
                </div>
                {transactionId ? <CopyButton value={transactionId} /> : null}
              </div>
              <p className="mt-3 text-xs leading-5 text-zinc-500">
                Keep this ID handy — you&apos;ll need it if you contact support
                about this payment.
              </p>
            </div>

            <dl className="mt-4 divide-y divide-white/5">
              <DetailRow icon={Check} label="Status">
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  {payment_status === "no_payment_required"
                    ? "No payment required"
                    : "Paid"}
                </span>
              </DetailRow>
              <DetailRow icon={Sparkles} label="Plan">
                {planName}
              </DetailRow>
              <DetailRow icon={CreditCard} label="Payment method">
                {paymentMethodLabel}
              </DetailRow>
              <DetailRow icon={CalendarDays} label="Date">
                {formatDate(checkoutSession.created)}
              </DetailRow>
              <DetailRow icon={Mail} label="Confirmation email">
                {email ?? "—"}
              </DetailRow>
            </dl>

            <p className="mt-6 flex items-start gap-3 rounded-lg border border-white/5 bg-white/3 p-4 text-sm leading-6 text-zinc-400">
              <Mail
                aria-hidden="true"
                className="mt-1 size-4 shrink-0 text-violet-400"
              />
              <span>
                A payment confirmation has been sent
                {email ? (
                  <>
                    {" "}
                    to{" "}
                    <span className="font-medium text-zinc-200">{email}</span>
                  </>
                ) : null}
                . You can start applying beyond the free limit right away.
              </span>
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/dashboard/${role}`}
                className={cn(
                  buttonVariants(),
                  primaryCtaClassName,
                  "w-full sm:flex-1"
                )}
              >
                <LayoutDashboard aria-hidden="true" className="size-4" />
                Go to dashboard
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/browse-jobs"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  secondaryCtaClassName,
                  "w-full sm:w-auto"
                )}
              >
                Browse jobs
              </Link>
            </div>

            {receiptUrl ? (
              <p className="mt-4 text-center">
                <a
                  href={receiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-violet-400 underline-offset-4 transition-colors hover:text-violet-300 hover:underline"
                >
                  View Stripe receipt
                </a>
              </p>
            ) : null}
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-zinc-600">
          Checkout session{" "}
          <span className="font-mono text-zinc-500">{session_id}</span>
        </p>
      </main>
    </div>
  )
}
