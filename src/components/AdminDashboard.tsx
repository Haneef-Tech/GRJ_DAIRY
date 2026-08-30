import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Check,
  ChevronDown,
  
  IndianRupee,
  MapPin,
  Package,
 

  Search,
  Settings,
  Truck,
  UserRound,
  Users,
  X,
} from "lucide-react";

type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Preparing"
  | "On the Way"
  | "Delivered";

interface Order {
  id: string;
  customer: string;
  phone: string;
  quantity: number;
  amount: number;
  slot: string;
  address: string;
  status: OrderStatus;
  deliveryBoy: string;
}

interface DeliveryBoy {
  id: string;
  name: string;
  phone: string;
  status: "Available" | "On Delivery" | "Offline";
  deliveries: number;
}

const initialOrders: Order[] = [
  {
    id: "GRJ-1001",
    customer: "Customer 1",
    phone: "XXXXXXXXXX",
    quantity: 2,
    amount: 160,
    slot: "7:00 – 8:00 AM",
    address: "Customer delivery address",
    status: "Confirmed",
    deliveryBoy: "Not Assigned",
  },
  {
    id: "GRJ-1002",
    customer: "Customer 2",
    phone: "XXXXXXXXXX",
    quantity: 1,
    amount: 80,
    slot: "8:00 – 9:00 AM",
    address: "Customer delivery address",
    status: "Pending",
    deliveryBoy: "Not Assigned",
  },
  {
    id: "GRJ-1003",
    customer: "Customer 3",
    phone: "XXXXXXXXXX",
    quantity: 1.5,
    amount: 120,
    slot: "9:00 – 10:00 AM",
    address: "Customer delivery address",
    status: "On the Way",
    deliveryBoy: "Delivery Boy 1",
  },
  {
    id: "GRJ-1004",
    customer: "Customer 4",
    phone: "XXXXXXXXXX",
    quantity: 3,
    amount: 240,
    slot: "10:00 – 11:00 AM",
    address: "Customer delivery address",
    status: "Delivered",
    deliveryBoy: "Delivery Boy 2",
  },
];

const initialDeliveryBoys: DeliveryBoy[] = [
  {
    id: "DB-001",
    name: "Delivery Boy 1",
    phone: "XXXXXXXXXX",
    status: "On Delivery",
    deliveries: 8,
  },
  {
    id: "DB-002",
    name: "Delivery Boy 2",
    phone: "XXXXXXXXXX",
    status: "Available",
    deliveries: 6,
  },
];

const statuses: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Preparing",
  "On the Way",
  "Delivered",
];

export default function AdminDashboard() {
  const [orders, setOrders] =
    useState<Order[]>(initialOrders);

  const [deliveryBoys] =
    useState<DeliveryBoy[]>(initialDeliveryBoys);

  const [activeSection, setActiveSection] =
    useState("Overview");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<"All" | OrderStatus>("All");

  const [milkPrice, setMilkPrice] =
    useState(80);

  const [serviceRadius, setServiceRadius] =
    useState(15);

  

  const [message, setMessage] =
    useState("");

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const [selectedDeliveryBoy, setSelectedDeliveryBoy] =
    useState("Not Assigned");

  const [mobileSidebar, setMobileSidebar] =
    useState(false);

  const showMessage = (text: string) => {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.id
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        order.customer
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        order.phone.includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  

  const activeOrders = orders.filter(
    (order) =>
      order.status === "Preparing" ||
      order.status === "On the Way"
  ).length;

  
  const totalSales = orders
    .filter((order) => order.status === "Delivered")
    .reduce(
      (total, order) => total + order.amount,
      0
    );

  const totalLitres = orders.reduce(
    (total, order) => total + order.quantity,
    0
  );

  const updateOrderStatus = (
    orderId: string,
    status: OrderStatus
  ) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status,
            }
          : order
      )
    );

    showMessage(
      `Order ${orderId} updated to ${status}.`
    );
  };

  const assignDeliveryBoy = () => {
    if (!selectedOrder) return;

    setOrders((current) =>
      current.map((order) =>
        order.id === selectedOrder.id
          ? {
              ...order,
              deliveryBoy: selectedDeliveryBoy,
            }
          : order
      )
    );

    setSelectedOrder(null);

    showMessage(
      "Delivery boy assigned successfully."
    );
  };

  const navigation = [
    {
      name: "Overview",
      icon: BarChart3,
    },
    {
      name: "Orders",
      icon: Package,
    },
    {
      name: "Customers",
      icon: Users,
    },
    {
      name: "Delivery Boys",
      icon: Truck,
    },
    {
      name: "Settings",
      icon: Settings,
    },
  ];

  return (
    <main className="min-h-screen bg-[#f4f6f1] text-[#171b18]">

      {/* HEADER */}

      <header className="sticky top-0 z-50 border-b border-black/[0.06] bg-white/90 backdrop-blur-xl">

        <div className="flex h-[72px] items-center justify-between px-5 md:px-8">

          <div className="flex items-center gap-4">

            <button
              onClick={() =>
                setMobileSidebar(
                  (value) => !value
                )
              }
              className="grid h-10 w-10 place-items-center rounded-xl border border-[#dce2da] bg-white lg:hidden"
            >
              {mobileSidebar ? (
                <X size={19} />
              ) : (
                <BarChart3 size={19} />
              )}
            </button>

            <div>

              <div className="font-serif text-[28px] font-bold tracking-[-0.08em] text-[#0d5639]">
                GRJ
              </div>

              <div className="text-[7px] font-semibold tracking-[0.42em] text-[#667069]">
                DAIRY
              </div>

            </div>

          </div>

          <div className="flex items-center gap-3">

            <div className="hidden text-right sm:block">

              <p className="text-[10px] text-[#7a847e]">
                Administrator
              </p>

              <p className="text-sm font-semibold">
                GRJ Dairy Admin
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


      <div className="flex">

        {/* SIDEBAR */}

        <aside
          className={`fixed inset-y-[72px] left-0 z-40 w-[260px] border-r border-black/[0.06] bg-white transition-transform lg:sticky lg:top-[72px] lg:block lg:h-[calc(100vh-72px)] lg:translate-x-0 ${
            mobileSidebar
              ? "translate-x-0"
              : "-translate-x-full"
          }`}
        >

          <div className="p-5">

            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a928c]">
              Management
            </p>

            <nav className="grid gap-1">

              {navigation.map((item) => {

                const Icon = item.icon;

                const active =
                  activeSection === item.name;

                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      setActiveSection(
                        item.name
                      );
                      setMobileSidebar(false);
                    }}
                    className={`flex h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${
                      active
                        ? "bg-[#0d5639] text-white"
                        : "text-[#59625c] hover:bg-[#f3f5ef]"
                    }`}
                  >

                    <Icon size={17} />

                    {item.name}

                  </button>
                );
              })}

            </nav>

          </div>

          <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-[#f3f5ef] p-4">

            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#7a847e]">
              Service radius
            </p>

            <p className="mt-1 font-serif text-2xl text-[#0d5639]">
              {serviceRadius} KM
            </p>

            <p className="mt-1 text-[11px] text-[#7a847e]">
              Customer delivery area
            </p>

          </div>

        </aside>


        {/* MAIN */}

        <section className="min-w-0 flex-1 px-5 py-8 md:px-8">

          <div className="mx-auto max-w-[1400px]">

            {/* TITLE */}

            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

              <div>

                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#0d5639]">
                  Admin control center
                </p>

                <h1 className="mt-3 font-serif text-[40px] tracking-[-0.04em] md:text-[52px]">
                  {activeSection}
                </h1>

                <p className="mt-2 text-sm text-[#667069]">
                  Manage GRJ Dairy operations from one place.
                </p>

              </div>

              <div className="rounded-full bg-[#e7eee5] px-4 py-2 text-xs font-semibold text-[#0d5639]">
                System operational
              </div>

            </div>


            {/* OVERVIEW */}

            {activeSection === "Overview" && (

              <div className="mt-8">

                {/* KPI */}

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

                  <div className="rounded-2xl border border-[#dce2da] bg-white p-5">

                    <div className="flex items-center justify-between">

                      <p className="text-xs text-[#7a847e]">
                        Today's sales
                      </p>

                      <IndianRupee
                        size={17}
                        className="text-[#0d5639]"
                      />

                    </div>

                    <p className="mt-3 font-serif text-3xl">
                      ₹{totalSales}
                    </p>

                  </div>


                  <div className="rounded-2xl border border-[#dce2da] bg-white p-5">

                    <div className="flex items-center justify-between">

                      <p className="text-xs text-[#7a847e]">
                        Total orders
                      </p>

                      <Package
                        size={17}
                        className="text-[#0d5639]"
                      />

                    </div>

                    <p className="mt-3 font-serif text-3xl">
                      {orders.length}
                    </p>

                  </div>


                  <div className="rounded-2xl border border-[#dce2da] bg-white p-5">

                    <div className="flex items-center justify-between">

                      <p className="text-xs text-[#7a847e]">
                        Active deliveries
                      </p>

                      <Truck
                        size={17}
                        className="text-[#0d5639]"
                      />

                    </div>

                    <p className="mt-3 font-serif text-3xl">
                      {activeOrders}
                    </p>

                  </div>


                  <div className="rounded-2xl border border-[#dce2da] bg-white p-5">

                    <div className="flex items-center justify-between">

                      <p className="text-xs text-[#7a847e]">
                        Milk volume
                      </p>

                      <BarChart3
                        size={17}
                        className="text-[#0d5639]"
                      />

                    </div>

                    <p className="mt-3 font-serif text-3xl">
                      {totalLitres} L
                    </p>

                  </div>

                </div>


                {/* OPERATIONS */}

                <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">

                  <div className="rounded-[26px] border border-[#dce2da] bg-white p-6">

                    <div className="flex items-center justify-between">

                      <div>

                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a847e]">
                          Operations
                        </p>

                        <h2 className="mt-2 font-serif text-2xl">
                          Today's orders
                        </h2>

                      </div>

                      <button
                        onClick={() =>
                          setActiveSection(
                            "Orders"
                          )
                        }
                        className="text-xs font-semibold text-[#0d5639]"
                      >
                        View all
                      </button>

                    </div>


                    <div className="mt-5 grid gap-3">

                      {orders.slice(0, 4).map(
                        (order) => (

                          <div
                            key={order.id}
                            className="flex flex-col justify-between gap-4 rounded-2xl bg-[#f6f8f3] p-4 sm:flex-row sm:items-center"
                          >

                            <div>

                              <div className="flex items-center gap-2">

                                <p className="text-sm font-semibold">
                                  {order.customer}
                                </p>

                                <span className="text-[10px] text-[#8a928c]">
                                  {order.id}
                                </span>

                              </div>

                              <p className="mt-1 text-xs text-[#7a847e]">
                                {order.quantity} L ·{" "}
                                {order.slot}
                              </p>

                            </div>

                            <div className="flex items-center gap-3">

                              <p className="font-semibold">
                                ₹{order.amount}
                              </p>

                              <span className="rounded-full bg-white px-3 py-1 text-[10px] font-semibold text-[#0d5639]">
                                {order.status}
                              </span>

                            </div>

                          </div>

                        )
                      )}

                    </div>

                  </div>


                  {/* DELIVERY */}

                  <div className="rounded-[26px] bg-[#0d5639] p-6 text-white">

                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
                      Delivery team
                    </p>

                    <h2 className="mt-2 font-serif text-2xl">
                      Delivery boys
                    </h2>

                    <div className="mt-6 space-y-3">

                      {deliveryBoys.map(
                        (boy) => (

                          <div
                            key={boy.id}
                            className="rounded-2xl bg-white/10 p-4"
                          >

                            <div className="flex items-center justify-between">

                              <div className="flex items-center gap-3">

                                <div className="grid h-9 w-9 place-items-center rounded-full bg-white/10">

                                  <Truck
                                    size={16}
                                  />

                                </div>

                                <div>

                                  <p className="text-sm font-semibold">
                                    {boy.name}
                                  </p>

                                  <p className="text-[10px] text-white/45">
                                    {boy.deliveries} deliveries
                                  </p>

                                </div>

                              </div>

                              <span className="text-[10px] font-semibold">
                                {boy.status}
                              </span>

                            </div>

                          </div>

                        )
                      )}

                    </div>

                  </div>

                </div>

              </div>

            )}


            {/* ORDERS */}

            {activeSection === "Orders" && (

              <div className="mt-8">

                <div className="flex flex-col gap-3 md:flex-row">

                  <div className="flex h-12 flex-1 items-center rounded-xl border border-[#dce2da] bg-white px-4">

                    <Search
                      size={17}
                      className="mr-3 text-[#8a928c]"
                    />

                    <input
                      value={search}
                      onChange={(event) =>
                        setSearch(
                          event.target.value
                        )
                      }
                      placeholder="Search orders or customers..."
                      className="w-full bg-transparent text-sm outline-none"
                    />

                  </div>


                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(
                        event.target.value as
                          | "All"
                          | OrderStatus
                      )
                    }
                    className="h-12 rounded-xl border border-[#dce2da] bg-white px-4 text-sm outline-none"
                  >

                    <option value="All">
                      All statuses
                    </option>

                    {statuses.map(
                      (status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status}
                        </option>
                      )
                    )}

                  </select>

                </div>


                <div className="mt-5 overflow-hidden rounded-[24px] border border-[#dce2da] bg-white">

                  <div className="hidden border-b border-[#edf0eb] px-5 py-4 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8a928c] md:grid md:grid-cols-[1.2fr_0.7fr_0.8fr_1fr_1fr] md:gap-4">

                    <span>Customer</span>
                    <span>Quantity</span>
                    <span>Amount</span>
                    <span>Status</span>
                    <span>Delivery</span>

                  </div>


                  {filteredOrders.map(
                    (order) => (

                      <div
                        key={order.id}
                        className="border-b border-[#edf0eb] p-5 last:border-0"
                      >

                        <div className="grid gap-4 md:grid-cols-[1.2fr_0.7fr_0.8fr_1fr_1fr] md:items-center">

                          <div>

                            <p className="text-sm font-semibold">
                              {order.customer}
                            </p>

                            <p className="mt-1 text-[11px] text-[#8a928c]">
                              {order.id} ·{" "}
                              {order.phone}
                            </p>

                            <p className="mt-2 flex items-start gap-1 text-xs text-[#667069]">

                              <MapPin
                                size={12}
                                className="mt-0.5"
                              />

                              {order.address}

                            </p>

                          </div>


                          <div className="text-sm">
                            {order.quantity} L
                          </div>


                          <div className="font-semibold">
                            ₹{order.amount}
                          </div>


                          <div>

                            <select
                              value={order.status}
                              onChange={(event) =>
                                updateOrderStatus(
                                  order.id,
                                  event.target
                                    .value as OrderStatus
                                )
                              }
                              className="rounded-xl border border-[#dce2da] bg-[#f6f8f3] px-3 py-2 text-xs font-semibold outline-none"
                            >

                              {statuses.map(
                                (status) => (

                                  <option
                                    key={status}
                                    value={status}
                                  >
                                    {status}
                                  </option>

                                )
                              )}

                            </select>

                          </div>


                          <div>

                            <button
                              onClick={() => {

                                setSelectedOrder(
                                  order
                                );

                                setSelectedDeliveryBoy(
                                  order.deliveryBoy
                                );

                              }}
                              className="flex items-center gap-2 rounded-xl border border-[#dce2da] bg-white px-3 py-2 text-xs font-semibold text-[#0d5639]"
                            >

                              <Truck size={14} />

                              {order.deliveryBoy ===
                              "Not Assigned"
                                ? "Assign"
                                : order.deliveryBoy}

                            </button>

                          </div>

                        </div>

                      </div>

                    )
                  )}

                </div>

              </div>

            )}


            {/* CUSTOMERS */}

            {activeSection === "Customers" && (

              <div className="mt-8">

                <div className="rounded-[26px] border border-[#dce2da] bg-white p-6">

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a847e]">
                        Customer management
                      </p>

                      <h2 className="mt-2 font-serif text-2xl">
                        Registered customers
                      </h2>

                    </div>

                    <Users
                      size={22}
                      className="text-[#0d5639]"
                    />

                  </div>


                  <div className="mt-6 overflow-x-auto">

                    <table className="w-full min-w-[650px] text-left">

                      <thead>

                        <tr className="border-b border-[#edf0eb] text-[10px] uppercase tracking-[0.15em] text-[#8a928c]">

                          <th className="pb-4">
                            Customer
                          </th>

                          <th className="pb-4">
                            Phone
                          </th>

                          <th className="pb-4">
                            Orders
                          </th>

                          <th className="pb-4">
                            Total
                          </th>

                          <th className="pb-4">
                            Status
                          </th>

                        </tr>

                      </thead>


                      <tbody>

                        {orders.map(
                          (order) => (

                            <tr
                              key={order.id}
                              className="border-b border-[#f0f2ee]"
                            >

                              <td className="py-4">

                                <p className="text-sm font-semibold">
                                  {order.customer}
                                </p>

                              </td>

                              <td className="py-4 text-sm text-[#667069]">
                                {order.phone}
                              </td>

                              <td className="py-4 text-sm">
                                1
                              </td>

                              <td className="py-4 text-sm font-semibold">
                                ₹{order.amount}
                              </td>

                              <td className="py-4">

                                <span className="rounded-full bg-[#e7eee5] px-3 py-1 text-[10px] font-semibold text-[#0d5639]">
                                  Active
                                </span>

                              </td>

                            </tr>

                          )
                        )}

                      </tbody>

                    </table>

                  </div>

                </div>

              </div>

            )}


            {/* DELIVERY BOYS */}

            {activeSection === "Delivery Boys" && (

              <div className="mt-8">

                <div className="grid gap-4 md:grid-cols-2">

                  {deliveryBoys.map(
                    (boy) => (

                      <div
                        key={boy.id}
                        className="rounded-[24px] border border-[#dce2da] bg-white p-6"
                      >

                        <div className="flex items-start justify-between">

                          <div className="flex gap-4">

                            <div className="grid h-12 w-12 place-items-center rounded-full bg-[#e7eee5]">

                              <Truck
                                size={19}
                                className="text-[#0d5639]"
                              />

                            </div>

                            <div>

                              <h3 className="font-semibold">
                                {boy.name}
                              </h3>

                              <p className="mt-1 text-xs text-[#7a847e]">
                                {boy.phone}
                              </p>

                            </div>

                          </div>

                          <span className="rounded-full bg-[#e7eee5] px-3 py-1 text-[10px] font-semibold text-[#0d5639]">
                            {boy.status}
                          </span>

                        </div>


                        <div className="mt-7 grid grid-cols-2 gap-3">

                          <div className="rounded-xl bg-[#f5f7f1] p-4">

                            <p className="text-[10px] text-[#7a847e]">
                              Today's deliveries
                            </p>

                            <p className="mt-1 font-serif text-2xl">
                              {boy.deliveries}
                            </p>

                          </div>


                          <div className="rounded-xl bg-[#f5f7f1] p-4">

                            <p className="text-[10px] text-[#7a847e]">
                              Current status
                            </p>

                            <p className="mt-2 text-sm font-semibold text-[#0d5639]">
                              {boy.status}
                            </p>

                          </div>

                        </div>

                      </div>

                    )
                  )}

                </div>

              </div>

            )}


            {/* SETTINGS */}

{activeSection === "Settings" && (
  <div className="mt-8 grid gap-6 xl:grid-cols-2">

    {/* BUSINESS SETTINGS */}

    <div className="rounded-[26px] border border-[#dce2da] bg-white p-6">

      <div className="flex items-start justify-between">

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a847e]">
            Business configuration
          </p>

          <h2 className="mt-2 font-serif text-3xl">
            Dairy Settings
          </h2>

          <p className="mt-2 text-sm text-[#667069]">
            Control the information displayed to customers.
          </p>
        </div>

        <Settings
          size={21}
          className="text-[#0d5639]"
        />

      </div>


      {/* MILK PRICE */}

      <div className="mt-8">

        <label className="text-xs font-semibold">
          Buffalo Milk Price
        </label>

        <div className="mt-2 flex h-14 items-center rounded-xl border border-[#dce2da] bg-[#fafbf8] px-4">

          <span className="mr-2 text-[#667069]">
            ₹
          </span>

          <input
            value={milkPrice}
            onChange={(event) =>
              setMilkPrice(
                Number(event.target.value)
              )
            }
            type="number"
            min="1"
            className="w-full bg-transparent text-sm outline-none"
          />

          <span className="text-xs text-[#7a847e]">
            / litre
          </span>

        </div>

      </div>


      {/* SERVICE RADIUS */}

      <div className="mt-6">

        <div className="flex items-center justify-between">

          <label className="text-xs font-semibold">
            Delivery Radius
          </label>

          <span className="font-semibold text-[#0d5639]">
            {serviceRadius} KM
          </span>

        </div>


        <input
          type="range"
          min="1"
          max="50"
          value={serviceRadius}
          onChange={(event) =>
            setServiceRadius(
              Number(event.target.value)
            )
          }
          className="mt-4 w-full accent-[#0d5639]"
        />


        <div className="mt-2 flex justify-between text-[10px] text-[#8a928c]">
          <span>1 KM</span>
          <span>25 KM</span>
          <span>50 KM</span>
        </div>

      </div>


      {/* DAIRY ADDRESS */}

      <div className="mt-6">

        <label className="text-xs font-semibold">
          Dairy Location
        </label>

        <input
          type="text"
          defaultValue="GRJ Dairy"
          placeholder="Enter dairy name"
          className="mt-2 h-14 w-full rounded-xl border border-[#dce2da] bg-[#fafbf8] px-4 text-sm outline-none focus:border-[#0d5639]"
        />

      </div>


      {/* ADDRESS */}

      <div className="mt-4">

        <label className="text-xs font-semibold">
          Dairy Address
        </label>

        <textarea
          defaultValue="GRJ Dairy Delivery Center"
          placeholder="Enter complete dairy address"
          rows={3}
          className="mt-2 w-full resize-none rounded-xl border border-[#dce2da] bg-[#fafbf8] px-4 py-3 text-sm outline-none focus:border-[#0d5639]"
        />

      </div>


      {/* LOCATION */}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">

        <div>

          <label className="text-xs font-semibold">
            Latitude
          </label>

          <input
            type="text"
            placeholder="14.xxxxxx"
            className="mt-2 h-12 w-full rounded-xl border border-[#dce2da] bg-[#fafbf8] px-4 text-sm outline-none"
          />

        </div>


        <div>

          <label className="text-xs font-semibold">
            Longitude
          </label>

          <input
            type="text"
            placeholder="78.xxxxxx"
            className="mt-2 h-12 w-full rounded-xl border border-[#dce2da] bg-[#fafbf8] px-4 text-sm outline-none"
          />

        </div>

      </div>


      {/* LOCATION BUTTON */}

      <button
        onClick={() =>
          showMessage(
            "Location selection will be connected to Google Maps later."
          )
        }
        className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#cfd8cf] bg-white text-sm font-semibold text-[#0d5639]"
      >

        <MapPin size={16} />

        Use Current Location

      </button>


      {/* SAVE */}

      <button
        onClick={() => {
          showMessage(
            "Dairy settings saved locally."
          );
        }}
        className="mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#0d5639] text-sm font-semibold text-white"
      >

        <Check size={17} />

        Save Dairy Settings

      </button>

    </div>


    {/* CUSTOMER PREVIEW */}

    <div className="rounded-[26px] border border-[#dce2da] bg-white p-6">

      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7a847e]">
        Customer preview
      </p>

      <h2 className="mt-2 font-serif text-3xl">
        What customers see
      </h2>

      <p className="mt-2 text-sm text-[#667069]">
        This preview uses the current frontend settings.
      </p>


      {/* PREVIEW CARD */}

      <div className="mt-7 overflow-hidden rounded-[24px] border border-[#dce2da]">

        <div className="relative h-[270px] overflow-hidden bg-[#e7eee5]">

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


          {/* RADIUS */}

          <div
            className="absolute left-1/2 top-1/2 rounded-full border-2 border-[#0d5639]/25 bg-[#0d5639]/10"
            style={{
              width: `${Math.min(
                serviceRadius * 12,
                220
              )}px`,
              height: `${Math.min(
                serviceRadius * 12,
                220
              )}px`,
              transform:
                "translate(-50%, -50%)",
            }}
          />


          {/* DAIRY PIN */}

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">

            <div className="grid h-12 w-12 place-items-center rounded-full border-4 border-white bg-[#0d5639] shadow-lg">

              <MapPin
                size={20}
                className="text-white"
              />

            </div>

          </div>


          <div className="absolute left-5 top-5 rounded-xl bg-white/90 px-4 py-3 shadow-sm">

            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#7a847e]">
              Dairy
            </p>

            <p className="mt-1 text-sm font-semibold text-[#0d5639]">
              GRJ Dairy
            </p>

          </div>


          <div className="absolute bottom-5 right-5 rounded-full bg-white/90 px-4 py-2 text-[11px] font-semibold text-[#0d5639]">
            {serviceRadius} KM radius
          </div>

        </div>


        {/* PREVIEW INFORMATION */}

        <div className="p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-[10px] uppercase tracking-[0.15em] text-[#8a928c]">
                Customer website
              </p>

              <p className="mt-1 text-sm font-semibold">
                Fresh Buffalo Milk
              </p>

            </div>

            <p className="font-serif text-2xl text-[#0d5639]">
              ₹{milkPrice}/L
            </p>

          </div>


          <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#eaf3e8] px-4 py-3">

            <MapPin
              size={15}
              className="text-[#0d5639]"
            />

            <span className="text-xs font-semibold text-[#0d5639]">
              Available within {serviceRadius} KM
            </span>

          </div>

        </div>

      </div>


      {/* CURRENT SETTINGS */}

      <div className="mt-6 space-y-3">

        <div className="flex items-center justify-between rounded-xl bg-[#f5f7f1] p-4">

          <span className="text-sm text-[#667069]">
            Milk price
          </span>

          <strong>
            ₹{milkPrice}/L
          </strong>

        </div>


        <div className="flex items-center justify-between rounded-xl bg-[#f5f7f1] p-4">

          <span className="text-sm text-[#667069]">
            Delivery radius
          </span>

          <strong>
            {serviceRadius} KM
          </strong>

        </div>


        <div className="flex items-center justify-between rounded-xl bg-[#f5f7f1] p-4">

          <span className="text-sm text-[#667069]">
            Payment
          </span>

          <strong className="text-[#0d5639]">
            Cash on Delivery
          </strong>

        </div>

      </div>

    </div>

  </div>
)}

          </div>

        </section>

      </div>


      {/* ASSIGN DELIVERY MODAL */}

      {selectedOrder && (

        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm md:items-center md:p-6">

          <div className="w-full max-w-[480px] rounded-t-[28px] bg-[#faf8f2] p-6 md:rounded-[28px]">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0d5639]">
                  Assignment
                </p>

                <h2 className="mt-2 font-serif text-3xl">
                  Assign delivery
                </h2>

              </div>

              <button
                onClick={() =>
                  setSelectedOrder(null)
                }
                className="grid h-10 w-10 place-items-center rounded-xl border border-[#dce2da] bg-white"
              >
                <X size={17} />
              </button>

            </div>


            <div className="mt-7 rounded-2xl border border-[#dce2da] bg-white p-5">

              <p className="text-xs text-[#7a847e]">
                Order
              </p>

              <p className="mt-1 font-semibold">
                {selectedOrder.id}
              </p>

              <p className="mt-1 text-xs text-[#667069]">
                {selectedOrder.customer} ·{" "}
                {selectedOrder.quantity} L
              </p>

            </div>


            <label className="mt-6 block text-xs font-semibold">

              Delivery boy

              <div className="relative mt-2">

                <select
                  value={selectedDeliveryBoy}
                  onChange={(event) =>
                    setSelectedDeliveryBoy(
                      event.target.value
                    )
                  }
                  className="h-14 w-full appearance-none rounded-xl border border-[#dce2da] bg-white px-4 text-sm outline-none"
                >

                  <option>
                    Not Assigned
                  </option>

                  {deliveryBoys.map(
                    (boy) => (
                      <option
                        key={boy.id}
                        value={boy.name}
                      >
                        {boy.name} —{" "}
                        {boy.status}
                      </option>
                    )
                  )}

                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#667069]"
                />

              </div>

            </label>


            <button
              onClick={assignDeliveryBoy}
              className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#0d5639] text-sm font-semibold text-white"
            >

              <Check size={17} />

              Save Assignment

            </button>

          </div>

        </div>

      )}


      {/* TOAST */}

      {message && (

        <div className="fixed bottom-5 left-1/2 z-[200] w-[calc(100%-32px)] max-w-[430px] -translate-x-1/2">

          <div className="flex items-center gap-3 rounded-2xl bg-[#171b18] px-5 py-4 text-sm text-white shadow-2xl">

            <div className="grid h-8 w-8 place-items-center rounded-full bg-white/10">

              <Check size={15} />

            </div>

            {message}

          </div>

        </div>

      )}

    </main>
  );
}