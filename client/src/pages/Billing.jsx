import { useCallback, useEffect, useState } from "react";
import { Check, CreditCard, ShieldCheck } from "lucide-react";
import {
  createPaymentOrder,
  getPaymentHistory,
  getPaymentPlans,
  loadRazorpayScript,
  verifyPaymentOrder,
} from "../services/paymentService.js";
import {
  extractErrorMessage,
  formatDateTime,
  getStatusBadgeClasses,
} from "../utils/formatDate.js";
import { InlineSpinner, PageLoader } from "../components/common/Loader.jsx";

const Billing = () => {
  const [plans, setPlans] = useState([]);
  const [gatewayConfigured, setGatewayConfigured] = useState(false);
  const [credits, setCredits] = useState(0);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingPlanId, setProcessingPlanId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadBilling = useCallback(async () => {
    setError("");
    try {
      const [planData, historyData] = await Promise.all([
        getPaymentPlans(),
        getPaymentHistory(),
      ]);
      setPlans(planData?.plans || []);
      setGatewayConfigured(Boolean(planData?.configured));
      setCredits(historyData?.analysisCredits ?? 0);
      setPayments(historyData?.payments || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load billing information."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  const handleCheckout = async (plan) => {
    setProcessingPlanId(plan.id);
    setError("");
    setSuccess("");

    try {
      const scriptReady = await loadRazorpayScript();
      if (!scriptReady) {
        throw new Error(
          "Could not load Razorpay Checkout. Check your internet connection."
        );
      }

      const orderData = await createPaymentOrder(plan.id);

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "PropertyGuard AI",
        description: `${plan.name} (${plan.credits} analysis credits)`,
        order_id: orderData.orderId,
        prefill: {
          name: orderData.user?.name || "",
          email: orderData.user?.email || "",
          contact: orderData.user?.contact || "",
        },
        theme: {
          color: "#0F766E",
        },
        handler: async (response) => {
          try {
            const verified = await verifyPaymentOrder({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setSuccess(
              `Payment verified! ${plan.credits} analysis credits added. New balance: ${verified.analysisCredits}`
            );
            await loadBilling();
          } catch (verifyErr) {
            setError(
              extractErrorMessage(verifyErr, "Payment verification failed.")
            );
          } finally {
            setProcessingPlanId(null);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessingPlanId(null);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", (response) => {
        setError(
          response?.error?.description || "Payment was declined or cancelled."
        );
        setProcessingPlanId(null);
      });
      razorpay.open();
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to initiate Razorpay payment."));
      setProcessingPlanId(null);
    }
  };

  if (loading) return <PageLoader label="Loading plans and billing..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">Billing & Plans</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Purchase due-diligence analysis credits securely via Razorpay (INR).
          </p>
        </div>

        <div className="rounded-lg border border-[#99F6E4] bg-[#F0FDFA] px-4 py-2.5">
          <span className="block text-[11px] font-medium uppercase tracking-wider text-[#0F766E]">
            Available Credits
          </span>
          <span className="text-2xl font-bold text-[#0F172A] tabular-nums">
            {credits}
          </span>
        </div>
      </div>

      {!gatewayConfigured && (
        <div className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs text-[#B45309]">
          Razorpay API keys are not configured yet on the backend. Add{" "}
          <span className="font-mono-id font-semibold">RAZORPAY_KEY_ID</span>{" "}
          and{" "}
          <span className="font-mono-id font-semibold">
            RAZORPAY_KEY_SECRET
          </span>{" "}
          in <span className="font-mono-id">server/.env</span> (and Render
          Environment Variables) to enable live/test payments.
        </div>
      )}

      {error && (
        <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#DC2626]">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-md border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs font-medium text-[#15803D]">
          {success}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`flex flex-col rounded-lg border bg-white p-6 ${
              plan.popular
                ? "border-[#0F766E] ring-1 ring-[#0F766E]/20"
                : "border-[#E5E7EB]"
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F172A]">
                {plan.name}
              </h2>
              {plan.popular && (
                <span className="rounded border border-[#99F6E4] bg-[#F0FDFA] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0F766E]">
                  Popular
                </span>
              )}
            </div>

            <p className="mt-1.5 text-xs text-[#64748B]">{plan.description}</p>

            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-[#0F172A] tabular-nums">
                ₹{plan.amountInr.toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-[#64748B]">
                / {plan.credits} credits
              </span>
            </div>

            <ul className="mt-5 flex-1 space-y-2.5">
              {plan.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2 text-xs text-[#334155]"
                >
                  <Check
                    size={14}
                    className="mt-0.5 shrink-0 text-[#0F766E]"
                    strokeWidth={2}
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              disabled={!gatewayConfigured || processingPlanId === plan.id}
              onClick={() => handleCheckout(plan)}
              className="mt-6 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {processingPlanId === plan.id ? (
                <InlineSpinner size={16} />
              ) : (
                <CreditCard size={15} />
              )}
              <span>
                {processingPlanId === plan.id
                  ? "Opening Razorpay..."
                  : `Pay ₹${plan.amountInr.toLocaleString("en-IN")}`}
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 text-xs text-[#64748B]">
        <ShieldCheck size={14} className="text-[#0F766E]" />
        <span>
          Secured by Razorpay with server-side HMAC SHA-256 signature
          verification. Card/UPI details never touch PropertyGuard AI servers.
        </span>
      </div>

      <div className="rounded-lg border border-[#E5E7EB] bg-white">
        <div className="border-b border-[#E5E7EB] px-5 py-3.5">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Payment History
          </h3>
        </div>
        {payments.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-[#64748B]">
            No transactions recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B]">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Order ID</th>
                  <th className="px-5 py-2.5 font-medium">Plan</th>
                  <th className="px-5 py-2.5 font-medium">Amount</th>
                  <th className="px-5 py-2.5 font-medium">Credits</th>
                  <th className="px-5 py-2.5 font-medium">Status</th>
                  <th className="px-5 py-2.5 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td className="font-mono-id px-5 py-3 text-[#0F172A]">
                      {p.razorpayOrderId}
                    </td>
                    <td className="px-5 py-3 text-[#334155]">{p.planName}</td>
                    <td className="px-5 py-3 font-medium text-[#0F172A] tabular-nums">
                      ₹{((p.amount || 0) / 100).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3 text-[#334155] tabular-nums">
                      +{p.creditsAdded}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClasses(
                          p.status === "PAID" ? "COMPLETED" : p.status
                        )}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[#64748B] tabular-nums">
                      {formatDateTime(p.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Billing;
