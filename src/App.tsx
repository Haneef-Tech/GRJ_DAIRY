import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock3,
  MapPin,
  Menu,
  Minus,
  Plus,
  UserRound,
  X,
  Crown,
  ShieldCheck,
  Truck,
  Package,
  Users,
  Settings,
  LogOut,
  RefreshCw,
  PauseCircle,
  PlayCircle,
  Ban,
  LocateFixed,
  IndianRupee,
  Save,
  Navigation,
  Phone,
  Search,
  MapPinned,
  Crosshair,
} from "lucide-react";

import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";

import { supabase } from "./lib/supabase";
import { auth } from "./lib/firebase";

/*
=========================================================
 GRJ DAIRY
 Complete Customer + Admin + Delivery Application

 IMPORTANT:
 - Customer authentication = Firebase
 - Application data = Supabase
 - Staff authentication = Supabase RPC
 - Customer location = Browser GPS
 - Delivery validation = GPS coordinates
 - Payment = Cash on Delivery
 - Delivery radius = Admin configurable

 ASSETS:
 Put your images inside:

 src/assets/

 Current hero asset expected:
 src/assets/hero-buffalo.png

 If your filename is different, change HERO_IMAGE below.
=========================================================
*/

import heroImage from "./assets/hero-buffalo.png";

/* ========================================================
   CONFIG
======================================================== */

const DEFAULT_MILK_PRICE = 80;
const DEFAULT_RADIUS_KM = 15;

const HERO_IMAGE = heroImage;

const DELIVERY_SLOTS = [
  "6:00 – 7:00 AM",
  "7:00 – 8:00 AM",
  "8:00 – 9:00 AM",
  "9:00 – 10:00 AM",
  "10:00 – 11:00 AM",
  "11:00 AM – 12:00 PM",
  "12:00 – 1:00 PM",
  "1:00 – 2:00 PM",
  "2:00 – 3:00 PM",
  "3:00 – 4:00 PM",
  "4:00 – 5:00 PM",
  "5:00 – 6:00 PM",
  "6:00 – 7:00 PM",
];

const STATUS_OPTIONS = [
  "Confirmed",
  "Assigned",
  "Picked Up",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

/* ========================================================
   UTILITIES
======================================================== */

function money(value: number | string | null | undefined) {
  return `₹${Number(value || 0).toFixed(0)}`;
}

function distanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
) {
  const R = 6371;

  const rad = (value: number) => (value * Math.PI) / 180;

  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) *
      Math.cos(rad(lat2)) *
      Math.sin(dLng / 2) ** 2;

  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function isValidLatitude(value: number) {
  return Number.isFinite(value) && value >= -90 && value <= 90;
}

function isValidLongitude(value: number) {
  return Number.isFinite(value) && value >= -180 && value <= 180;
}

/* ========================================================
   APP
======================================================== */

export default function App() {
  /* -------------------------------------------------------
     GLOBAL
  ------------------------------------------------------- */

  const [mobileMenu, setMobileMenu] = useState(false);
  const [appMode, setAppMode] = useState<
    "customer" | "admin" | "delivery"
  >("customer");

  const [toast, setToast] = useState("");

  /* -------------------------------------------------------
     SETTINGS
  ------------------------------------------------------- */

  const [settings, setSettings] = useState({
    milk_price_per_litre: DEFAULT_MILK_PRICE,
    delivery_radius_km: DEFAULT_RADIUS_KM,
    dairy_latitude: null as number | null,
    dairy_longitude: null as number | null,
  });

  const [settingsLoading, setSettingsLoading] = useState(true);

  /* -------------------------------------------------------
     CUSTOMER AUTH
  ------------------------------------------------------- */

  const [firebaseUser, setFirebaseUser] = useState<any>(null);
  const [authenticatedUserId, setAuthenticatedUserId] =
    useState<string | null>(null);

  const [loginOpen, setLoginOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [isRegistering, setIsRegistering] = useState(false);
  const [loginMessage, setLoginMessage] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  /* -------------------------------------------------------
     STAFF AUTH
  ------------------------------------------------------- */

  const [staffOpen, setStaffOpen] = useState(false);
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [staffError, setStaffError] = useState("");
  const [staffRole, setStaffRole] = useState<
    "admin" | "delivery" | null
  >(null);

  /* -------------------------------------------------------
     ORDERS
  ------------------------------------------------------- */

  const [quantity, setQuantity] = useState(1);
  const [deliverySlot, setDeliverySlot] = useState("");

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderSuccessOpen, setOrderSuccessOpen] = useState(false);

  const [orderMessage, setOrderMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [lastOrder, setLastOrder] = useState<any>(null);

  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [myOrdersOpen, setMyOrdersOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  /* -------------------------------------------------------
     CUSTOMER LOCATION
  ------------------------------------------------------- */

  const [customerLat, setCustomerLat] = useState<number | null>(null);
  const [customerLng, setCustomerLng] = useState<number | null>(null);

  const [customerAddress, setCustomerAddress] = useState("");

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(
    null
  );

  const [locationMessage, setLocationMessage] = useState("");

  const [areaMessage, setAreaMessage] = useState("");
  const [checkingArea, setCheckingArea] = useState(false);

  /* -------------------------------------------------------
     SUBSCRIPTIONS
  ------------------------------------------------------- */

  const [subscription, setSubscription] = useState<any>(null);
  const [subscriptionOpen, setSubscriptionOpen] = useState(false);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);

  const [subscriptionQty, setSubscriptionQty] = useState(1);
  const [subscriptionSlot, setSubscriptionSlot] = useState("");

  /* -------------------------------------------------------
     ADMIN
  ------------------------------------------------------- */

  const [adminTab, setAdminTab] = useState<
    "overview" | "orders" | "customers" | "settings"
  >("overview");

  const [adminOrders, setAdminOrders] = useState<any[]>([]);
  const [adminCustomers, setAdminCustomers] = useState<any[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);

  const [newRadius, setNewRadius] = useState(DEFAULT_RADIUS_KM);
  const [newMilkPrice, setNewMilkPrice] =
    useState(DEFAULT_MILK_PRICE);

  const [newLat, setNewLat] = useState("");
  const [newLng, setNewLng] = useState("");

  const [adminLocationLoading, setAdminLocationLoading] =
    useState(false);

  const [staffRefresh, setStaffRefresh] = useState(0);

  /* -------------------------------------------------------
     DELIVERY
  ------------------------------------------------------- */

  const [deliveryOrders, setDeliveryOrders] = useState<any[]>([]);
  const [deliveryLoading, setDeliveryLoading] = useState(false);

  /* -------------------------------------------------------
     REFS
  ------------------------------------------------------- */

  const orderSectionRef = useRef<HTMLElement | null>(null);

  /* ========================================================
     TOAST
  ======================================================== */

  const showToast = (message: string) => {
    setToast(message);

    window.clearTimeout((showToast as any).timer);

    (showToast as any).timer = window.setTimeout(() => {
      setToast("");
    }, 3500);
  };

  /* ========================================================
     SETTINGS
  ======================================================== */

  const loadSettings = async () => {
    setSettingsLoading(true);

    try {
      const { data, error } = await supabase
        .from("dairy_settings")
        .select(
          "dairy_latitude,dairy_longitude,delivery_radius_km,milk_price_per_litre"
        )
        .eq("id", 1)
        .single();

      if (error) throw error;

      const next = {
        milk_price_per_litre:
          Number(data.milk_price_per_litre) ||
          DEFAULT_MILK_PRICE,

        delivery_radius_km:
          Number(data.delivery_radius_km) ||
          DEFAULT_RADIUS_KM,

        dairy_latitude:
          data.dairy_latitude == null
            ? null
            : Number(data.dairy_latitude),

        dairy_longitude:
          data.dairy_longitude == null
            ? null
            : Number(data.dairy_longitude),
      };

      setSettings(next);

      setNewRadius(next.delivery_radius_km);
      setNewMilkPrice(next.milk_price_per_litre);

      setNewLat(
        next.dairy_latitude == null
          ? ""
          : String(next.dairy_latitude)
      );

      setNewLng(
        next.dairy_longitude == null
          ? ""
          : String(next.dairy_longitude)
      );
    } catch (error) {
      console.error("SETTINGS LOAD ERROR", error);
    } finally {
      setSettingsLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  /* ========================================================
     CUSTOMER PROFILE
  ======================================================== */

  const ensureProfile = async (
    user: any,
    fullName = "",
    userPhone = ""
  ) => {
    const { data: existing, error: checkError } =
      await supabase
        .from("profiles")
        .select("id,full_name,phone")
        .eq("firebase_uid", user.uid)
        .maybeSingle();

    if (checkError) throw checkError;

    if (!existing) {
      const { error } = await supabase.rpc(
        "create_customer_profile",
        {
          p_firebase_uid: user.uid,
          p_full_name:
            fullName || user.displayName || "",
          p_phone:
            userPhone || user.phoneNumber || "",
        }
      );

      if (error) throw error;

      return;
    }

    const updates: any = {};

    if (!existing.full_name && fullName) {
      updates.full_name = fullName;
    }

    if (!existing.phone && userPhone) {
      updates.phone = userPhone;
    }

    if (Object.keys(updates).length > 0) {
      const { error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", existing.id);

      if (error) throw error;
    }
  };

  /* ========================================================
     FIREBASE AUTH STATE
  ======================================================== */

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        setFirebaseUser(user || null);
        setAuthenticatedUserId(user?.uid || null);

        if (!user) {
          setMyOrders([]);
          setSubscription(null);
          return;
        }

        try {
          await user.reload();

          const current = auth.currentUser;

          if (!current) return;

          if (
            current.emailVerified ||
            current.providerData.some(
              (provider) =>
                provider.providerId === "google.com"
            )
          ) {
            await ensureProfile(
              current,
              current.displayName || "",
              current.phoneNumber || ""
            );

            await loadMyOrders();
            await loadSubscription();
          }
        } catch (error) {
          console.error(
            "AUTH PROFILE SYNC ERROR",
            error
          );
        }
      }
    );

    return () => unsubscribe();
  }, []);

  /* ========================================================
     CUSTOMER LOGIN
  ======================================================== */

  const openLogin = () => {
    setLoginOpen(true);
    setLoginMessage("");
    setPassword("");
  };

  const closeLogin = () => {
    setLoginOpen(false);
    setPassword("");
    setLoginMessage("");
  };

  const loginWithEmail = async () => {
    const clean = email.trim().toLowerCase();

    if (!clean) {
      setLoginMessage("Enter your email address.");
      return;
    }

    if (password.length < 6) {
      setLoginMessage(
        "Password must contain at least 6 characters."
      );
      return;
    }

    try {
      setIsAuthenticating(true);

      const result =
        await signInWithEmailAndPassword(
          auth,
          clean,
          password
        );

      await result.user.reload();

      const current = auth.currentUser;

      if (!current) {
        throw new Error(
          "Authentication failed."
        );
      }

      if (!current.emailVerified) {
        setLoginMessage(
          "Please verify your email first. Check your inbox."
        );

        return;
      }

      await ensureProfile(
        current,
        current.displayName || customerName,
        customerPhone
      );

      await loadMyOrders();
      await loadSubscription();

      setLoginMessage("Login successful.");

      setTimeout(closeLogin, 500);
    } catch (error: any) {
      console.error(error);

      setLoginMessage(
        error?.message || "Unable to login."
      );
    } finally {
      setIsAuthenticating(false);
    }
  };

  const registerWithEmail = async () => {
    const clean = email.trim().toLowerCase();

    if (!clean) {
      setLoginMessage("Enter your email address.");
      return;
    }

    if (!customerName.trim()) {
      setLoginMessage("Enter your full name.");
      return;
    }

    if (password.length < 6) {
      setLoginMessage(
        "Password must contain at least 6 characters."
      );
      return;
    }

    try {
      setIsAuthenticating(true);

      const result =
        await createUserWithEmailAndPassword(
          auth,
          clean,
          password
        );

      await sendEmailVerification(result.user);

      await ensureProfile(
        result.user,
        customerName.trim(),
        customerPhone.trim()
      );

      await signOut(auth);

      setIsRegistering(false);

      setLoginMessage(
        "Account created. Verify your email, then login."
      );
    } catch (error: any) {
      setLoginMessage(
        error?.message ||
          "Unable to create account."
      );
    } finally {
      setIsAuthenticating(false);
    }
  };

  const loginWithGoogle = async () => {
    try {
      setIsAuthenticating(true);

      const result = await signInWithPopup(
        auth,
        new GoogleAuthProvider()
      );

      await ensureProfile(
        result.user,
        result.user.displayName || "",
        result.user.phoneNumber || ""
      );

      await loadMyOrders();
      await loadSubscription();

      closeLogin();
    } catch (error: any) {
      setLoginMessage(
        error?.message ||
          "Unable to sign in with Google."
      );
    } finally {
      setIsAuthenticating(false);
    }
  };

  /* ========================================================
     CUSTOMER ORDERS
  ======================================================== */

  const loadMyOrders = async () => {
    const user = auth.currentUser;

    if (!user) {
      setMyOrders([]);
      return;
    }

    try {
      setOrdersLoading(true);

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("id")
          .eq("firebase_uid", user.uid)
          .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        setMyOrders([]);
        return;
      }

      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("customer_id", profile.id)
        .order("created_at", {
          ascending: false,
        });

      if (error) throw error;

      setMyOrders(data || []);
    } catch (error) {
      console.error("MY ORDERS", error);
    } finally {
      setOrdersLoading(false);
    }
  };

  /* ========================================================
     SUBSCRIPTION
  ======================================================== */

  const loadSubscription = async () => {
    const user = auth.currentUser;

    if (!user) {
      setSubscription(null);
      return;
    }

    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("firebase_uid", user.uid)
        .maybeSingle();

      if (!profile) {
        setSubscription(null);
        return;
      }

      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("customer_id", profile.id)
        .order("created_at", {
          ascending: false,
        })
        .limit(1)
        .maybeSingle();

      if (
        error &&
        error.code !== "PGRST116"
      ) {
        throw error;
      }

      setSubscription(data || null);

      if (data) {
        setSubscriptionQty(
          Number(data.quantity_litres) || 1
        );

        setSubscriptionSlot(
          data.slot || ""
        );
      }
    } catch (error) {
      console.warn(
        "SUBSCRIPTION LOAD",
        error
      );

      setSubscription(null);
    }
  };

  const saveSubscription = async () => {
    if (!auth.currentUser) {
      openLogin();
      return;
    }

    if (!subscriptionSlot) {
      showToast(
        "Choose a daily delivery slot."
      );
      return;
    }

    try {
      setSubscriptionLoading(true);

      const user = auth.currentUser;

      const { data: profile, error } =
        await supabase.rpc(
          "create_customer_profile",
          {
            p_firebase_uid: user.uid,
            p_full_name:
              customerName ||
              user.displayName ||
              "GRJ Customer",
            p_phone: customerPhone,
          }
        );

      if (error) throw error;

      const payload = {
        customer_id: profile.id,
        quantity_litres: subscriptionQty,
        slot: subscriptionSlot,
        price_per_litre:
          settings.milk_price_per_litre,
        status: "active",
        updated_at: new Date().toISOString(),
      };

      const { data: existing } =
        await supabase
          .from("subscriptions")
          .select("id")
          .eq("customer_id", profile.id)
          .eq("status", "active")
          .maybeSingle();

      const result = existing?.id
        ? await supabase
            .from("subscriptions")
            .update(payload)
            .eq("id", existing.id)
            .select()
            .single()
        : await supabase
            .from("subscriptions")
            .insert(payload)
            .select()
            .single();

      if (result.error) {
        throw result.error;
      }

      setSubscription(result.data);

      setSubscriptionOpen(false);

      showToast(
        "Daily milk subscription is active."
      );
    } catch (error: any) {
      console.error(
        "SUBSCRIPTION SAVE",
        error
      );

      showToast(
        error?.message ||
          "Unable to save subscription."
      );
    } finally {
      setSubscriptionLoading(false);
    }
  };

  const updateSubscriptionStatus =
    async (status: string) => {
      if (!subscription?.id) return;

      try {
        setSubscriptionLoading(true);

        const { data, error } =
          await supabase
            .from("subscriptions")
            .update({
              status,
              updated_at:
                new Date().toISOString(),
            })
            .eq("id", subscription.id)
            .select()
            .single();

        if (error) throw error;

        setSubscription(data);

        showToast(
          status === "cancelled"
            ? "Subscription cancelled."
            : status === "paused"
            ? "Subscription paused."
            : "Subscription resumed."
        );
      } catch (error: any) {
        showToast(
          error?.message ||
            "Unable to update subscription."
        );
      } finally {
        setSubscriptionLoading(false);
      }
    };

  /* ========================================================
     LOCATION
  ======================================================== */

  const reverseGeocode = async (
    lat: number,
    lng: number
  ) => {
    try {
      const url =
        `https://nominatim.openstreetmap.org/reverse` +
        `?format=jsonv2` +
        `&lat=${encodeURIComponent(lat)}` +
        `&lon=${encodeURIComponent(lng)}` +
        `&zoom=18` +
        `&addressdetails=1`;

      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        return "";
      }

      const data = await response.json();

      return data?.display_name || "";
    } catch (error) {
      console.warn(
        "REVERSE GEOCODING FAILED",
        error
      );

      return "";
    }
  };

  const getCustomerLocation =
    async (): Promise<{
      lat: number;
      lng: number;
      accuracy: number | null;
    }> => {
      if (!navigator.geolocation) {
        throw new Error(
          "Your browser does not support location services."
        );
      }

      setLocationLoading(true);
      setLocationMessage(
        "Finding your exact location..."
      );

      return new Promise(
        (resolve, reject) => {
          let bestPosition: GeolocationPosition | null =
            null;

          let finished = false;

          const finish = async (
            position: GeolocationPosition
          ) => {
            if (finished) return;

            finished = true;

            const lat =
              position.coords.latitude;

            const lng =
              position.coords.longitude;

            const accuracy =
              position.coords.accuracy;

            setCustomerLat(lat);
            setCustomerLng(lng);
            setLocationAccuracy(accuracy);

            setLocationMessage(
              accuracy <= 50
                ? "Accurate location found."
                : "Location found. Accuracy may vary."
            );

            const address =
              await reverseGeocode(
                lat,
                lng
              );

            if (address) {
              setCustomerAddress(address);
            }

            setLocationLoading(false);

            resolve({
              lat,
              lng,
              accuracy,
            });
          };

          const timeout = window.setTimeout(
            () => {
              if (bestPosition) {
                finish(bestPosition);
              } else {
                finished = true;
                setLocationLoading(false);

                reject(
                  new Error(
                    "Unable to get your location. Please enable GPS/location permission and try again."
                  )
                );
              }
            },
            18000
          );

          navigator.geolocation.getCurrentPosition(
            (position) => {
              bestPosition = position;

              /*
               If GPS accuracy is already good,
               finish immediately.
              */
              if (
                position.coords.accuracy <= 30
              ) {
                window.clearTimeout(timeout);
                finish(position);
              }
            },
            (error) => {
              window.clearTimeout(timeout);

              if (!finished) {
                finished = true;
                setLocationLoading(false);

                let message =
                  "Unable to get your location.";

                if (
                  error.code ===
                  error.PERMISSION_DENIED
                ) {
                  message =
                    "Location permission was denied. Please allow location access in your browser.";
                }

                if (
                  error.code ===
                  error.POSITION_UNAVAILABLE
                ) {
                  message =
                    "Your location is currently unavailable.";
                }

                if (
                  error.code ===
                  error.TIMEOUT
                ) {
                  message =
                    "Location request timed out. Please try again.";
                }

                reject(new Error(message));
              }
            },
            {
              enableHighAccuracy: true,
              timeout: 15000,
              maximumAge: 0,
            }
          );
        }
      );
    };

  const selectCustomerLocation = async () => {
    try {
      await getCustomerLocation();

      setOrderMessage(
        "Location selected. Please confirm your address before placing the order."
      );
    } catch (error: any) {
      setOrderMessage(
        error?.message ||
          "Unable to get your location."
      );
    }
  };

  /* ========================================================
     DELIVERY AREA CHECK
  ======================================================== */

  const checkDeliveryArea = async () => {
    try {
      setCheckingArea(true);

      setAreaMessage(
        "Checking your exact location..."
      );

      if (
        settings.dairy_latitude == null ||
        settings.dairy_longitude == null
      ) {
        throw new Error(
          "GRJ Dairy location has not been configured by the administrator."
        );
      }

      const location =
        await getCustomerLocation();

      const distance = distanceKm(
        settings.dairy_latitude,
        settings.dairy_longitude,
        location.lat,
        location.lng
      );

      if (
        distance <=
        settings.delivery_radius_km
      ) {
        setAreaMessage(
          `You're ${distance.toFixed(
            2
          )} KM from GRJ Dairy and inside the ${settings.delivery_radius_km} KM delivery area.`
        );
      } else {
        setAreaMessage(
          `You're ${distance.toFixed(
            2
          )} KM from GRJ Dairy and outside the ${settings.delivery_radius_km} KM delivery area.`
        );
      }
    } catch (error: any) {
      setAreaMessage(
        error?.message ||
          "Unable to check delivery area."
      );
    } finally {
      setCheckingArea(false);
    }
  };

  /* ========================================================
     ORDER
  ======================================================== */

  const placeOrder = async () => {
    setOrderMessage("");

    const user = auth.currentUser;

    if (!user) {
      openLogin();
      return;
    }

    if (
      user.providerData.some(
        (provider: any) =>
          provider.providerId ===
          "password"
      ) &&
      !user.emailVerified
    ) {
      openLogin();

      setOrderMessage(
        "Please verify your email before ordering."
      );

      return;
    }

    if (!deliverySlot) {
      setOrderMessage(
        "Please select a delivery slot."
      );

      return;
    }

    setCheckoutOpen(true);
  };

  const submitOrder = async () => {
    setOrderMessage("");

    if (!customerName.trim()) {
      setOrderMessage(
        "Please enter your full name."
      );
      return;
    }

    if (
      !/^\d{10}$/.test(
        customerPhone.trim()
      )
    ) {
      setOrderMessage(
        "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    if (!customerAddress.trim()) {
      setOrderMessage(
        "Please enter your delivery address."
      );
      return;
    }

    if (!deliverySlot) {
      setOrderMessage(
        "Please select a delivery slot."
      );
      return;
    }

    try {
      setIsSubmitting(true);

      /*
       Always obtain GPS if we don't already
       have coordinates.
      */
      const location =
        customerLat != null &&
        customerLng != null
          ? {
              lat: customerLat,
              lng: customerLng,
            }
          : await getCustomerLocation();

      if (
        settings.dairy_latitude == null ||
        settings.dairy_longitude == null
      ) {
        throw new Error(
          "GRJ Dairy location has not been configured."
        );
      }

      /*
       IMPORTANT:
       Delivery eligibility is calculated
       from coordinates, NOT typed address.
      */
      const distance = distanceKm(
        settings.dairy_latitude,
        settings.dairy_longitude,
        location.lat,
        location.lng
      );

      if (
        distance >
        settings.delivery_radius_km
      ) {
        throw new Error(
          `Sorry, your location is ${distance.toFixed(
            2
          )} KM away. Delivery is available within ${settings.delivery_radius_km} KM.`
        );
      }

      const user = auth.currentUser;

      if (!user) {
        throw new Error(
          "Please login before placing an order."
        );
      }

      const { data: profile, error: profileError } =
        await supabase.rpc(
          "create_customer_profile",
          {
            p_firebase_uid: user.uid,
            p_full_name:
              customerName.trim(),
            p_phone:
              customerPhone.trim(),
          }
        );

      if (profileError) {
        throw profileError;
      }

      const orderNumber =
        `GRJ-${Date.now()}-${Math.floor(
          1000 + Math.random() * 9000
        )}`;

      const milkTotal =
        quantity *
        Number(
          settings.milk_price_per_litre
        );

      const { data: order, error } =
        await supabase
          .from("orders")
          .insert({
            order_number: orderNumber,

            customer_id:
              profile.id,

            customer_name:
              customerName.trim(),

            phone:
              customerPhone.trim(),

            address:
              customerAddress.trim(),

            lat: location.lat,

            lng: location.lng,

            distance_km:
              Number(
                distance.toFixed(2)
              ),

            quantity_litres:
              quantity,

            slot:
              deliverySlot,

            price_per_litre:
              settings.milk_price_per_litre,

            milk_total:
              milkTotal,

            internal_delivery_charge: 0,

            total_payable:
              milkTotal,

            payment_method:
              "Cash on Delivery",

            status:
              "Confirmed",

            cash_collected:
              false,

            tracking_lat:
              null,

            tracking_lng:
              null,
          })
          .select()
          .single();

      if (error) {
        throw error;
      }

      await supabase
        .from("order_status_history")
        .insert({
          order_id: order.id,
          status: "Confirmed",
        });

      setLastOrder(order);

      setCheckoutOpen(false);

      setOrderSuccessOpen(true);

      await loadMyOrders();
    } catch (error: any) {
      console.error(
        "ORDER ERROR",
        error
      );

      setOrderMessage(
        error?.message ||
          "Unable to place the order."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const cancelOrder = async (
    order = lastOrder
  ) => {
    if (!order) return;

    if (
      !window.confirm(
        "Are you sure you want to cancel this order?"
      )
    ) {
      return;
    }

    try {
      setIsCancelling(true);

      const { error } =
        await supabase
          .from("orders")
          .update({
            status: "Cancelled",
          })
          .eq("id", order.id);

      if (error) throw error;

      await supabase
        .from("order_status_history")
        .insert({
          order_id: order.id,
          status: "Cancelled",
        });

      setLastOrder({
        ...order,
        status: "Cancelled",
      });

      await loadMyOrders();

      showToast(
        "Order cancelled."
      );
    } catch (error: any) {
      showToast(
        error?.message ||
          "Unable to cancel order."
      );
    } finally {
      setIsCancelling(false);
    }
  };

  /* ========================================================
     STAFF LOGIN
  ======================================================== */

  const staffLogin = async () => {
    setStaffError("");

    const cleanEmail =
      staffEmail.trim().toLowerCase();

    if (!cleanEmail) {
      setStaffError(
        "Enter staff email."
      );
      return;
    }

    if (!staffPassword) {
      setStaffError(
        "Enter password."
      );
      return;
    }

    try {
      /*
       IMPORTANT:
       Password is sent to a Supabase RPC.
       The password itself is NOT selected
       from the database into the browser.
      */
      const { data, error } =
        await supabase.rpc(
          "authenticate_staff",
          {
            p_email: cleanEmail,
            p_password:
              staffPassword,
          }
        );

      if (error) {
        throw error;
      }

      const result =
        Array.isArray(data)
          ? data[0]
          : data;

      if (
        !result ||
        !result.role
      ) {
        throw new Error(
          "Invalid staff credentials."
        );
      }

      if (
        result.role !== "admin" &&
        result.role !== "delivery"
      ) {
        throw new Error(
          "Invalid staff role."
        );
      }

      setStaffRole(result.role);

      setAppMode(result.role);

      setStaffOpen(false);

      setStaffPassword("");

      setStaffError("");
    } catch (error: any) {
      console.error(
        "STAFF LOGIN",
        error
      );

      setStaffError(
        "Invalid email or password."
      );
    }
  };

  const staffLogout = () => {
    setStaffRole(null);
    setAppMode("customer");
    setStaffEmail("");
    setStaffPassword("");
  };

  /* ========================================================
     ADMIN
  ======================================================== */

  const loadAdminData = async () => {
    setAdminLoading(true);

    try {
      const [
        ordersResult,
        customersResult,
      ] = await Promise.all([
        supabase
          .from("orders")
          .select("*")
          .order("created_at", {
            ascending: false,
          }),

        supabase
          .from("profiles")
          .select(
            "id,full_name,phone,firebase_uid,created_at"
          )
          .order("created_at", {
            ascending: false,
          }),
      ]);

      if (ordersResult.error) {
        throw ordersResult.error;
      }

      if (customersResult.error) {
        throw customersResult.error;
      }

      setAdminOrders(
        ordersResult.data || []
      );

      setAdminCustomers(
        customersResult.data || []
      );
    } catch (error) {
      console.error(
        "ADMIN DATA",
        error
      );

      showToast(
        "Unable to load admin data."
      );
    } finally {
      setAdminLoading(false);
    }
  };

  useEffect(() => {
    if (appMode === "admin") {
      loadAdminData();
    }

    if (appMode === "delivery") {
      loadDeliveryData();
    }
  }, [appMode, staffRefresh]);

  /* ========================================================
     ADMIN CURRENT LOCATION
  ======================================================== */

  const useCurrentDairyLocation =
    async () => {
      try {
        setAdminLocationLoading(true);

        const location =
          await getCustomerLocation();

        setNewLat(
          location.lat.toFixed(8)
        );

        setNewLng(
          location.lng.toFixed(8)
        );

        showToast(
          "Current location captured."
        );
      } catch (error: any) {
        showToast(
          error?.message ||
            "Unable to get current location."
        );
      } finally {
        setAdminLocationLoading(false);
      }
    };

  /* ========================================================
     ADMIN SAVE SETTINGS
  ======================================================== */

  const saveSettings = async () => {
    const radius =
      Number(newRadius);

    const price =
      Number(newMilkPrice);

    const lat =
      Number(newLat);

    const lng =
      Number(newLng);

    if (
      !(radius > 0 && radius <= 100)
    ) {
      showToast(
        "Delivery radius must be between 0 and 100 KM."
      );

      return;
    }

    if (!(price > 0)) {
      showToast(
        "Milk price must be greater than 0."
      );

      return;
    }

    if (
      !isValidLatitude(lat)
    ) {
      showToast(
        "Enter a valid dairy latitude."
      );

      return;
    }

    if (
      !isValidLongitude(lng)
    ) {
      showToast(
        "Enter a valid dairy longitude."
      );

      return;
    }

    try {
      const { data, error } =
        await supabase
          .from("dairy_settings")
          .update({
            delivery_radius_km:
              radius,

            milk_price_per_litre:
              price,

            dairy_latitude:
              lat,

            dairy_longitude:
              lng,

            updated_at:
              new Date().toISOString(),
          })
          .eq("id", 1)
          .select()
          .single();

      if (error) throw error;

      const nextSettings = {
        milk_price_per_litre:
          Number(
            data.milk_price_per_litre
          ),

        delivery_radius_km:
          Number(
            data.delivery_radius_km
          ),

        dairy_latitude:
          Number(
            data.dairy_latitude
          ),

        dairy_longitude:
          Number(
            data.dairy_longitude
          ),
      };

      setSettings(
        nextSettings
      );

      showToast(
        "Dairy location, radius and price saved."
      );
    } catch (error: any) {
      console.error(
        "SAVE SETTINGS",
        error
      );

      showToast(
        error?.message ||
          "Unable to save settings."
      );
    }
  };

  /* ========================================================
     ADMIN ORDER STATUS
  ======================================================== */

  const updateOrderStatus = async (
    id: string,
    status: string
  ) => {
    try {
      const { error } =
        await supabase
          .from("orders")
          .update({
            status,
          })
          .eq("id", id);

      if (error) throw error;

      await supabase
        .from("order_status_history")
        .insert({
          order_id: id,
          status,
        });

      await loadAdminData();

      showToast(
        "Order status updated."
      );
    } catch (error: any) {
      showToast(
        error?.message ||
          "Unable to update order."
      );
    }
  };

  /* ========================================================
     DELIVERY
  ======================================================== */

  async function loadDeliveryData() {
    setDeliveryLoading(true);

    try {
      const { data, error } =
        await supabase
          .from("orders")
          .select("*")
          .in("status", [
            "Confirmed",
            "Assigned",
            "Picked Up",
            "Out for Delivery",
          ])
          .order("created_at", {
            ascending: true,
          });

      if (error) throw error;

      setDeliveryOrders(
        data || []
      );
    } catch (error) {
      console.error(
        "DELIVERY DATA",
        error
      );

      showToast(
        "Unable to load delivery orders."
      );
    } finally {
      setDeliveryLoading(false);
    }
  }

  const deliveryUpdate = async (
    order: any,
    status: string
  ) => {
    try {
      const { error } =
        await supabase
          .from("orders")
          .update({
            status,
          })
          .eq("id", order.id);

      if (error) throw error;

      await supabase
        .from("order_status_history")
        .insert({
          order_id: order.id,
          status,
        });

      await loadDeliveryData();

      showToast(
        `Order ${order.order_number}: ${status}`
      );
    } catch (error: any) {
      showToast(
        error?.message ||
          "Unable to update delivery status."
      );
    }
  };

  const updateDeliveryLocation =
    async (order: any) => {
      try {
        const location =
          await getCustomerLocation();

        const { error } =
          await supabase
            .from("orders")
            .update({
              tracking_lat:
                location.lat,

              tracking_lng:
                location.lng,
            })
            .eq("id", order.id);

        if (error) throw error;

        showToast(
          "Delivery location updated."
        );
      } catch (error: any) {
        showToast(
          error?.message ||
            "Unable to update location."
        );
      }
    };

  /* ========================================================
     NAVIGATION
  ======================================================== */

  const scrollToSection = (
    id: string
  ) => {
    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

    setMobileMenu(false);
  };

  const scrollToOrder = () => {
    orderSectionRef.current?.scrollIntoView(
      {
        behavior: "smooth",
        block: "start",
      }
    );
  };

  /* ========================================================
     TOTAL
  ======================================================== */

  const displayedTotal = useMemo(
    () =>
      quantity *
      Number(
        settings.milk_price_per_litre
      ),
    [
      quantity,
      settings.milk_price_per_litre,
    ]
  );

  /* ========================================================
     ADMIN PANEL
  ======================================================== */

  if (appMode === "admin") {
    const pending =
      adminOrders.filter(
        (order) =>
          ![
            "Delivered",
            "Cancelled",
          ].includes(order.status)
      ).length;

    const delivered =
      adminOrders.filter(
        (order) =>
          order.status ===
          "Delivered"
      ).length;

    const revenue =
      adminOrders
        .filter(
          (order) =>
            order.status !==
            "Cancelled"
        )
        .reduce(
          (
            total,
            order
          ) =>
            total +
            Number(
              order.total_payable ||
                0
            ),
          0
        );

    return (
      <StaffShell>
        <div className="min-h-screen bg-[#f6f8f3] text-[#18201b]">
          <StaffHeader
            role="admin"
            onLogout={staffLogout}
            onRefresh={() =>
              setStaffRefresh(
                (value) =>
                  value + 1
              )
            }
          />

          <div className="mx-auto max-w-[1400px] px-5 py-8 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.22em] text-[#0d5639]">
                  GRJ Dairy / Admin
                </p>

                <h1 className="mt-2 font-serif text-4xl tracking-tight md:text-5xl">
                  Control center.
                </h1>

                <p className="mt-2 text-sm text-[#69736c]">
                  Manage orders, customers,
                  delivery radius, dairy
                  location and pricing.
                </p>
              </div>

              <div className="rounded-2xl border border-[#dbe2d9] bg-white px-4 py-3 text-sm">
                <span className="text-[#758078]">
                  Live delivery radius
                </span>

                <strong className="ml-2 text-[#0d5639]">
                  {settings.delivery_radius_km}{" "}
                  KM
                </strong>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Metric
                icon={
                  <Package size={19} />
                }
                label="Total orders"
                value={
                  adminOrders.length
                }
              />

              <Metric
                icon={
                  <Clock3 size={19} />
                }
                label="Active orders"
                value={pending}
              />

              <Metric
                icon={
                  <Users size={19} />
                }
                label="Customers"
                value={
                  adminCustomers.length
                }
              />

              <Metric
                icon={
                  <IndianRupee
                    size={19}
                  />
                }
                label="Order value"
                value={money(
                  revenue
                )}
              />
            </div>

            <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
              {[
                "overview",
                "orders",
                "customers",
                "settings",
              ].map((tab) => (
                <button
                  key={tab}
                  onClick={() =>
                    setAdminTab(
                      tab as any
                    )
                  }
                  className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold ${
                    adminTab === tab
                      ? "bg-[#0d5639] text-white"
                      : "border border-[#dce3da] bg-white text-[#536058]"
                  }`}
                >
                  {tab
                    .charAt(0)
                    .toUpperCase() +
                    tab.slice(1)}
                </button>
              ))}
            </div>

            {adminTab ===
              "overview" && (
              <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_.8fr]">
                <Panel
                  title="Latest orders"
                  action={
                    <button
                      onClick={() =>
                        setAdminTab(
                          "orders"
                        )
                      }
                      className="text-xs font-semibold text-[#0d5639]"
                    >
                      View all
                    </button>
                  }
                >
                  {adminLoading ? (
                    <Loading />
                  ) : (
                    <OrderTable
                      orders={adminOrders.slice(
                        0,
                        8
                      )}
                      onStatus={
                        updateOrderStatus
                      }
                    />
                  )}
                </Panel>

                <Panel title="Quick health">
                  <div className="space-y-3">
                    <Health
                      label="Delivery configuration"
                      ok={
                        settings.dairy_latitude !=
                          null &&
                        settings.dairy_longitude !=
                          null
                      }
                      text={
                        settings.dairy_latitude !=
                        null
                          ? `${settings.delivery_radius_km} KM radius configured`
                          : "Set dairy location"
                      }
                    />

                    <Health
                      label="Orders"
                      ok={
                        adminOrders.length >
                        0
                      }
                      text={`${adminOrders.length} orders in database`}
                    />

                    <Health
                      label="Delivered"
                      ok={
                        delivered > 0
                      }
                      text={`${delivered} completed orders`}
                    />
                  </div>
                </Panel>
              </div>
            )}

            {adminTab ===
              "orders" && (
              <div className="mt-6">
                <Panel
                  title={`All orders · ${adminOrders.length}`}
                >
                  <OrderTable
                    orders={adminOrders}
                    onStatus={
                      updateOrderStatus
                    }
                  />
                </Panel>
              </div>
            )}

            {adminTab ===
              "customers" && (
              <div className="mt-6">
                <Panel
                  title={`Customers · ${adminCustomers.length}`}
                >
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#e5e9e3] text-xs uppercase tracking-wider text-[#7a847e]">
                          <th className="px-3 py-3">
                            Customer
                          </th>
                          <th className="px-3 py-3">
                            Phone
                          </th>
                          <th className="px-3 py-3">
                            Firebase UID
                          </th>
                          <th className="px-3 py-3">
                            Joined
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {adminCustomers.map(
                          (customer) => (
                            <tr
                              key={
                                customer.id
                              }
                              className="border-b border-[#eef1ed]"
                            >
                              <td className="px-3 py-4 font-semibold">
                                {customer.full_name ||
                                  "Unnamed"}
                              </td>

                              <td className="px-3 py-4">
                                {customer.phone ||
                                  "—"}
                              </td>

                              <td className="px-3 py-4 text-xs text-[#68736c]">
                                {customer.firebase_uid ||
                                  "—"}
                              </td>

                              <td className="px-3 py-4">
                                {customer.created_at
                                  ? new Date(
                                      customer.created_at
                                    ).toLocaleDateString()
                                  : "—"}
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              </div>
            )}

            {adminTab ===
              "settings" && (
              <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_.8fr]">
                <Panel
                  title="Delivery & pricing"
                  subtitle="These settings immediately control customer delivery validation."
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Delivery radius (KM)">
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={
                          newRadius
                        }
                        onChange={(event) =>
                          setNewRadius(
                            event.target
                              .value
                          )
                        }
                        className="input"
                      />
                    </Field>

                    <Field label="Milk price / litre">
                      <input
                        type="number"
                        min="1"
                        value={
                          newMilkPrice
                        }
                        onChange={(event) =>
                          setNewMilkPrice(
                            event.target
                              .value
                          )
                        }
                        className="input"
                      />
                    </Field>

                    <Field label="Dairy latitude">
                      <input
                        value={
                          newLat
                        }
                        onChange={(event) =>
                          setNewLat(
                            event.target
                              .value
                          )
                        }
                        className="input"
                        placeholder="17.385044"
                      />
                    </Field>

                    <Field label="Dairy longitude">
                      <input
                        value={
                          newLng
                        }
                        onChange={(event) =>
                          setNewLng(
                            event.target
                              .value
                          )
                        }
                        className="input"
                        placeholder="78.486671"
                      />
                    </Field>
                  </div>

                  <div className="mt-5 rounded-2xl border border-[#dce3da] bg-[#f8faf6] p-4">
                    <div className="flex items-start gap-3">
                      <MapPinned
                        size={19}
                        className="mt-0.5 text-[#0d5639]"
                      />

                      <div>
                        <p className="text-sm font-semibold text-[#18201b]">
                          Set GRJ Dairy location
                        </p>

                        <p className="mt-1 text-xs leading-5 text-[#69736c]">
                          Stand at the actual
                          dairy location and use
                          your current GPS position.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={
                        useCurrentDairyLocation
                      }
                      disabled={
                        adminLocationLoading
                      }
                      className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#cbdac6] bg-white text-xs font-semibold text-[#0d5639]"
                    >
                      <Crosshair
                        size={16}
                      />

                      {adminLocationLoading
                        ? "Getting location..."
                        : "Use Current Dairy Location"}
                    </button>
                  </div>

                  <button
                    onClick={
                      saveSettings
                    }
                    className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-[#0d5639] px-5 text-sm font-semibold text-white"
                  >
                    <Save size={16} />
                    Save changes
                  </button>
                </Panel>

                <Panel title="Current configuration">
                  <div className="space-y-4">
                    <SettingRow
                      label="Radius"
                      value={`${settings.delivery_radius_km} KM`}
                    />

                    <SettingRow
                      label="Milk price"
                      value={`${money(
                        settings.milk_price_per_litre
                      )} / litre`}
                    />

                    <SettingRow
                      label="Dairy latitude"
                      value={
                        settings.dairy_latitude ??
                        "Not set"
                      }
                    />

                    <SettingRow
                      label="Dairy longitude"
                      value={
                        settings.dairy_longitude ??
                        "Not set"
                      }
                    />
                  </div>
                </Panel>
              </div>
            )}
          </div>
        </div>
      </StaffShell>
    );
  }

  /* ========================================================
     DELIVERY PANEL
  ======================================================== */

  if (appMode === "delivery") {
    return (
      <StaffShell>
        <div className="min-h-screen bg-[#f6f8f3] text-[#18201b]">
          <StaffHeader
            role="delivery"
            onLogout={staffLogout}
            onRefresh={() =>
              setStaffRefresh(
                (value) =>
                  value + 1
              )
            }
          />

          <div className="mx-auto max-w-[1200px] px-5 py-8 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[.22em] text-[#0d5639]">
              GRJ Dairy / Delivery
            </p>

            <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <h1 className="font-serif text-4xl">
                  Today's deliveries.
                </h1>

                <p className="mt-2 text-sm text-[#69736c]">
                  Update each order as you
                  move through the route.
                </p>
              </div>

              <button
                onClick={() =>
                  setStaffRefresh(
                    (value) =>
                      value + 1
                  )
                }
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#dce3da] bg-white px-4 text-sm font-semibold"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <Metric
                icon={
                  <Package size={19} />
                }
                label="Active queue"
                value={
                  deliveryOrders.length
                }
              />

              <Metric
                icon={
                  <Truck size={19} />
                }
                label="Out for delivery"
                value={
                  deliveryOrders.filter(
                    (order) =>
                      order.status ===
                      "Out for Delivery"
                  ).length
                }
              />

              <Metric
                icon={
                  <Check size={19} />
                }
                label="Completed today"
                value="Live"
              />
            </div>

            <div className="mt-8 space-y-4">
              {deliveryLoading ? (
                <Loading />
              ) : deliveryOrders.length ===
                0 ? (
                <Empty text="No active deliveries right now." />
              ) : (
                deliveryOrders.map(
                  (order) => (
                    <DeliveryCard
                      key={order.id}
                      order={order}
                      onStatus={
                        deliveryUpdate
                      }
                      onLocation={
                        updateDeliveryLocation
                      }
                    />
                  )
                )
              )}
            </div>
          </div>
        </div>
      </StaffShell>
    );
  }

  /* ========================================================
     CUSTOMER WEBSITE
  ======================================================== */

  return (
    <div className="min-h-screen bg-[#faf8f2] text-[#171b18]">
      {toast && (
        <div className="fixed right-4 top-4 z-[300] max-w-[360px] rounded-2xl border border-[#cfdccc] bg-white px-4 py-3 text-sm font-semibold text-[#0d5639] shadow-xl">
          {toast}
        </div>
      )}

      {/* ==================================================
          HEADER
      ================================================== */}

      <header className="sticky top-0 z-50 border-b border-black/[.06] bg-[#faf8f2]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 md:px-8 lg:px-12">
          <button
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              })
            }
            className="leading-none"
          >
            <div className="font-serif text-[30px] font-bold tracking-[-.08em] text-[#0d5639]">
              GRJ
            </div>

            <div className="mt-1 text-[7px] font-semibold tracking-[.42em] text-[#667069]">
              DAIRY
            </div>
          </button>

          <nav className="hidden items-center gap-7 lg:flex">
            {[
              ["Home", "home"],
              ["How It Works", "how"],
              ["Buffalo Milk", "milk"],
              [
                "Subscriptions",
                "subscriptions",
              ],
              [
                "Service Area",
                "area",
              ],
              ["About", "about"],
            ].map(
              ([label, id]) => (
                <button
                  key={id}
                  onClick={() =>
                    scrollToSection(
                      id
                    )
                  }
                  className="text-[13px] font-medium text-[#4d5650] transition hover:text-[#0d5639]"
                >
                  {label}
                </button>
              )
            )}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <button
              onClick={() => {
                if (
                  !auth.currentUser
                ) {
                  openLogin();
                  return;
                }

                loadSubscription();

                setSubscriptionOpen(
                  true
                );
              }}
              className="flex h-10 items-center gap-2 rounded-xl border border-[#cbd9c7] bg-[#edf5e9] px-4 text-xs font-bold text-[#0d5639]"
            >
              <Crown size={15} />
              Subscribe
            </button>

            <button
              onClick={openLogin}
              className="flex h-10 items-center gap-2 rounded-xl bg-[#0d5639] px-5 text-xs font-semibold text-white"
            >
              <UserRound size={15} />

              {authenticatedUserId
                ? "Account"
                : "Login"}
            </button>
          </div>

          <button
            onClick={() =>
              setMobileMenu(
                (value) =>
                  !value
              )
            }
            className="grid h-10 w-10 place-items-center rounded-xl border border-[#d7ded7] bg-white lg:hidden"
          >
            {mobileMenu ? (
              <X size={19} />
            ) : (
              <Menu size={19} />
            )}
          </button>
        </div>

        {mobileMenu && (
          <div className="border-t border-black/[.06] bg-[#faf8f2] px-5 py-4 lg:hidden">
            <div className="grid gap-1">
              {[
                ["Home", "home"],
                ["How It Works", "how"],
                ["Buffalo Milk", "milk"],
                [
                  "Subscriptions",
                  "subscriptions",
                ],
                [
                  "Service Area",
                  "area",
                ],
                ["About", "about"],
              ].map(
                ([label, id]) => (
                  <button
                    key={id}
                    onClick={() =>
                      scrollToSection(
                        id
                      )
                    }
                    className="rounded-xl px-3 py-3 text-left text-sm"
                  >
                    {label}
                  </button>
                )
              )}

              <button
                onClick={() => {
                  setMobileMenu(
                    false
                  );

                  if (
                    !auth.currentUser
                  ) {
                    openLogin();
                    return;
                  }

                  setSubscriptionOpen(
                    true
                  );
                }}
                className="mt-2 h-12 rounded-xl border border-[#cbd9c7] bg-[#edf5e9] text-sm font-semibold text-[#0d5639]"
              >
                Subscribe to Daily Milk
              </button>

              <button
                onClick={() => {
                  setMobileMenu(
                    false
                  );

                  openLogin();
                }}
                className="h-12 rounded-xl bg-[#0d5639] text-sm font-semibold text-white"
              >
                {authenticatedUserId
                  ? "Account"
                  : "Login"}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ==================================================
          HERO
      ================================================== */}

      <main id="home">
        <section className="relative min-h-[calc(100svh-76px)] overflow-hidden">
          <img
            src={HERO_IMAGE}
            alt="Fresh buffalo milk from GRJ Dairy"
            className="absolute inset-0 h-full w-full object-cover object-[65%_center]"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#07140e]/80 via-[#07140e]/45 to-transparent" />

          <div className="absolute inset-0 bg-gradient-to-t from-[#07140e]/50 via-transparent to-transparent" />

          <div className="relative z-10 mx-auto flex min-h-[calc(100svh-76px)] max-w-[1440px] items-center px-5 py-16 md:px-8 lg:px-12">
            <div className="max-w-[740px] text-white">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[.24em] backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c8df9b]" />
                Fresh every morning
              </div>

              <h1 className="font-serif text-[52px] font-medium leading-[.95] tracking-[-.055em] sm:text-[64px] md:text-[76px] lg:text-[92px]">
                Fresh Buffalo
                Milk.
                <br />
                <span className="text-[#d8ebaf]">
                  Delivered Daily.
                </span>
              </h1>

              <p className="mt-7 max-w-[560px] text-[16px] leading-7 text-white/80 md:text-[18px]">
                Pure, fresh buffalo
                milk delivered to
                your doorstep every
                day. Simple ordering,
                flexible quantity and
                Cash on Delivery.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={
                    scrollToOrder
                  }
                  className="group flex h-14 items-center justify-center gap-3 rounded-xl bg-white px-7 text-sm font-bold text-[#0d5639] shadow-xl"
                >
                  Order Milk Today
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>

                <button
                  onClick={() => {
                    if (
                      !auth.currentUser
                    ) {
                      openLogin();
                      return;
                    }

                    setSubscriptionOpen(
                      true
                    );
                  }}
                  className="flex h-14 items-center justify-center gap-3 rounded-xl border border-white/30 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur-md"
                >
                  <Crown size={17} />
                  Start Daily
                  Subscription
                </button>
              </div>

              <div className="mt-7 flex flex-wrap gap-3 text-xs text-white/80">
                <span className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-md">
                  <MapPin
                    size={14}
                    className="text-[#d8ebaf]"
                  />

                  Delivery within{" "}
                  {settingsLoading
                    ? DEFAULT_RADIUS_KM
                    : settings.delivery_radius_km}{" "}
                  KM
                </span>

                <span className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-md">
                  <Check
                    size={14}
                    className="text-[#d8ebaf]"
                  />
                  Cash on Delivery
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            ORDER
        ================================================== */}

        <section
          ref={orderSectionRef}
          id="order"
          className="scroll-mt-24 border-t border-black/[.05] bg-white px-5 py-20 md:px-8 lg:px-12"
        >
          <div className="mx-auto max-w-[1180px]">
            <div className="mb-10">
              <p className="text-[10px] font-bold uppercase tracking-[.28em] text-[#0d5639]">
                Order fresh milk
              </p>

              <h2 className="mt-3 max-w-[650px] font-serif text-[42px] leading-[1.02] tracking-[-.04em] md:text-[58px]">
                Fresh milk,
                <br />
                exactly when you
                need it.
              </h2>

              <p className="mt-5 max-w-[520px] text-[15px] leading-7 text-[#667069]">
                Choose your quantity
                and delivery window.
                There is no default
                delivery slot.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
              <div className="rounded-[28px] border border-[#e0e5df] bg-[#faf8f2] p-6 md:p-8">
                <div className="flex items-center gap-5">
                  <div className="h-24 w-24 overflow-hidden rounded-2xl bg-[#e7eee5]">
                    <img
                      src={HERO_IMAGE}
                      alt="Buffalo Milk"
                      className="h-full w-full object-cover object-[75%_center]"
                    />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#7a847e]">
                      GRJ Dairy
                    </p>

                    <h3 className="mt-1 font-serif text-2xl">
                      Buffalo Milk
                    </h3>

                    <p className="mt-1 text-sm text-[#667069]">
                      Fresh buffalo milk ·{" "}
                      {money(
                        settings.milk_price_per_litre
                      )}{" "}
                      / litre
                    </p>
                  </div>
                </div>

                <div className="mt-8">
                  <div className="flex justify-between">
                    <span className="text-sm font-semibold">
                      Daily quantity
                    </span>

                    <span className="text-xs text-[#7a847e]">
                      0.5 L increments
                    </span>
                  </div>

                  <div className="mt-3 flex h-16 items-center justify-between rounded-2xl border border-[#dce2da] bg-white px-2">
                    <button
                      onClick={() =>
                        setQuantity(
                          (value) =>
                            Math.max(
                              0.5,
                              Number(
                                (
                                  value -
                                  0.5
                                ).toFixed(
                                  1
                                )
                              )
                            )
                        )
                      }
                      disabled={
                        quantity <=
                        0.5
                      }
                      className="grid h-12 w-12 place-items-center rounded-xl bg-[#f0f3ed] text-[#0d5639] disabled:opacity-40"
                    >
                      <Minus size={18} />
                    </button>

                    <div className="text-center">
                      <div className="font-serif text-2xl">
                        {quantity} L
                      </div>

                      <div className="text-[11px] text-[#7a847e]">
                        {money(
                          settings.milk_price_per_litre
                        )}{" "}
                        / litre
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        setQuantity(
                          (value) =>
                            Number(
                              (
                                value +
                                0.5
                              ).toFixed(
                                1
                              )
                            )
                        )
                      }
                      className="grid h-12 w-12 place-items-center rounded-xl bg-[#e5eee2] text-[#0d5639]"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>

                <div className="mt-8">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Clock3
                      size={16}
                      className="text-[#0d5639]"
                    />

                    Delivery time

                    <span className="text-xs font-normal text-[#8a938d]">
                      Required
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {DELIVERY_SLOTS.map(
                      (slot) => (
                        <button
                          key={slot}
                          onClick={() =>
                            setDeliverySlot(
                              slot
                            )
                          }
                          className={`rounded-xl border px-3 py-3 text-xs font-medium ${
                            deliverySlot ===
                            slot
                              ? "border-[#0d5639] bg-[#0d5639] text-white"
                              : "border-[#dce2da] bg-white text-[#46504a]"
                          }`}
                        >
                          {slot}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>

              <aside className="h-fit rounded-[28px] border border-[#dce2da] bg-[#f4f7f1] p-6 lg:sticky lg:top-28">
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#7a847e]">
                  Today's order
                </p>

                <h3 className="mt-2 font-serif text-2xl">
                  Order summary
                </h3>

                <div className="mt-6 space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#667069]">
                      Buffalo Milk
                    </span>

                    <span className="font-semibold">
                      {quantity} L
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#667069]">
                      Milk
                    </span>

                    <span className="font-semibold">
                      {money(
                        displayedTotal
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#667069]">
                      Delivery
                    </span>

                    <span className="font-semibold text-[#0d5639]">
                      Free
                    </span>
                  </div>

                  <div className="border-t border-[#dce2da] pt-4">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-xs text-[#7a847e]">
                          Total
                        </p>

                        <p className="mt-1 font-serif text-3xl">
                          {money(
                            displayedTotal
                          )}
                        </p>
                      </div>

                      <Check
                        size={18}
                        className="text-[#0d5639]"
                      />
                    </div>
                  </div>
                </div>

                {deliverySlot ? (
                  <p className="mt-4 rounded-xl bg-white px-3 py-3 text-xs text-[#536058]">
                    Delivery:{" "}
                    <strong>
                      {deliverySlot}
                    </strong>
                  </p>
                ) : (
                  <p className="mt-4 rounded-xl border border-[#ead7b4] bg-[#fff9ed] px-3 py-3 text-xs font-semibold text-[#805d1d]">
                    Select a delivery slot
                    to continue.
                  </p>
                )}

                <button
                  disabled={!deliverySlot}
                  onClick={
                    placeOrder
                  }
                  className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#0d5639] text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Order Today
                  <ArrowRight size={17} />
                </button>
              </aside>
            </div>
          </div>
        </section>

        {/* ==================================================
            SUBSCRIPTION
        ================================================== */}

        <section
          id="subscriptions"
          className="scroll-mt-24 border-t border-[#dfe7dc] bg-[#eef5e9] px-5 py-20 md:px-8 lg:px-12"
        >
          <div className="mx-auto max-w-[1180px]">
            <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#0d5639]">
                  <Crown size={13} />
                  Daily subscription
                </div>

                <h2 className="mt-5 font-serif text-[44px] leading-[1] tracking-[-.04em] md:text-[60px]">
                  Your milk,
                  <br />
                  on autopilot.
                </h2>

                <p className="mt-5 max-w-[520px] text-[15px] leading-7 text-[#667069]">
                  Set a daily quantity and
                  delivery slot once. Pause,
                  resume or cancel whenever
                  you need.
                </p>

                <button
                  onClick={() => {
                    if (
                      !auth.currentUser
                    ) {
                      openLogin();
                      return;
                    }

                    loadSubscription();

                    setSubscriptionOpen(
                      true
                    );
                  }}
                  className="mt-7 inline-flex h-13 items-center gap-2 rounded-xl bg-[#0d5639] px-6 text-sm font-semibold text-white"
                >
                  {subscription?.status ===
                  "active"
                    ? "Manage Subscription"
                    : "Subscribe Now"}

                  <ArrowRight
                    size={16}
                  />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  [
                    "Daily delivery",
                    "Fresh milk scheduled every day.",
                  ],
                  [
                    "Flexible quantity",
                    "Change litres when your routine changes.",
                  ],
                  [
                    "Pause anytime",
                    "Temporarily stop without deleting your account.",
                  ],
                  [
                    "Cancel anytime",
                    "No lock-in. Cancel from your account.",
                  ],
                ].map(
                  ([title, description]) => (
                    <div
                      key={title}
                      className="rounded-2xl border border-[#d8e2d4] bg-white p-5"
                    >
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#e8f1e5] text-[#0d5639]">
                        <Check
                          size={17}
                        />
                      </div>

                      <h3 className="mt-4 font-semibold">
                        {title}
                      </h3>

                      <p className="mt-1 text-sm leading-6 text-[#6b756e]">
                        {description}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            SERVICE AREA
        ================================================== */}

        <section
          id="area"
          className="scroll-mt-24 border-t border-black/[.05] bg-[#faf8f2] px-5 py-20 md:px-8 lg:px-12"
        >
          <div className="mx-auto max-w-[1180px]">
            <div className="grid gap-10 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.28em] text-[#0d5639]">
                  Service area
                </p>

                <h2 className="mt-3 font-serif text-[42px] leading-[1.02] tracking-[-.04em] md:text-[56px]">
                  Fresh milk,
                  <br />
                  close to home.
                </h2>

                <p className="mt-5 max-w-[480px] text-[15px] leading-7 text-[#667069]">
                  GRJ Dairy delivers within
                  the radius configured by
                  the administrator. The
                  current live radius is{" "}
                  <strong>
                    {settings.delivery_radius_km}{" "}
                    KM
                  </strong>
                  .
                </p>
              </div>

              <div className="overflow-hidden rounded-[30px] border border-[#dce2da] bg-white">
                <div className="relative h-[330px] overflow-hidden bg-[#e7eee5]">
                  <div
                    className="absolute inset-0 opacity-40"
                    style={{
                      backgroundImage:
                        "linear-gradient(#cbd6c9 1px, transparent 1px), linear-gradient(90deg, #cbd6c9 1px, transparent 1px)",
                      backgroundSize:
                        "42px 42px",
                    }}
                  />

                  <div className="absolute left-1/2 top-1/2 h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0d5639]/20 bg-[#0d5639]/10" />

                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="grid h-12 w-12 place-items-center rounded-full border-4 border-white bg-[#0d5639] shadow-lg">
                      <MapPin
                        size={20}
                        className="text-white"
                      />
                    </div>
                  </div>

                  <div className="absolute left-5 top-5 rounded-xl border border-white/60 bg-white/90 px-4 py-3 backdrop-blur-md">
                    <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#7a847e]">
                      GRJ Dairy
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#0d5639]">
                      {
                        settings.delivery_radius_km
                      }{" "}
                      KM delivery area
                    </p>
                  </div>

                  {customerLat != null &&
                    customerLng !=
                      null && (
                      <div className="absolute bottom-5 right-5 rounded-xl border border-white/60 bg-white/90 px-4 py-3 backdrop-blur-md">
                        <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#7a847e]">
                          Your GPS
                        </p>

                        <p className="mt-1 text-xs font-semibold text-[#0d5639]">
                          {customerLat.toFixed(
                            5
                          )}
                          ,{" "}
                          {customerLng.toFixed(
                            5
                          )}
                        </p>
                      </div>
                    )}
                </div>

                <div className="p-6">
                  <button
                    onClick={
                      checkDeliveryArea
                    }
                    disabled={
                      checkingArea ||
                      locationLoading
                    }
                    className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#0d5639] text-sm font-semibold text-white disabled:opacity-60"
                  >
                    <LocateFixed
                      size={16}
                    />

                    {checkingArea ||
                    locationLoading
                      ? "Finding your location..."
                      : "Check My Location"}
                  </button>

                  {areaMessage && (
                    <div className="mt-4 rounded-xl bg-[#eaf3e8] px-4 py-3 text-sm font-medium text-[#0d5639]">
                      {areaMessage}
                    </div>
                  )}

                  {locationAccuracy !=
                    null && (
                    <p className="mt-3 text-center text-[11px] text-[#7a847e]">
                      GPS accuracy:{" "}
                      {Math.round(
                        locationAccuracy
                      )}{" "}
                      metres
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            HOW
        ================================================== */}

        <section
          id="how"
          className="scroll-mt-24 border-t border-black/[.05] bg-[#f3f5ef] px-5 py-24 md:px-8 lg:px-12"
        >
          <div className="mx-auto max-w-[1180px]">
            <p className="text-[10px] font-bold uppercase tracking-[.28em] text-[#0d5639]">
              How it works
            </p>

            <h2 className="mt-3 font-serif text-[42px] leading-[1.02] tracking-[-.04em] md:text-[58px]">
              Fresh milk,
              <br />
              without the hassle.
            </h2>

            <div className="mt-14">
              {[
                [
                  "01",
                  "Choose your quantity",
                  "Select exactly how much buffalo milk you need.",
                ],
                [
                  "02",
                  "Choose your delivery time",
                  "Pick a delivery window — no default slot is selected.",
                ],
                [
                  "03",
                  "Pay when it arrives",
                  "Simple Cash on Delivery with no complicated checkout.",
                ],
                [
                  "04",
                  "Receive fresh milk",
                  "Your buffalo milk arrives at your selected time.",
                ],
              ].map(
                ([number, title, description]) => (
                  <div
                    key={number}
                    className="grid border-t border-[#d7ddd5] py-10 md:grid-cols-[110px_1fr] md:gap-10"
                  >
                    <div className="font-serif text-4xl text-[#0d5639]">
                      {number}
                    </div>

                    <div>
                      <h3 className="font-serif text-3xl">
                        {title}
                      </h3>

                      <p className="mt-3 max-w-[620px] text-sm leading-6 text-[#667069]">
                        {description}
                      </p>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* ==================================================
            MILK
        ================================================== */}

        <section
          id="milk"
          className="relative min-h-[620px] scroll-mt-24 overflow-hidden"
        >
          <img
            src={HERO_IMAGE}
            alt="Fresh GRJ Dairy buffalo milk"
            className="absolute inset-0 h-full w-full object-cover object-[70%_center]"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#07140e]/85 via-[#07140e]/55 to-[#07140e]/15" />

          <div className="absolute inset-0 bg-gradient-to-t from-[#07140e]/60 via-transparent to-transparent" />

          <div className="relative z-10 mx-auto flex min-h-[620px] max-w-[1180px] items-center px-5 py-20 md:px-8 lg:px-12">
            <div className="max-w-[650px] text-white">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[.24em] backdrop-blur-md">
                Buffalo Milk
              </div>

              <h2 className="mt-6 font-serif text-[48px] leading-[.98] tracking-[-.05em] md:text-[70px]">
                Only Buffalo
                Milk.
                <br />

                <span className="text-[#d8ebaf]">
                  Nothing
                  Complicated.
                </span>
              </h2>

              <p className="mt-7 max-w-[560px] text-[16px] leading-7 text-white/80">
                Fresh buffalo milk
                delivered directly to
                your doorstep.
                Convenient delivery
                and Cash on Delivery.
              </p>

              <div className="mt-7 grid max-w-[600px] gap-3 sm:grid-cols-2">
                {[
                  "Fresh buffalo milk",
                  "Daily delivery",
                  "Flexible quantity",
                  "Cash on delivery",
                ].map(
                  (item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md"
                    >
                      <Check
                        size={14}
                        className="text-[#d8ebaf]"
                      />

                      <span className="text-sm font-medium">
                        {item}
                      </span>
                    </div>
                  )
                )}
              </div>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={
                    scrollToOrder
                  }
                  className="flex h-14 items-center justify-center gap-3 rounded-xl bg-white px-7 text-sm font-bold text-[#0d5639]"
                >
                  Order Buffalo Milk
                  <ArrowRight
                    size={17}
                  />
                </button>

                <button
                  onClick={() => {
                    if (
                      !auth.currentUser
                    ) {
                      openLogin();
                      return;
                    }

                    setSubscriptionOpen(
                      true
                    );
                  }}
                  className="flex h-14 items-center justify-center gap-3 rounded-xl border border-white/25 bg-white/10 px-7 text-sm font-semibold text-white"
                >
                  <Crown size={16} />
                  Subscribe Daily
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            ABOUT
        ================================================== */}

        <section
          id="about"
          className="scroll-mt-24 border-t border-black/[.05] bg-[#faf8f2] px-5 py-24 md:px-8 lg:px-12"
        >
          <div className="mx-auto max-w-[800px] text-center">
            <p className="text-[10px] font-bold uppercase tracking-[.28em] text-[#0d5639]">
              GRJ Dairy
            </p>

            <h2 className="mt-3 font-serif text-[42px] leading-[1.02] tracking-[-.04em] md:text-[58px]">
              Fresh buffalo
              milk,
              <br />
              delivered simply.
            </h2>

            <p className="mx-auto mt-6 max-w-[650px] text-[15px] leading-7 text-[#667069]">
              A straightforward milk
              delivery experience
              focused on fresh buffalo
              milk, convenient doorstep
              delivery and flexible daily
              subscriptions.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                onClick={
                  scrollToOrder
                }
                className="inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-[#0d5639] px-7 text-sm font-semibold text-white"
              >
                Order Milk Today
                <ArrowRight size={16} />
              </button>

              <button
                onClick={() => {
                  setStaffError("");
                  setStaffOpen(true);
                }}
                className="inline-flex h-13 items-center justify-center gap-2 rounded-xl border border-[#d8dfd6] bg-white px-7 text-sm font-semibold text-[#445049]"
              >
                <ShieldCheck
                  size={16}
                />
                Staff Login
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* ==================================================
          FOOTER
      ================================================== */}

      {/* =================================================
    FOOTER
================================================= */}

<footer className="bg-[#0d5639] px-5 py-12 text-white md:px-8 lg:px-12">

  <div className="mx-auto grid max-w-[1180px] gap-10 md:grid-cols-4">

    {/* BRAND */}
    <div className="md:col-span-2">

      <div className="font-serif text-3xl font-bold tracking-[-0.06em]">
        GRJ
      </div>

      <div className="mt-1 text-[7px] font-semibold tracking-[0.42em] text-white/60">
        DAIRY
      </div>

      <p className="mt-4 max-w-[360px] text-sm leading-6 text-white/60">
        Fresh buffalo milk delivered daily.
        Quality milk, simple ordering and reliable doorstep delivery.
      </p>

      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
          Managed By
        </p>

        <p className="mt-2 text-base font-semibold">
         GANESH REDDY
        </p>

        <p className="mt-1 text-sm text-white/60">
          Founder • GRJ Dairy
        </p>
      </div>

    </div>

    {/* QUICK LINKS */}
    <div>

      <h3 className="text-sm font-semibold">
        Quick Links
      </h3>

      <div className="mt-5 flex flex-col gap-3 text-sm text-white/65">

        <button
          onClick={() => scrollToSection("home")}
          className="w-fit transition hover:text-white"
        >
          Home
        </button>

        <button
          onClick={scrollToOrder}
          className="w-fit transition hover:text-white"
        >
          Order Milk
        </button>

        <button
          onClick={() => scrollToSection("area")}
          className="w-fit transition hover:text-white"
        >
          Service Area
        </button>

        <button
          onClick={() => {
            if (authenticatedUserId) {
              setLoginOpen(true);
            } else {
              openLogin();
            }
          }}
          className="w-fit transition hover:text-white"
        >
          My Account
        </button>

      </div>

    </div>

    {/* CONTACT */}
    <div>

      <h3 className="text-sm font-semibold">
        Contact
      </h3>

      <div className="mt-5 space-y-4 text-sm">

        <a
          href="tel:9121410521"
          className="block text-white/65 transition hover:text-white"
        >
          📞 9121410521
        </a>

        <a
          href="mailto:ganeshreddyganeshreddy853@gmail.com"
          className="block break-all text-white/65 transition hover:text-white"
        >
          ✉ ganeshreddyganeshreddy853@gmail.com
        </a>

        <p className="text-white/65">
          📍 Dwarakanagaram,Andhra Pradesh, India
        </p>

      </div>

    </div>

  </div>

  {/* BOTTOM */}
  <div className="mx-auto mt-10 flex max-w-[1180px] flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/40 md:flex-row md:items-center md:justify-between">

    <p>
      © {new Date().getFullYear()} GRJ Dairy. All rights reserved.
    </p>

    <p>
      Fresh Buffalo Milk • Doorstep Delivery
    </p>

  </div>

</footer>

      {/* ==================================================
          CHECKOUT
      ================================================== */}

      {checkoutOpen && (
        <Modal>
          <div className="w-full max-w-[620px] rounded-t-[28px] bg-[#faf8f2] p-6 shadow-2xl md:rounded-[28px] md:p-8">
            <ModalTitle
              title="Complete your order"
              onClose={() =>
                setCheckoutOpen(
                  false
                )
              }
            />

            <div className="mt-7 grid gap-3">
              <input
                value={
                  customerName
                }
                onChange={(event) =>
                  setCustomerName(
                    event.target
                      .value
                  )
                }
                placeholder="Full name"
                className="input"
              />

              <input
                value={
                  customerPhone
                }
                onChange={(event) =>
                  setCustomerPhone(
                    event.target.value
                      .replace(
                        /\D/g,
                        ""
                      )
                      .slice(
                        0,
                        10
                      )
                  )
                }
                placeholder="10-digit mobile number"
                inputMode="numeric"
                className="input"
              />

              <textarea
                value={
                  customerAddress
                }
                onChange={(event) =>
                  setCustomerAddress(
                    event.target
                      .value
                  )
                }
                placeholder="Complete delivery address"
                rows={3}
                className="resize-none rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm outline-none"
              />

              <button
                onClick={
                  selectCustomerLocation
                }
                disabled={
                  locationLoading
                }
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#cfdccd] bg-[#edf5e9] text-sm font-semibold text-[#0d5639] disabled:opacity-60"
              >
                <LocateFixed
                  size={16}
                />

                {locationLoading
                  ? "Finding your location..."
                  : "Use my current location"}
              </button>

              {customerLat !=
                null &&
                customerLng !=
                  null && (
                  <div className="rounded-xl border border-[#cfe0ca] bg-[#edf5e9] p-4">
                    <div className="flex items-start gap-3">
                      <MapPin
                        size={17}
                        className="mt-0.5 text-[#0d5639]"
                      />

                      <div>
                        <p className="text-sm font-semibold text-[#0d5639]">
                          Location captured
                        </p>

                        <p className="mt-1 text-xs leading-5 text-[#657168]">
                          GPS:{" "}
                          {customerLat.toFixed(
                            6
                          )}
                          ,{" "}
                          {customerLng.toFixed(
                            6
                          )}
                        </p>

                        {locationAccuracy !=
                          null && (
                          <p className="mt-1 text-[11px] text-[#7a847e]">
                            Accuracy:{" "}
                            {Math.round(
                              locationAccuracy
                            )}{" "}
                            metres
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
            </div>

            <div className="mt-5 rounded-2xl border border-[#dce2da] bg-white p-5">
              <div className="flex justify-between text-sm">
                <span className="text-[#667069]">
                  Quantity
                </span>

                <strong>
                  {quantity} L
                </strong>
              </div>

              <div className="mt-3 flex justify-between text-sm">
                <span className="text-[#667069]">
                  Delivery slot
                </span>

                <strong>
                  {deliverySlot ||
                    "Not selected"}
                </strong>
              </div>

              <div className="mt-4 border-t border-[#e5e8e3] pt-4">
                <div className="flex justify-between">
                  <strong>
                    Total
                  </strong>

                  <span className="font-serif text-2xl">
                    {money(
                      displayedTotal
                    )}
                  </span>
                </div>

                <p className="mt-1 text-right text-[11px] text-[#7a847e]">
                  Cash on Delivery
                </p>
              </div>
            </div>

            <button
              onClick={
                submitOrder
              }
              disabled={
                isSubmitting
              }
              className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#0d5639] text-sm font-semibold text-white disabled:opacity-60"
            >
              {isSubmitting
                ? "Checking location & placing order..."
                : "Place Order"}

              <ArrowRight
                size={17}
              />
            </button>

            {orderMessage && (
              <div className="mt-4 rounded-xl bg-[#fff9ed] px-4 py-3 text-center text-xs font-semibold text-[#805d1d]">
                {orderMessage}
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* ==================================================
          ORDER SUCCESS
      ================================================== */}

      {orderSuccessOpen &&
        lastOrder && (
          <Modal>
            <div className="w-full max-w-[500px] rounded-[28px] bg-[#faf8f2] p-6 shadow-2xl md:p-8">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#e2f0df]">
                <Check
                  size={30}
                  className="text-[#0d5639]"
                />
              </div>

              <div className="mt-6 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[.25em] text-[#0d5639]">
                  Order confirmed
                </p>

                <h2 className="mt-2 font-serif text-3xl">
                  Your order has
                  been placed.
                </h2>
              </div>

              <div className="mt-7 rounded-2xl border border-[#dce2da] bg-white p-5">
                <SettingRow
                  label="Order number"
                  value={
                    lastOrder.order_number
                  }
                />

                <SettingRow
                  label="Quantity"
                  value={`${lastOrder.quantity_litres} L`}
                />

                <SettingRow
                  label="Delivery"
                  value={
                    lastOrder.slot
                  }
                />

                <SettingRow
                  label="Distance"
                  value={`${lastOrder.distance_km} KM`}
                />

                <SettingRow
                  label="Total"
                  value={money(
                    lastOrder.total_payable
                  )}
                />
              </div>

              {lastOrder.status !==
                "Cancelled" && (
                <button
                  onClick={() =>
                    cancelOrder(
                      lastOrder
                    )
                  }
                  disabled={
                    isCancelling
                  }
                  className="mt-5 h-12 w-full rounded-xl border border-red-200 bg-white text-sm font-semibold text-red-600"
                >
                  {isCancelling
                    ? "Cancelling..."
                    : "Cancel Order"}
                </button>
              )}

              <button
                onClick={() =>
                  setOrderSuccessOpen(
                    false
                  )
                }
                className="mt-3 h-12 w-full rounded-xl bg-[#0d5639] text-sm font-semibold text-white"
              >
                Continue
              </button>
            </div>
          </Modal>
        )}

      {/* ==================================================
          ACCOUNT
      ================================================== */}

      {loginOpen && (
        <Modal>
          <div className="w-full max-w-[460px] rounded-[28px] bg-[#faf8f2] p-6 shadow-2xl md:p-8">
            <ModalTitle
              title={
                authenticatedUserId
                  ? "Your account"
                  : isRegistering
                  ? "Create your account"
                  : "Welcome back"
              }
              onClose={
                closeLogin
              }
            />

            {authenticatedUserId ? (
              <div className="mt-8">
                <div className="rounded-2xl border border-[#dce2da] bg-white p-5">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-full bg-[#e5eee2]">
                      <UserRound
                        size={19}
                        className="text-[#0d5639]"
                      />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-[#0d5639]">
                        {firebaseUser?.displayName ||
                          firebaseUser?.email ||
                          "GRJ Customer"}
                      </p>

                      <p className="mt-1 text-xs text-[#7a847e]">
                        {
                          firebaseUser?.email
                        }
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setMyOrdersOpen(
                      (value) =>
                        !value
                    );

                    if (
                      !myOrdersOpen
                    ) {
                      loadMyOrders();
                    }
                  }}
                  className="mt-4 h-12 w-full rounded-xl border border-[#dce2da] bg-white text-sm font-semibold text-[#0d5639]"
                >
                  {myOrdersOpen
                    ? "Hide my orders"
                    : "My orders"}
                </button>

                {myOrdersOpen && (
                  <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                    {ordersLoading ? (
                      <Loading />
                    ) : myOrders.length ===
                      0 ? (
                      <Empty text="No orders yet." />
                    ) : (
                      myOrders.map(
                        (order) => (
                          <div
                            key={
                              order.id
                            }
                            className="rounded-xl border border-[#e8ece5] bg-white p-3"
                          >
                            <div className="flex justify-between text-xs">
                              <strong className="text-[#0d5639]">
                                {
                                  order.order_number
                                }
                              </strong>

                              <span>
                                {
                                  order.status
                                }
                              </span>
                            </div>

                            <p className="mt-2 text-sm">
                              {
                                order.quantity_litres
                              }{" "}
                              L ·{" "}
                              {
                                order.slot
                              }{" "}
                              ·{" "}
                              {money(
                                order.total_payable
                              )}
                            </p>

                            {![
                              "Delivered",
                              "Cancelled",
                            ].includes(
                              order.status
                            ) && (
                              <button
                                onClick={() =>
                                  cancelOrder(
                                    order
                                  )
                                }
                                className="mt-2 text-xs font-semibold text-red-600"
                              >
                                Cancel order
                              </button>
                            )}
                          </div>
                        )
                      )
                    )}
                  </div>
                )}

                <div className="mt-4 rounded-2xl border border-[#cfe0ca] bg-[#edf5e9] p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#0d5639]">
                        Daily subscription
                      </p>

                      <p className="mt-1 text-xs text-[#647168]">
                        {subscription?.status ||
                          "Not active"}
                      </p>
                    </div>

                    <Crown
                      size={19}
                      className="text-[#0d5639]"
                    />
                  </div>

                  <button
                    onClick={() =>
                      setSubscriptionOpen(
                        true
                      )
                    }
                    className="mt-3 h-10 w-full rounded-xl bg-white text-xs font-bold text-[#0d5639]"
                  >
                    Manage subscription
                  </button>
                </div>

                <button
                  onClick={async () => {
                    await signOut(
                      auth
                    );

                    closeLogin();
                  }}
                  className="mt-4 h-12 w-full rounded-xl border border-red-200 bg-white text-sm font-semibold text-red-600"
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={
                    loginWithGoogle
                  }
                  disabled={
                    isAuthenticating
                  }
                  className="mt-7 flex h-14 w-full items-center justify-center gap-3 rounded-xl border border-[#dce2da] bg-white text-sm font-semibold"
                >
                  Continue with Google
                </button>

                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#dce2da]" />

                  <span className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#8a938d]">
                    or
                  </span>

                  <div className="h-px flex-1 bg-[#dce2da]" />
                </div>

                {isRegistering && (
                  <input
                    value={
                      customerName
                    }
                    onChange={(event) =>
                      setCustomerName(
                        event.target
                          .value
                      )
                    }
                    placeholder="Full name"
                    className="input"
                  />
                )}

                <input
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(
                      event.target
                        .value
                    )
                  }
                  placeholder="Email address"
                  className="input mt-3"
                />

                <input
                  type="password"
                  value={password}
                  onChange={(event) =>
                    setPassword(
                      event.target
                        .value
                    )
                  }
                  placeholder="Password"
                  className="input mt-3"
                  onKeyDown={(event) => {
                    if (
                      event.key ===
                      "Enter"
                    ) {
                      isRegistering
                        ? registerWithEmail()
                        : loginWithEmail();
                    }
                  }}
                />

                <button
                  onClick={
                    isRegistering
                      ? registerWithEmail
                      : loginWithEmail
                  }
                  disabled={
                    isAuthenticating
                  }
                  className="mt-5 h-14 w-full rounded-xl bg-[#0d5639] text-sm font-semibold text-white"
                >
                  {isAuthenticating
                    ? "Please wait..."
                    : isRegistering
                    ? "Create Account"
                    : "Login"}
                </button>

                <button
                  onClick={() => {
                    setIsRegistering(
                      (value) =>
                        !value
                    );

                    setLoginMessage(
                      ""
                    );
                  }}
                  className="mt-4 w-full text-sm font-semibold text-[#0d5639]"
                >
                  {isRegistering
                    ? "Already have an account? Login"
                    : "New customer? Create an account"}
                </button>

                {loginMessage && (
                  <div className="mt-4 rounded-xl bg-[#fff9ed] px-4 py-3 text-center text-xs font-semibold text-[#805d1d]">
                    {loginMessage}
                  </div>
                )}
              </>
            )}
          </div>
        </Modal>
      )}

      {/* ==================================================
          SUBSCRIPTION MODAL
      ================================================== */}

      {subscriptionOpen && (
        <Modal>
          <div className="w-full max-w-[560px] rounded-[28px] bg-[#faf8f2] p-6 shadow-2xl md:p-8">
            <ModalTitle
              title="Daily milk subscription"
              onClose={() =>
                setSubscriptionOpen(
                  false
                )
              }
            />

            <div className="mt-7 rounded-2xl border border-[#cfe0ca] bg-[#edf5e9] p-5">
              <div className="flex items-start gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-white text-[#0d5639]">
                  <Crown
                    size={19}
                  />
                </div>

                <div>
                  <p className="font-semibold text-[#0d5639]">
                    Daily doorstep
                    delivery
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#637068]">
                    {subscription?.status ===
                    "active"
                      ? "Your subscription is active."
                      : "Choose your quantity and slot to start."}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <Field label="Daily quantity">
                <div className="flex h-14 items-center justify-between rounded-xl border border-[#dce2da] bg-white px-2">
                  <button
                    onClick={() =>
                      setSubscriptionQty(
                        (value) =>
                          Math.max(
                            0.5,
                            Number(
                              (
                                value -
                                0.5
                              ).toFixed(
                                1
                              )
                            )
                          )
                      )
                    }
                    className="grid h-10 w-10 place-items-center rounded-lg bg-[#eef2ec] text-[#0d5639]"
                  >
                    <Minus
                      size={16}
                    />
                  </button>

                  <strong>
                    {
                      subscriptionQty
                    }{" "}
                    L / day
                  </strong>

                  <button
                    onClick={() =>
                      setSubscriptionQty(
                        (value) =>
                          Number(
                            (
                              value +
                              0.5
                            ).toFixed(
                              1
                            )
                          )
                      )
                    }
                    className="grid h-10 w-10 place-items-center rounded-lg bg-[#e5eee2] text-[#0d5639]"
                  >
                    <Plus
                      size={16}
                    />
                  </button>
                </div>
              </Field>

              <div className="mt-5">
                <Field label="Daily delivery slot">
                  <select
                    value={
                      subscriptionSlot
                    }
                    onChange={(event) =>
                      setSubscriptionSlot(
                        event.target
                          .value
                      )
                    }
                    className="input"
                  >
                    <option value="">
                      Choose a slot
                    </option>

                    {DELIVERY_SLOTS.map(
                      (slot) => (
                        <option
                          key={slot}
                          value={slot}
                        >
                          {slot}
                        </option>
                      )
                    )}
                  </select>
                </Field>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[#dce2da] bg-white p-5">
              <div className="flex justify-between text-sm">
                <span className="text-[#68736c]">
                  Estimated daily
                  amount
                </span>

                <strong>
                  {money(
                    subscriptionQty *
                      settings.milk_price_per_litre
                  )}
                </strong>
              </div>

              <div className="mt-2 flex justify-between text-sm">
                <span className="text-[#68736c]">
                  30-day estimate
                </span>

                <strong>
                  {money(
                    subscriptionQty *
                      settings.milk_price_per_litre *
                      30
                  )}
                </strong>
              </div>

              <p className="mt-3 text-[11px] leading-5 text-[#7a847e]">
                Cash on Delivery is used
                for the GRJ Dairy
                subscription flow.
              </p>
            </div>

            {subscription?.status && (
              <div className="mt-5 flex gap-2">
                {subscription.status ===
                  "active" && (
                  <button
                    onClick={() =>
                      updateSubscriptionStatus(
                        "paused"
                      )
                    }
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#dce2da] bg-white text-xs font-semibold"
                  >
                    <PauseCircle
                      size={15}
                    />
                    Pause
                  </button>
                )}

                {subscription.status ===
                  "paused" && (
                  <button
                    onClick={() =>
                      updateSubscriptionStatus(
                        "active"
                      )
                    }
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#cfe0ca] bg-[#edf5e9] text-xs font-semibold text-[#0d5639]"
                  >
                    <PlayCircle
                      size={15}
                    />
                    Resume
                  </button>
                )}

                {subscription.status !==
                  "cancelled" && (
                  <button
                    onClick={() =>
                      updateSubscriptionStatus(
                        "cancelled"
                      )
                    }
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white text-xs font-semibold text-red-600"
                  >
                    <Ban
                      size={15}
                    />
                    Cancel
                  </button>
                )}
              </div>
            )}

            <button
              onClick={
                saveSubscription
              }
              disabled={
                subscriptionLoading
              }
              className="mt-5 h-13 w-full rounded-xl bg-[#0d5639] text-sm font-semibold text-white"
            >
              {subscriptionLoading
                ? "Saving..."
                : subscription?.status ===
                  "active"
                ? "Save Changes"
                : "Start Subscription"}
            </button>
          </div>
        </Modal>
      )}

      {/* ==================================================
          STAFF LOGIN
      ================================================== */}

      {staffOpen && (
        <Modal>
          <div className="w-full max-w-[440px] rounded-[28px] bg-[#faf8f2] p-6 shadow-2xl md:p-8">
            <ModalTitle
              title="Staff access"
              onClose={() =>
                setStaffOpen(
                  false
                )
              }
            />

            <div className="mt-7 rounded-2xl border border-[#cfe0ca] bg-[#edf5e9] p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={18}
                  className="mt-0.5 text-[#0d5639]"
                />

                <div>
                  <p className="text-sm font-semibold text-[#0d5639]">
                    Secure staff login
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#647168]">
                    Admin and Delivery Boy
                    credentials are
                    validated server-side
                    through the database.
                  </p>
                </div>
              </div>
            </div>

            <input
              type="email"
              value={
                staffEmail
              }
              onChange={(event) =>
                setStaffEmail(
                  event.target
                    .value
                )
              }
              placeholder="Staff email"
              className="input mt-5"
            />

            <input
              type="password"
              value={
                staffPassword
              }
              onChange={(event) =>
                setStaffPassword(
                  event.target
                    .value
                )
              }
              placeholder="Password"
              className="input mt-3"
              onKeyDown={(event) => {
                if (
                  event.key ===
                  "Enter"
                ) {
                  staffLogin();
                }
              }}
            />

            <button
              onClick={
                staffLogin
              }
              className="mt-5 h-13 w-full rounded-xl bg-[#0d5639] text-sm font-semibold text-white"
            >
              Open Staff Panel
            </button>

            {staffError && (
              <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-600">
                {staffError}
              </p>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

/* =========================================================
   UI COMPONENTS
========================================================= */

function Modal({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm md:items-center md:p-5">
      <div className="max-h-[94vh] w-full overflow-y-auto md:max-w-fit">
        {children}
      </div>
    </div>
  );
}

function ModalTitle({
  title,
  onClose,
}: {
  title: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start justify-between">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[.25em] text-[#0d5639]">
          GRJ Dairy
        </p>

        <h2 className="mt-2 font-serif text-3xl">
          {title}
        </h2>
      </div>

      <button
        onClick={onClose}
        className="grid h-10 w-10 place-items-center rounded-xl border border-[#dce2da] bg-white"
      >
        <X size={18} />
      </button>
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#dce3da] bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf5e9] text-[#0d5639]">
          {icon}
        </div>

        <span className="text-2xl font-serif">
          {value}
        </span>
      </div>

      <p className="mt-4 text-xs font-semibold uppercase tracking-[.14em] text-[#7a847e]">
        {label}
      </p>
    </div>
  );
}

function Panel({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[24px] border border-[#dce3da] bg-white p-5 md:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl">
            {title}
          </h2>

          {subtitle && (
            <p className="mt-1 max-w-[700px] text-xs leading-5 text-[#728078]">
              {subtitle}
            </p>
          )}
        </div>

        {action}
      </div>

      {children}
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-semibold">
      <span className="mb-2 block text-[#46504a]">
        {label}
      </span>

      {children}
    </label>
  );
}

function SettingRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#edf0ec] pb-3 last:border-0">
      <span className="text-sm text-[#6c776f]">
        {label}
      </span>

      <strong className="text-right text-sm text-[#26302a]">
        {value}
      </strong>
    </div>
  );
}

function Health({
  label,
  ok,
  text,
}: {
  label: string;
  ok: boolean;
  text: string;
}) {
  return (
    <div className="flex gap-3 rounded-xl border border-[#e4e9e2] p-4">
      <div
        className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${
          ok
            ? "bg-[#e7f2e3] text-[#0d5639]"
            : "bg-[#fff1e5] text-[#9a5b1b]"
        }`}
      >
        {ok ? (
          <Check size={15} />
        ) : (
          <Settings size={15} />
        )}
      </div>

      <div>
        <p className="text-sm font-semibold">
          {label}
        </p>

        <p className="mt-1 text-xs text-[#718078]">
          {text}
        </p>
      </div>
    </div>
  );
}

function OrderTable({
  orders,
  onStatus,
}: {
  orders: any[];
  onStatus: (
    id: string,
    status: string
  ) => void;
}) {
  if (orders.length === 0) {
    return (
      <Empty text="No orders found." />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead>
          <tr className="border-b border-[#e5e9e3] text-xs uppercase tracking-wider text-[#7a847e]">
            <th className="px-3 py-3">
              Order
            </th>

            <th className="px-3 py-3">
              Customer
            </th>

            <th className="px-3 py-3">
              Qty
            </th>

            <th className="px-3 py-3">
              Slot
            </th>

            <th className="px-3 py-3">
              Total
            </th>

            <th className="px-3 py-3">
              Status
            </th>

            <th className="px-3 py-3">
              Action
            </th>
          </tr>
        </thead>

        <tbody>
          {orders.map(
            (order) => (
              <tr
                key={order.id}
                className="border-b border-[#eef1ed]"
              >
                <td className="px-3 py-4 font-semibold text-[#0d5639]">
                  {
                    order.order_number
                  }
                </td>

                <td className="px-3 py-4">
                  {order.customer_name ||
                    "—"}
                </td>

                <td className="px-3 py-4">
                  {
                    order.quantity_litres
                  }{" "}
                  L
                </td>

                <td className="px-3 py-4">
                  {order.slot ||
                    "—"}
                </td>

                <td className="px-3 py-4">
                  {money(
                    order.total_payable
                  )}
                </td>

                <td className="px-3 py-4">
                  <span className="rounded-full bg-[#eef3ec] px-2.5 py-1 text-xs font-semibold text-[#496050]">
                    {
                      order.status
                    }
                  </span>
                </td>

                <td className="px-3 py-4">
                  <select
                    value={
                      order.status
                    }
                    onChange={(
                      event
                    ) =>
                      onStatus(
                        order.id,
                        event.target
                          .value
                      )
                    }
                    className="rounded-lg border border-[#dce3da] bg-white px-2 py-2 text-xs"
                  >
                    {STATUS_OPTIONS.map(
                      (status) => (
                        <option
                          key={
                            status
                          }
                          value={
                            status
                          }
                        >
                          {status}
                        </option>
                      )
                    )}
                  </select>
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
}

function DeliveryCard({
  order,
  onStatus,
  onLocation,
}: {
  order: any;
  onStatus: (
    order: any,
    status: string
  ) => void;
  onLocation: (
    order: any
  ) => void;
}) {
  return (
    <div className="rounded-[24px] border border-[#dce3da] bg-white p-5 md:p-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#eaf3e8] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0d5639]">
              {order.status}
            </span>

            <span className="text-xs text-[#7b857e]">
              {
                order.order_number
              }
            </span>
          </div>

          <h3 className="mt-3 font-serif text-2xl">
            {order.customer_name ||
              "Customer"}
          </h3>

          <p className="mt-1 text-sm text-[#647068]">
            {order.address ||
              "No address"}
          </p>
        </div>

        <div className="rounded-2xl bg-[#f4f7f1] p-4 md:min-w-[190px]">
          <p className="text-xs text-[#7a847e]">
            Collect Cash
          </p>

          <p className="mt-1 font-serif text-2xl">
            {money(
              order.total_payable
            )}
          </p>

          <p className="mt-1 text-xs text-[#7a847e]">
            {
              order.quantity_litres
            }{" "}
            L · {order.slot}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <a
          href={`tel:${
            order.phone || ""
          }`}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#dce3da] bg-white px-4 text-xs font-semibold"
        >
          <Phone size={15} />
          Call
        </a>

        <button
          onClick={() =>
            onLocation(
              order
            )
          }
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#dce3da] bg-white px-4 text-xs font-semibold"
        >
          <Navigation
            size={15}
          />
          Update location
        </button>

        {order.status ===
          "Confirmed" && (
          <button
            onClick={() =>
              onStatus(
                order,
                "Assigned"
              )
            }
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#edf5e9] px-4 text-xs font-semibold text-[#0d5639]"
          >
            Accept delivery
          </button>
        )}

        {order.status ===
          "Assigned" && (
          <button
            onClick={() =>
              onStatus(
                order,
                "Picked Up"
              )
            }
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0d5639] px-4 text-xs font-semibold text-white"
          >
            Picked Up
          </button>
        )}

        {order.status ===
          "Picked Up" && (
          <button
            onClick={() =>
              onStatus(
                order,
                "Out for Delivery"
              )
            }
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0d5639] px-4 text-xs font-semibold text-white"
          >
            Out for Delivery
          </button>
        )}

        {order.status ===
          "Out for Delivery" && (
          <button
            onClick={() =>
              onStatus(
                order,
                "Delivered"
              )
            }
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#0d5639] px-4 text-xs font-semibold text-white"
          >
            <Check size={15} />
            Delivered
          </button>
        )}
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="rounded-2xl border border-[#dce3da] bg-white p-6 text-sm text-[#6f7a72]">
      Loading…
    </div>
  );
}

function Empty({
  text,
}: {
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#d5ddd3] bg-[#fbfcfa] p-8 text-center text-sm text-[#748078]">
      {text}
    </div>
  );
}

function StaffShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

function StaffHeader({
  role,
  onLogout,
  onRefresh,
}: {
  role: "admin" | "delivery";
  onLogout: () => void;
  onRefresh: () => void;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-black/[.06] bg-[#fafcf8]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between px-5 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#0d5639] text-white">
            {role ===
            "admin" ? (
              <ShieldCheck
                size={19}
              />
            ) : (
              <Truck size={19} />
            )}
          </div>

          <div>
            <p className="font-serif text-xl leading-none">
              GRJ Dairy
            </p>

            <p className="mt-1 text-[9px] font-bold uppercase tracking-[.2em] text-[#78837b]">
              {role} panel
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onRefresh}
            className="grid h-10 w-10 place-items-center rounded-xl border border-[#dce3da] bg-white"
          >
            <RefreshCw
              size={16}
            />
          </button>

          <button
            onClick={onLogout}
            className="flex h-10 items-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-xs font-semibold text-red-600"
          >
            <LogOut
              size={15}
            />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}