import React, { useState } from "react";
import {
 
  Check,

  MapPin,
  Navigation,
  Phone,
  Truck,
  UserRound,
} from "lucide-react";

interface Delivery {
  id: string;
  customer: string;
  address: string;
  quantity: number;
  time: string;
  amount: number;
  status: "Pending" | "On the Way" | "Delivered";
}

const initialDeliveries: Delivery[] = [
  {
    id: "GRJ-001",
    customer: "Customer",
    address: "Customer delivery address",
    quantity: 2,
    time: "7:00 – 8:00 AM",
    amount: 160,
    status: "Pending",
  },
  {
    id: "GRJ-002",
    customer: "Customer",
    address: "Customer delivery address",
    quantity: 1,
    time: "8:00 – 9:00 AM",
    amount: 80,
    status: "Pending",
  },
  {
    id: "GRJ-003",
    customer: "Customer",
    address: "Customer delivery address",
    quantity: 1.5,
    time: "9:00 – 10:00 AM",
    amount: 120,
    status: "Delivered",
  },
];

export default function DeliveryDashboard() {
  const [deliveries, setDeliveries] =
    useState<Delivery[]>(initialDeliveries);

  const [selectedDelivery, setSelectedDelivery] =
    useState<Delivery | null>(null);

  const [cashAmount, setCashAmount] =
    useState("");

  const [message, setMessage] =
    useState("");

  const deliveredCount = deliveries.filter(
    (delivery) => delivery.status === "Delivered"
  ).length;

  const pendingCount = deliveries.filter(
    (delivery) => delivery.status === "Pending"
  ).length;

  const onWayCount = deliveries.filter(
    (delivery) => delivery.status === "On the Way"
  ).length;

  const totalCash = deliveries
    .filter(
      (delivery) => delivery.status === "Delivered"
    )
    .reduce(
      (sum, delivery) => sum + delivery.amount,
      0
    );

  const showMessage = (text: string) => {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  const startDelivery = (id: string) => {
    setDeliveries((current) =>
      current.map((delivery) =>
        delivery.id === id
          ? {
              ...delivery,
              status: "On the Way",
            }
          : delivery
      )
    );

    showMessage(
      "Delivery started. Location tracking is now active."
    );
  };

  const markDelivered = (
    delivery: Delivery
  ) => {
    setSelectedDelivery(delivery);
    setCashAmount("");
  };

  const confirmDelivered = () => {
    if (!selectedDelivery) return;

    const amount = Number(cashAmount);

    if (!cashAmount || amount <= 0) {
      showMessage(
        "Enter the cash amount collected."
      );
      return;
    }

    setDeliveries((current) =>
      current.map((item) =>
        item.id === selectedDelivery.id
          ? {
              ...item,
              status: "Delivered",
            }
          : item
      )
    );

    setSelectedDelivery(null);
    setCashAmount("");

    showMessage(
      "Delivery completed and cash recorded."
    );
  };

  return (
    <main className="min-h-screen bg-[#f5f7f2] text-[#171b18]">

      {/* =====================================================
          HEADER
      ====================================================== */}

      <header className="sticky top-0 z-50 border-b border-black/[0.06] bg-white/90 backdrop-blur-xl">

        <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between px-5 md:px-8 lg:px-10">

          <div>

            <div className="font-serif text-[28px] font-bold tracking-[-0.08em] text-[#0d5639]">
              GRJ
            </div>

            <div className="mt-1 text-[7px] font-semibold tracking-[0.42em] text-[#667069]">
              DAIRY
            </div>

          </div>

          <div className="flex items-center gap-3">

            <div className="hidden text-right sm:block">

              <p className="text-xs text-[#7a847e]">
                Delivery partner
              </p>

              <p className="text-sm font-semibold">
                Delivery Boy
              </p>

            </div>

            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#e7eee5]">

              <UserRound
                size={18}
                className="text-[#0d5639]"
              />

            </div>

          </div>

        </div>

      </header>


      {/* =====================================================
          MAIN
      ====================================================== */}

      <section className="px-5 py-8 md:px-8 lg:px-10">

        <div className="mx-auto max-w-[1400px]">


          {/* INTRO */}

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

            <div>

              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#0d5639]">
                Delivery operations
              </p>

              <h1 className="mt-3 font-serif text-[38px] tracking-[-0.04em] md:text-[52px]">
                Today's deliveries.
              </h1>

              <p className="mt-3 text-sm text-[#667069]">
                Complete each delivery and record
                cash collected.
              </p>

            </div>

            <div className="flex items-center gap-2 rounded-full bg-[#e7eee5] px-4 py-2 text-xs font-semibold text-[#0d5639]">

              <span className="h-2 w-2 rounded-full bg-[#0d5639]" />

              GPS ready

            </div>

          </div>


          {/* =================================================
              SUMMARY
          ================================================== */}

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

            <div className="rounded-2xl border border-[#dce2da] bg-white p-5">

              <p className="text-xs text-[#7a847e]">
                Total deliveries
              </p>

              <p className="mt-2 font-serif text-3xl">
                {deliveries.length}
              </p>

            </div>

            <div className="rounded-2xl border border-[#dce2da] bg-white p-5">

              <p className="text-xs text-[#7a847e]">
                Pending
              </p>

              <p className="mt-2 font-serif text-3xl text-[#a26a18]">
                {pendingCount}
              </p>

            </div>

            <div className="rounded-2xl border border-[#dce2da] bg-white p-5">

              <p className="text-xs text-[#7a847e]">
                On the way
              </p>

              <p className="mt-2 font-serif text-3xl text-[#0d5639]">
                {onWayCount}
              </p>

            </div>

            <div className="rounded-2xl border border-[#dce2da] bg-white p-5">

              <p className="text-xs text-[#7a847e]">
                Cash collected
              </p>

              <p className="mt-2 font-serif text-3xl">
                ₹{totalCash}
              </p>

            </div>

          </div>


          {/* =================================================
              ACTIVE DELIVERY
          ================================================== */}

          {onWayCount > 0 && (

            <section className="mt-8 rounded-[28px] bg-[#0d5639] p-6 text-white md:p-8">

              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

                <div>

                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                    Active delivery
                  </p>

                  <h2 className="mt-2 font-serif text-3xl">
                    You're on the way.
                  </h2>

                  <p className="mt-2 text-sm text-white/65">
                    GPS tracking is currently active for
                    the customer.
                  </p>

                </div>

                <div className="flex items-center gap-3">

                  <div className="grid h-11 w-11 place-items-center rounded-full bg-white/10">

                    <Navigation size={19} />

                  </div>

                  <div>

                    <p className="text-[11px] text-white/45">
                      Tracking
                    </p>

                    <p className="text-sm font-semibold">
                      Active
                    </p>

                  </div>

                </div>

              </div>

            </section>

          )}


          {/* =================================================
              DELIVERY LIST
          ================================================== */}

          <section className="mt-10">

            <div className="flex items-end justify-between">

              <div>

                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a847e]">
                  Today's route
                </p>

                <h2 className="mt-2 font-serif text-3xl">
                  Deliveries
                </h2>

              </div>

              <p className="hidden text-xs text-[#7a847e] sm:block">
                {deliveredCount} completed
              </p>

            </div>


            <div className="mt-5 grid gap-4">

              {deliveries.map((delivery) => (

                <article
                  key={delivery.id}
                  className="rounded-[24px] border border-[#dce2da] bg-white p-5 md:p-6"
                >

                  <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">


                    {/* CUSTOMER */}

                    <div className="flex gap-4">

                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e7eee5]">

                        <UserRound
                          size={19}
                          className="text-[#0d5639]"
                        />

                      </div>

                      <div>

                        <div className="flex flex-wrap items-center gap-2">

                          <h3 className="font-semibold">
                            {delivery.customer}
                          </h3>

                          <span className="text-[10px] text-[#8a928c]">
                            {delivery.id}
                          </span>

                        </div>

                        <div className="mt-2 flex items-start gap-2 text-xs text-[#667069]">

                          <MapPin
                            size={14}
                            className="mt-0.5 shrink-0"
                          />

                          <span>
                            {delivery.address}
                          </span>

                        </div>

                      </div>

                    </div>


                    {/* DETAILS */}

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:min-w-[390px]">

                      <div className="rounded-xl bg-[#f5f7f1] p-3">

                        <p className="text-[10px] text-[#7a847e]">
                          Quantity
                        </p>

                        <p className="mt-1 text-sm font-semibold">
                          {delivery.quantity} L
                        </p>

                      </div>

                      <div className="rounded-xl bg-[#f5f7f1] p-3">

                        <p className="text-[10px] text-[#7a847e]">
                          Time
                        </p>

                        <p className="mt-1 text-xs font-semibold">
                          {delivery.time}
                        </p>

                      </div>

                      <div className="rounded-xl bg-[#f5f7f1] p-3">

                        <p className="text-[10px] text-[#7a847e]">
                          Amount
                        </p>

                        <p className="mt-1 text-sm font-semibold">
                          ₹{delivery.amount}
                        </p>

                      </div>

                    </div>


                    {/* STATUS */}

                    <div className="flex flex-wrap items-center gap-2">

                      <span
                        className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                          delivery.status ===
                          "Delivered"
                            ? "bg-[#e7eee5] text-[#0d5639]"
                            : delivery.status ===
                              "On the Way"
                            ? "bg-[#e9f0eb] text-[#0d5639]"
                            : "bg-[#f5efe2] text-[#91631f]"
                        }`}
                      >
                        {delivery.status}
                      </span>

                    </div>

                  </div>


                  {/* ACTIONS */}

                  {delivery.status !==
                    "Delivered" && (

                    <div className="mt-5 flex flex-col gap-2 border-t border-[#edf0eb] pt-5 sm:flex-row">

                      <button
                        onClick={() =>
                          window.open(
                            "https://www.google.com/maps",
                            "_blank"
                          )
                        }
                        className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#dce2da] bg-white text-sm font-semibold text-[#0d5639]"
                      >

                        <Navigation size={16} />

                        Navigate

                      </button>


                      <button
                        onClick={() =>
                          showMessage(
                            "Calling customer will be connected to the customer phone number."
                          )
                        }
                        className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#dce2da] bg-white text-sm font-semibold text-[#0d5639]"
                      >

                        <Phone size={16} />

                        Call Customer

                      </button>


                      {delivery.status ===
                        "Pending" ? (

                        <button
                          onClick={() =>
                            startDelivery(
                              delivery.id
                            )
                          }
                          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0d5639] text-sm font-semibold text-white"
                        >

                          <Truck size={16} />

                          Start Delivery

                        </button>

                      ) : (

                        <button
                          onClick={() =>
                            markDelivered(
                              delivery
                            )
                          }
                          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0d5639] text-sm font-semibold text-white"
                        >

                          <Check size={16} />

                          Mark Delivered

                        </button>

                      )}

                    </div>

                  )}

                </article>

              ))}

            </div>

          </section>


          {/* =================================================
              ROUTE MAP
          ================================================== */}

          <section className="mt-10 rounded-[28px] border border-[#dce2da] bg-white p-6 md:p-8">

            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

              <div>

                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a847e]">
                  Route
                </p>

                <h2 className="mt-2 font-serif text-3xl">
                  Today's delivery map
                </h2>

              </div>

              <div className="flex items-center gap-2 rounded-full bg-[#e7eee5] px-4 py-2 text-xs font-semibold text-[#0d5639]">

                <Navigation size={14} />

                GPS ready

              </div>

            </div>


            <div className="relative mt-6 h-[330px] overflow-hidden rounded-[22px] bg-[#e8eee5]">

              <div
                className="absolute inset-0 opacity-40"
                style={{
                  backgroundImage: `
                    linear-gradient(#cbd6c9 1px, transparent 1px),
                    linear-gradient(90deg, #cbd6c9 1px, transparent 1px)
                  `,
                  backgroundSize: "42px 42px",
                }}
              />

              {/* ROUTE */}

              <div className="absolute left-[15%] top-[55%] h-[3px] w-[65%] rotate-[-8deg] rounded-full bg-[#0d5639]/30" />


              {/* CURRENT POSITION */}

              <div className="absolute left-[18%] top-[45%]">

                <div className="grid h-12 w-12 place-items-center rounded-full border-4 border-white bg-[#0d5639] shadow-lg">

                  <Truck
                    size={18}
                    className="text-white"
                  />

                </div>

                <p className="mt-2 rounded-lg bg-white/90 px-3 py-1 text-[10px] font-semibold text-[#0d5639] shadow-sm">
                  You
                </p>

              </div>


              {/* CUSTOMER LOCATIONS */}

              {[
                ["35%", "50%", "1"],
                ["58%", "43%", "2"],
                ["76%", "58%", "3"],
              ].map(([left, top, number]) => (

                <div
                  key={number}
                  className="absolute"
                  style={{
                    left,
                    top,
                  }}
                >

                  <div className="grid h-10 w-10 place-items-center rounded-full border-4 border-white bg-[#65786d] shadow-md">

                    <MapPin
                      size={15}
                      className="text-white"
                    />

                  </div>

                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[9px] font-bold text-white">
                    {number}
                  </span>

                </div>

              ))}


              <div className="absolute bottom-4 left-4 rounded-xl bg-white/90 px-4 py-3 shadow-sm">

                <p className="text-xs font-semibold text-[#0d5639]">
                  Live location
                </p>

                <p className="mt-1 text-[11px] text-[#667069]">
                  Tracking activates when a delivery starts.
                </p>

              </div>

            </div>

          </section>

        </div>

      </section>


      {/* =====================================================
          CASH MODAL
      ====================================================== */}

      {selectedDelivery && (

        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 backdrop-blur-sm md:items-center md:p-6">

          <div className="w-full max-w-[480px] rounded-t-[28px] bg-[#faf8f2] p-6 shadow-2xl md:rounded-[28px] md:p-8">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#0d5639]">
                  Complete delivery
                </p>

                <h2 className="mt-2 font-serif text-3xl">
                  Cash collected
                </h2>

              </div>

              <button
                onClick={() =>
                  setSelectedDelivery(null)
                }
                className="grid h-10 w-10 place-items-center rounded-xl border border-[#dce2da] bg-white"
              >
                ×
              </button>

            </div>


            <div className="mt-7 rounded-2xl border border-[#dce2da] bg-white p-5">

              <div className="flex justify-between">

                <div>

                  <p className="text-xs text-[#7a847e]">
                    Customer
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {selectedDelivery.customer}
                  </p>

                </div>

                <div className="text-right">

                  <p className="text-xs text-[#7a847e]">
                    Expected
                  </p>

                  <p className="mt-1 font-serif text-2xl">
                    ₹{selectedDelivery.amount}
                  </p>

                </div>

              </div>

            </div>


            <label className="mt-7 block text-xs font-semibold">

              Amount collected

              <div className="mt-2 flex h-14 items-center rounded-xl border border-[#dce2da] bg-white px-4">

                <span className="mr-2 text-[#667069]">
                  ₹
                </span>

                <input
                  value={cashAmount}
                  onChange={(event) =>
                    setCashAmount(
                      event.target.value
                        .replace(/\D/g, "")
                    )
                  }
                  inputMode="numeric"
                  placeholder={String(
                    selectedDelivery.amount
                  )}
                  className="w-full bg-transparent text-lg outline-none"
                />

              </div>

            </label>


            <button
              onClick={confirmDelivered}
              className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#0d5639] text-sm font-semibold text-white"
            >

              <Check size={17} />

              Confirm Delivered

            </button>

            <p className="mt-3 text-center text-[11px] text-[#7a847e]">
              Confirm only after the milk has been handed over.
            </p>

          </div>

        </div>

      )}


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