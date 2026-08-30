import React, { useState } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  Pause,
  Pencil,
  Play,
  SkipForward,
  X,
} from "lucide-react";

interface SubscriptionCardProps {
  initialQuantity: number;
  initialDeliverySlot: string;
  milkPrice: number;
}

export default function SubscriptionCard({
  initialQuantity,
  initialDeliverySlot,
  milkPrice,
}: SubscriptionCardProps) {
  const [quantity, setQuantity] =
    useState(initialQuantity);

  const [deliverySlot, setDeliverySlot] =
    useState(initialDeliverySlot);

  const [active, setActive] =
    useState(true);

  const [skipped, setSkipped] =
    useState(false);

  const [editing, setEditing] =
    useState(false);

  const total = quantity * milkPrice;

  const slots = [
    "6:00 – 7:00 AM",
    "7:00 – 8:00 AM",
    "8:00 – 9:00 AM",
    "9:00 – 10:00 AM",
    "10:00 – 11:00 AM",
  ];

  const increaseQuantity = () => {
    setQuantity((value) => value + 0.5);
  };

  const decreaseQuantity = () => {
    setQuantity((value) =>
      Math.max(0.5, value - 0.5)
    );
  };

  return (
    <section className="rounded-[28px] border border-[#dce2da] bg-white p-6 md:p-8">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">

        <div>

          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7a847e]">
            Daily subscription
          </p>

          <h2 className="mt-2 font-serif text-3xl">
            Want milk every day?
          </h2>

          <p className="mt-2 text-sm text-[#667069]">
            Your regular buffalo milk delivery.
          </p>

        </div>

        <div
          className={`flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
            active
              ? "bg-[#e7eee5] text-[#0d5639]"
              : "bg-[#f1f2ef] text-[#737b76]"
          }`}
        >

          <span
            className={`h-2 w-2 rounded-full ${
              active
                ? "bg-[#0d5639]"
                : "bg-[#8b918d]"
            }`}
          />

          {active ? "Active" : "Paused"}

        </div>

      </div>

      {/* SUBSCRIPTION DETAILS */}

      <div className="mt-8 grid gap-3 sm:grid-cols-3">

        <div className="rounded-2xl bg-[#f5f7f1] p-4">

          <p className="text-xs text-[#7a847e]">
            Daily quantity
          </p>

          <p className="mt-1 font-serif text-2xl">
            {quantity} L
          </p>

        </div>

        <div className="rounded-2xl bg-[#f5f7f1] p-4">

          <p className="text-xs text-[#7a847e]">
            Delivery time
          </p>

          <p className="mt-2 text-sm font-semibold">
            {deliverySlot}
          </p>

        </div>

        <div className="rounded-2xl bg-[#f5f7f1] p-4">

          <p className="text-xs text-[#7a847e]">
            Daily milk total
          </p>

          <p className="mt-1 font-serif text-2xl">
            ₹{total}
          </p>

        </div>

      </div>

      {/* SKIPPED MESSAGE */}

      {skipped && (

        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#f4f6f1] p-4">

          <div className="grid h-9 w-9 place-items-center rounded-full bg-[#e2eadf]">

            <SkipForward
              size={16}
              className="text-[#0d5639]"
            />

          </div>

          <div>

            <p className="text-sm font-semibold">
              Tomorrow's delivery skipped
            </p>

            <p className="mt-1 text-xs text-[#7a847e]">
              Your subscription resumes the day after tomorrow.
            </p>

          </div>

        </div>

      )}

      {/* ACTIONS */}

      <div className="mt-7 grid gap-3 sm:grid-cols-2">

        <button
          onClick={() => setEditing((value) => !value)}
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#dce2da] bg-white text-sm font-semibold text-[#0d5639]"
        >

          <Pencil size={16} />

          {editing ? "Close Edit" : "Edit Subscription"}

        </button>

        <button
          onClick={() => {
            setSkipped((value) => !value);
          }}
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#dce2da] bg-white text-sm font-semibold text-[#0d5639]"
        >

          <SkipForward size={16} />

          {skipped
            ? "Undo Skip"
            : "Skip Tomorrow"}

        </button>

        <button
          onClick={() =>
            setActive((value) => !value)
          }
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#0d5639] text-sm font-semibold text-white"
        >

          {active ? (
            <Pause size={16} />
          ) : (
            <Play size={16} />
          )}

          {active ? "Pause" : "Resume"}

        </button>

        <button
          onClick={() => {
            setActive(false);
            setSkipped(false);
          }}
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white text-sm font-semibold text-red-700"
        >

          <X size={16} />

          Cancel Subscription

        </button>

      </div>

      {/* EDIT PANEL */}

      {editing && (

        <div className="mt-6 rounded-2xl border border-[#dce2da] bg-[#faf8f2] p-5">

          <div className="flex items-center gap-2">

            <CalendarDays
              size={17}
              className="text-[#0d5639]"
            />

            <h3 className="text-sm font-semibold">
              Edit your daily delivery
            </h3>

          </div>

          {/* QUANTITY */}

          <div className="mt-5">

            <p className="text-xs font-semibold text-[#46504a]">
              Quantity
            </p>

            <div className="mt-2 flex h-14 items-center justify-between rounded-xl border border-[#dce2da] bg-white px-2">

              <button
                onClick={decreaseQuantity}
                disabled={quantity <= 0.5}
                className="grid h-10 w-10 place-items-center rounded-lg bg-[#f1f3ed] text-[#0d5639] disabled:opacity-40"
              >

                <span className="text-lg">
                  −
                </span>

              </button>

              <span className="font-serif text-xl">
                {quantity} L
              </span>

              <button
                onClick={increaseQuantity}
                className="grid h-10 w-10 place-items-center rounded-lg bg-[#e7eee5] text-[#0d5639]"
              >

                <span className="text-lg">
                  +
                </span>

              </button>

            </div>

          </div>

          {/* TIME */}

          <div className="mt-5">

            <div className="flex items-center gap-2">

              <Clock3
                size={15}
                className="text-[#0d5639]"
              />

              <p className="text-xs font-semibold">
                Delivery time
              </p>

            </div>

            <div className="mt-2 grid gap-2 sm:grid-cols-2">

              {slots.map((slot) => {

                const selected =
                  deliverySlot === slot;

                return (

                  <button
                    key={slot}
                    onClick={() =>
                      setDeliverySlot(slot)
                    }
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-medium ${
                      selected
                        ? "border-[#0d5639] bg-[#0d5639] text-white"
                        : "border-[#dce2da] bg-white text-[#46504a]"
                    }`}
                  >

                    {slot}

                    {selected && (
                      <Check size={14} />
                    )}

                  </button>

                );

              })}

            </div>

          </div>

          <div className="mt-5 rounded-xl bg-[#e7eee5] px-4 py-3 text-xs text-[#0d5639]">

            Changes will apply to future daily deliveries.

          </div>

        </div>

      )}

    </section>
  );
}