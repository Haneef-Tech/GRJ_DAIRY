import React, { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Pause,
  Pencil,
  
  SkipForward,
  Truck,
  X,
} from "lucide-react";

import SubscriptionCard from "./SubscriptionCard";

interface CustomerDashboardProps {
  customerName: string;
  quantity: number;
  deliverySlot: string;
  total: number;
  onOrderAgain: () => void;
  onTrackDelivery: () => void;
}

export default function CustomerDashboard({
  customerName,
  quantity,
  deliverySlot,
  total,
  onOrderAgain,
  onTrackDelivery,
}: CustomerDashboardProps) {
  const [showSubscription, setShowSubscription] =
    useState(true);

  const [orderStatus] =
    useState<
      "Confirmed" |
      "Preparing" |
      "On the Way" |
      "Delivered"
    >("Confirmed");

  const [message, setMessage] =
    useState("");

  const showMessage = (text: string) => {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  const statuses = [
    "Confirmed",
    "Preparing",
    "On the Way",
    "Delivered",
  ] as const;

  const currentStatusIndex =
    statuses.indexOf(orderStatus);

  return (
    <main className="min-h-screen bg-[#faf8f2]">

      {/* =====================================================
          TOP INTRO
      ====================================================== */}

      <section className="border-b border-black/[0.06] bg-white px-5 py-10 md:px-8 lg:px-12">

        <div className="mx-auto max-w-[1180px]">

          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#0d5639]">
            Customer dashboard
          </p>

          <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end">

            <div>

              <h1 className="font-serif text-[38px] tracking-[-0.04em] md:text-[52px]">
                Good morning, {customerName}.
              </h1>

              <p className="mt-3 max-w-[600px] text-sm leading-6 text-[#667069]">
                Your fresh buffalo milk delivery,
                all in one place.
              </p>

            </div>

            <div className="flex items-center gap-2 rounded-full bg-[#e7eee5] px-4 py-2 text-xs font-semibold text-[#0d5639]">

              <span className="h-2 w-2 rounded-full bg-[#0d5639]" />

              Daily delivery active

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <section className="px-5 py-10 md:px-8 lg:px-12">

        <div className="mx-auto max-w-[1180px]">


          {/* =================================================
              TODAY'S ORDER + DELIVERY SUMMARY
          ================================================== */}

          <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">


            {/* TODAY'S ORDER */}

            <div className="rounded-[28px] border border-[#dce2da] bg-white p-6 md:p-8">

              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">

                <div>

                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a847e]">
                    Today's order
                  </p>

                  <h2 className="mt-2 font-serif text-3xl">
                    Fresh Buffalo Milk
                  </h2>

                  <p className="mt-2 text-sm text-[#667069]">
                    Cash on Delivery
                  </p>

                </div>


                <div className="w-fit rounded-full bg-[#e7eee5] px-3 py-1.5 text-xs font-semibold text-[#0d5639]">

                  {orderStatus}

                </div>

              </div>


              {/* ORDER DETAILS */}

              <div className="mt-8 grid gap-3 sm:grid-cols-3">

                <div className="rounded-2xl bg-[#f5f7f1] p-4">

                  <p className="text-xs text-[#7a847e]">
                    Quantity
                  </p>

                  <p className="mt-1 font-serif text-2xl">
                    {quantity} L
                  </p>

                </div>


                <div className="rounded-2xl bg-[#f5f7f1] p-4">

                  <p className="text-xs text-[#7a847e]">
                    Delivery
                  </p>

                  <p className="mt-2 text-sm font-semibold">
                    {deliverySlot}
                  </p>

                </div>


                <div className="rounded-2xl bg-[#f5f7f1] p-4">

                  <p className="text-xs text-[#7a847e]">
                    Amount
                  </p>

                  <p className="mt-1 font-serif text-2xl">
                    ₹{total}
                  </p>

                </div>

              </div>


              {/* DELIVERY STATUS */}

              <div className="mt-10">

                <div className="flex items-center justify-between">

                  <p className="text-sm font-semibold">
                    Delivery status
                  </p>

                  <p className="text-xs text-[#7a847e]">
                    Order #{Math.floor(
                      100000 + Math.random() * 900000
                    )}
                  </p>

                </div>


                <div className="mt-7">

                  <div className="grid grid-cols-4 gap-2">

                    {statuses.map((status, index) => {

                      const completed =
                        index <= currentStatusIndex;

                      const isCurrent =
                        index === currentStatusIndex;

                      return (

                        <div
                          key={status}
                          className="relative"
                        >

                          <div className="flex items-center">

                            <div
                              className={`mx-auto grid h-10 w-10 place-items-center rounded-full text-xs font-bold transition ${
                                completed
                                  ? "bg-[#0d5639] text-white"
                                  : "bg-[#e7eee5] text-[#7a847e]"
                              } ${
                                isCurrent
                                  ? "ring-4 ring-[#0d5639]/10"
                                  : ""
                              }`}
                            >

                              {completed ? (
                                <Check size={16} />
                              ) : (
                                index + 1
                              )}

                            </div>

                          </div>

                          <p
                            className={`mt-3 text-center text-[10px] font-medium ${
                              completed
                                ? "text-[#0d5639]"
                                : "text-[#7a847e]"
                            }`}
                          >
                            {status}
                          </p>

                        </div>

                      );

                    })}

                  </div>

                </div>

              </div>


              {/* TRACK BUTTON */}

              {orderStatus === "On the Way" ? (

                <button
                  onClick={onTrackDelivery}
                  className="mt-8 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#0d5639] text-sm font-semibold text-white transition hover:bg-[#08432c]"
                >

                  <Truck size={17} />

                  Track Delivery

                  <ArrowRight size={16} />

                </button>

              ) : (

                <div className="mt-8 rounded-xl bg-[#f5f7f1] px-4 py-4 text-center text-xs text-[#667069]">

                  Tracking will become available
                  when your order is on the way.

                </div>

              )}

            </div>


            {/* DELIVERY SUMMARY */}

            <div className="rounded-[28px] bg-[#0d5639] p-6 text-white md:p-8">

              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                Your delivery
              </p>

              <h2 className="mt-3 font-serif text-3xl">
                Milk, handled.
              </h2>

              <p className="mt-4 text-sm leading-6 text-white/65">
                Your regular delivery is configured
                around your preferred quantity and time.
              </p>


              <div className="mt-8 space-y-5">


                {/* TIME */}

                <div className="flex items-center gap-3">

                  <div className="grid h-10 w-10 place-items-center rounded-full bg-white/10">

                    <Clock3 size={17} />

                  </div>

                  <div>

                    <p className="text-[11px] text-white/45">
                      Delivery time
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      {deliverySlot}
                    </p>

                  </div>

                </div>


                {/* LOCATION */}

                <div className="flex items-center gap-3">

                  <div className="grid h-10 w-10 place-items-center rounded-full bg-white/10">

                    <MapPin size={17} />

                  </div>

                  <div>

                    <p className="text-[11px] text-white/45">
                      Service area
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      Delivery available
                    </p>

                  </div>

                </div>


                {/* PAYMENT */}

                <div className="flex items-center gap-3">

                  <div className="grid h-10 w-10 place-items-center rounded-full bg-white/10">

                    <Check size={17} />

                  </div>

                  <div>

                    <p className="text-[11px] text-white/45">
                      Payment
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      Cash on Delivery
                    </p>

                  </div>

                </div>

              </div>


              <div className="mt-8 border-t border-white/10 pt-6">

                <p className="text-[11px] text-white/45">
                  Today's total
                </p>

                <p className="mt-1 font-serif text-4xl">
                  ₹{total}
                </p>

              </div>

            </div>

          </div>


          {/* =================================================
              QUICK ACTIONS
          ================================================== */}

          <section className="mt-10">

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a847e]">
              Quick actions
            </p>

            <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

              <h2 className="font-serif text-3xl">
                Manage your delivery
              </h2>

              <button
                onClick={onOrderAgain}
                className="flex items-center gap-2 text-sm font-semibold text-[#0d5639]"
              >

                Order another delivery

                <ArrowRight size={15} />

              </button>

            </div>


            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">


              {/* ORDER AGAIN */}

              <button
                onClick={onOrderAgain}
                className="group rounded-2xl border border-[#dce2da] bg-white p-5 text-left transition hover:-translate-y-1 hover:border-[#0d5639]"
              >

                <CalendarDays
                  size={19}
                  className="text-[#0d5639]"
                />

                <p className="mt-6 text-sm font-semibold">
                  Order Again
                </p>

                <p className="mt-1 text-xs text-[#7a847e]">
                  Repeat your usual order
                </p>

              </button>


              {/* CHANGE QUANTITY */}

              <button
                onClick={() =>
                  showMessage(
                    "Quantity editing will be connected to your subscription."
                  )
                }
                className="group rounded-2xl border border-[#dce2da] bg-white p-5 text-left transition hover:-translate-y-1 hover:border-[#0d5639]"
              >

                <Pencil
                  size={19}
                  className="text-[#0d5639]"
                />

                <p className="mt-6 text-sm font-semibold">
                  Change Quantity
                </p>

                <p className="mt-1 text-xs text-[#7a847e]">
                  Adjust your daily litres
                </p>

              </button>


              {/* CHANGE TIME */}

              <button
                onClick={() =>
                  showMessage(
                    "Delivery time editing will be connected next."
                  )
                }
                className="group rounded-2xl border border-[#dce2da] bg-white p-5 text-left transition hover:-translate-y-1 hover:border-[#0d5639]"
              >

                <Clock3
                  size={19}
                  className="text-[#0d5639]"
                />

                <p className="mt-6 text-sm font-semibold">
                  Change Time
                </p>

                <p className="mt-1 text-xs text-[#7a847e]">
                  Choose another slot
                </p>

              </button>


              {/* SKIP */}

              <button
                onClick={() =>
                  showMessage(
                    "Tomorrow's delivery has been skipped."
                  )
                }
                className="group rounded-2xl border border-[#dce2da] bg-white p-5 text-left transition hover:-translate-y-1 hover:border-[#0d5639]"
              >

                <SkipForward
                  size={19}
                  className="text-[#0d5639]"
                />

                <p className="mt-6 text-sm font-semibold">
                  Skip Tomorrow
                </p>

                <p className="mt-1 text-xs text-[#7a847e]">
                  Skip one delivery
                </p>

              </button>


              {/* PAUSE */}

              <button
                onClick={() =>
                  showMessage(
                    "Subscription pause will be connected next."
                  )
                }
                className="group rounded-2xl border border-[#dce2da] bg-white p-5 text-left transition hover:-translate-y-1 hover:border-[#0d5639]"
              >

                <Pause
                  size={19}
                  className="text-[#0d5639]"
                />

                <p className="mt-6 text-sm font-semibold">
                  Pause
                </p>

                <p className="mt-1 text-xs text-[#7a847e]">
                  Pause daily delivery
                </p>

              </button>

            </div>

          </section>


          {/* =================================================
              SUBSCRIPTION
          ================================================== */}

          <section className="mt-10">

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

              <div>

                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a847e]">
                  Secondary service
                </p>

                <h2 className="mt-2 font-serif text-3xl">
                  Daily subscription
                </h2>

              </div>

              <button
                onClick={() =>
                  setShowSubscription(
                    (value) => !value
                  )
                }
                className="flex items-center gap-2 text-sm font-semibold text-[#0d5639]"
              >

                {showSubscription
                  ? "Hide subscription"
                  : "Show subscription"}

                {showSubscription ? (
                  <X size={15} />
                ) : (
                  <ArrowRight size={15} />
                )}

              </button>

            </div>


            {showSubscription && (

              <div className="mt-5">

                <SubscriptionCard
                  initialQuantity={quantity}
                  initialDeliverySlot={deliverySlot}
                  milkPrice={80}
                />

              </div>

            )}

          </section>


          {/* =================================================
              DELIVERY TRACKING PREVIEW
          ================================================== */}

          <section className="mt-10">

            <div className="rounded-[28px] border border-[#dce2da] bg-white p-6 md:p-8">

              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                <div>

                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a847e]">
                    Delivery tracking
                  </p>

                  <h2 className="mt-2 font-serif text-3xl">
                    Know where your milk is.
                  </h2>

                  <p className="mt-2 max-w-[550px] text-sm leading-6 text-[#667069]">
                    Live delivery tracking becomes available
                    once your delivery partner starts the trip.
                  </p>

                </div>

                <button
                  onClick={onTrackDelivery}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#cbd4cc] bg-white px-5 text-sm font-semibold text-[#0d5639]"
                >

                  <MapPin size={16} />

                  Track Delivery

                </button>

              </div>


              {/* MAP PREVIEW */}

              <div className="relative mt-7 h-[280px] overflow-hidden rounded-[22px] bg-[#e8eee5]">

                <div
                  className="absolute inset-0 opacity-40"
                  style={{
                    backgroundImage: `
                      linear-gradient(#cbd6c9 1px, transparent 1px),
                      linear-gradient(90deg, #cbd6c9 1px, transparent 1px)
                    `,
                    backgroundSize: "40px 40px",
                  }}
                />


                {/* ROUTE */}

                <div className="absolute left-[20%] top-[55%] h-[2px] w-[58%] rotate-[-10deg] bg-[#0d5639]/30" />


                {/* DAIRY */}

                <div className="absolute left-[17%] top-[45%]">

                  <div className="grid h-11 w-11 place-items-center rounded-full border-4 border-white bg-[#0d5639] shadow-lg">

                    <MapPin
                      size={17}
                      className="text-white"
                    />

                  </div>

                  <p className="mt-2 rounded-lg bg-white/90 px-3 py-1 text-[10px] font-semibold text-[#0d5639] shadow-sm">
                    GRJ Dairy
                  </p>

                </div>


                {/* CUSTOMER */}

                <div className="absolute right-[16%] top-[37%]">

                  <div className="grid h-11 w-11 place-items-center rounded-full border-4 border-white bg-[#65786d] shadow-lg">

                    <MapPin
                      size={17}
                      className="text-white"
                    />

                  </div>

                  <p className="mt-2 rounded-lg bg-white/90 px-3 py-1 text-[10px] font-semibold text-[#46504a] shadow-sm">
                    Your location
                  </p>

                </div>


                <div className="absolute bottom-4 left-4 rounded-xl bg-white/90 px-4 py-3 text-xs shadow-sm">

                  <p className="font-semibold text-[#0d5639]">
                    Tracking status
                  </p>

                  <p className="mt-1 text-[#667069]">
                    {orderStatus === "On the Way"
                      ? "Delivery partner is on the way."
                      : "Waiting for delivery to start."}
                  </p>

                </div>

              </div>

            </div>

          </section>


          {/* =================================================
              SUPPORT
          ================================================== */}

          <section className="mt-10">

            <div className="rounded-[28px] bg-[#f1f4ed] p-6 md:p-8">

              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

                <div>

                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a847e]">
                    Need help?
                  </p>

                  <h2 className="mt-2 font-serif text-2xl">
                    We're here for your delivery.
                  </h2>

                  <p className="mt-2 text-sm text-[#667069]">
                    Contact GRJ Dairy if you need help
                    with your order or delivery.
                  </p>

                </div>

                <button
                  onClick={() =>
                    showMessage(
                      "Customer support will be connected later."
                    )
                  }
                  className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0d5639] px-5 text-sm font-semibold text-white"
                >

                  Contact Support

                  <ArrowRight size={16} />

                </button>

              </div>

            </div>

          </section>

        </div>

      </section>


      {/* =====================================================
          TOAST
      ====================================================== */}

      {message && (

        <div className="fixed bottom-5 left-1/2 z-[120] w-[calc(100%-32px)] max-w-[430px] -translate-x-1/2">

          <div className="flex items-center gap-3 rounded-2xl bg-[#171b18] px-5 py-4 text-sm text-white shadow-2xl">

            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10">

              <Check size={15} />

            </div>

            <p>{message}</p>

          </div>

        </div>

      )}

    </main>
  );
}