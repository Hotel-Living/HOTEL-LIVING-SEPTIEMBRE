import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// CORS headers (mandatory)
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, Idempotency-Key",
};

// Helpers
const json = (data: any, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });

function loc(en: string, es: string, pt: string, ro: string) {
  return { en, es, pt, ro };
}

function error(code: string, messages: { en: string; es: string; pt: string; ro: string }, status = 400, details: Record<string, any> = {}) {
  return json(
    {
      success: false,
      error: { code, message: messages, details },
      timestamp: new Date().toISOString(),
    },
    status,
  );
}

async function getSupabaseForRequest(req: Request) {
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Missing Supabase URL or ANON key envs");
  }
  const authHeader = req.headers.get("Authorization") || "";
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });
}

async function requireAuth(req: Request) {
  const supabase = await getSupabaseForRequest(req);
  const { data } = await supabase.auth.getUser();
  if (!data?.user) {
    throw new Response(
      JSON.stringify({
        success: false,
        error: {
          code: "ROLE_NOT_ALLOWED",
          message: loc(
            "Authentication required",
            "Autenticación requerida",
            "Autenticação necessária",
            "Autentificare necesară",
          ),
          details: {},
        },
        timestamp: new Date().toISOString(),
      }),
      { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } },
    );
  }
  return { supabase, user: data.user };
}

async function sha256Hex(input: string) {
  const enc = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", enc);
  const bytes = Array.from(new Uint8Array(digest));
  return bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function withIdempotency(req: Request, handler: (ctx: { supabase: any; userId: string }) => Promise<Response>) {
  const { supabase, user } = await requireAuth(req);
  const key = req.headers.get("Idempotency-Key");
  if (!key) {
    return error(
      "VALIDATION_ERROR",
      loc(
        "Idempotency-Key header is required",
        "Se requiere el encabezado Idempotency-Key",
        "Cabeçalho Idempotency-Key é obrigatório",
        "Antetul Idempotency-Key este obligatoriu",
      ),
      422,
    );
  }
  const url = new URL(req.url);
  const body = req.method === "GET" ? "" : await req.clone().text();
  const bodyHash = await sha256Hex(body);

  // Try to fetch existing key
  const { data: existing, error: exErr } = await supabase
    .from("idempotency_keys")
    .select("status,response")
    .eq("user_id", user.id)
    .eq("key", key)
    .maybeSingle();

  if (exErr) {
    console.error("Idempotency fetch error", exErr);
  }

  if (existing?.status === "completed" && existing.response) {
    // Return stored response
    return json({ ...existing.response, timestamp: new Date().toISOString() }, 200);
  }

  // Insert pending if not present
  if (!existing) {
    const { error: insErr } = await supabase.from("idempotency_keys").insert({
      user_id: user.id,
      key,
      method: req.method,
      path: url.pathname,
      body_hash: bodyHash,
      status: "pending",
    });
    if (insErr) {
      console.warn("Idempotency insert warning", insErr);
    }
  }

  const res = await handler({ supabase, userId: user.id });

  // Store response on success (2xx)
  try {
    if (res.ok) {
      const payload = await res.clone().json();
      await supabase
        .from("idempotency_keys")
        .update({ status: "completed", response: payload })
        .eq("user_id", user.id)
        .eq("key", key);
    } else {
      await supabase
        .from("idempotency_keys")
        .update({ status: "failed" })
        .eq("user_id", user.id)
        .eq("key", key);
    }
  } catch (e) {
    console.error("Idempotency finalize error", e);
  }

  return res;
}

function notFound() {
  return error(
    "RESOURCE_NOT_FOUND",
    loc(
      "Resource not found",
      "Recurso no encontrado",
      "Recurso não encontrado",
      "Resursa nu a fost găsită",
    ),
    404,
  );
}

// Route handlers
async function handleGetHotels(req: Request) {
  const supabase = await getSupabaseForRequest(req);
  const url = new URL(req.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("hotels")
    .select("id,name,description,country,city,address,main_image_url,property_type,style,price_per_month,status,check_in_weekday,created_at,updated_at", { count: "exact" })
    .eq("status", "approved");

  const country = url.searchParams.get("country");
  const city = url.searchParams.get("city");
  if (country) query = query.eq("country", country);
  if (city) query = query.eq("city", city);

  const { data, error: qErr, count } = await query.range(from, to);
  if (qErr) {
    return error("VALIDATION_ERROR", loc("Invalid filters", "Filtros inválidos", "Filtros inválidos", "Filtre nevalide"), 422, { message: qErr.message });
  }

  return json({ hotels: data || [], pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) }, timestamp: new Date().toISOString() }, 200);
}

async function handleGetHotelById(req: Request, id: string) {
  const supabase = await getSupabaseForRequest(req);
  const { data, error: qErr } = await supabase
    .from("hotels")
    .select("id,name,description,country,city,address,main_image_url,property_type,style,price_per_month,status,check_in_weekday,created_at,updated_at")
    .eq("id", id)
    .maybeSingle();
  if (qErr || !data) return notFound();
  return json({ hotel: data, timestamp: new Date().toISOString() }, 200);
}

async function handleGetHotelPackages(req: Request, id: string) {
  const supabase = await getSupabaseForRequest(req);
  const url = new URL(req.url);
  const availableOnly = url.searchParams.get("available_only") === "true";
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("availability_packages")
    .select("id,hotel_id,start_date,end_date,duration_days,total_rooms,available_rooms,base_price_usd,price_increase_pct,round_step,created_at,updated_at", { count: "exact" })
    .eq("hotel_id", id);
  if (availableOnly) query = query.gt("available_rooms", 0);

  const { data, error: qErr, count } = await query.range(from, to);
  if (qErr) return error("VALIDATION_ERROR", loc("Invalid filters", "Filtros inválidos", "Filtros inválidos", "Filtre nevalide"), 422, { message: qErr.message });

  return json({ packages: data || [], pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) }, timestamp: new Date().toISOString() }, 200);
}

async function handleGetBookings(req: Request) {
  const { supabase, user } = await requireAuth(req);
  const url = new URL(req.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || 20)));
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("bookings")
    .select("id,user_id,package_id,check_in,check_out,guest_count,total_price,status,payment_status,payment_timestamp,referral_code_used,created_at,updated_at", { count: "exact" })
    .eq("user_id", user.id);

  const status = url.searchParams.get("status");
  if (status) query = query.eq("status", status);

  const { data, error: qErr, count } = await query.range(from, to);
  if (qErr) return error("VALIDATION_ERROR", loc("Invalid filters", "Filtros inválidos", "Filtros inválidos", "Filtre nevalide"), 422, { message: qErr.message });

  return json({ bookings: data || [], pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) }, timestamp: new Date().toISOString() }, 200);
}

async function handleGetBooking(req: Request, id: string) {
  const { supabase, user } = await requireAuth(req);
  const { data, error: qErr } = await supabase
    .from("bookings")
    .select("id,user_id,package_id,check_in,check_out,guest_count,total_price,status,payment_status,payment_timestamp,referral_code_used,created_at,updated_at")
    .eq("id", id)
    .maybeSingle();
  if (qErr || !data) return notFound();
  if (data.user_id !== user.id) return error("ROLE_NOT_ALLOWED", loc("Forbidden", "Prohibido", "Proibido", "Interzis"), 403);
  return json({ booking: data, timestamp: new Date().toISOString() }, 200);
}

async function handleCreateBooking(req: Request) {
  return withIdempotency(req, async ({ supabase, userId }) => {
    const body = await req.json().catch(() => ({}));
    const { package_id, check_in, check_out, guest_count = 1, referral_code_used } = body || {};
    if (!package_id || !check_in || !check_out) {
      return error("VALIDATION_ERROR", loc("Missing required fields", "Faltan campos requeridos", "Campos obrigatórios ausentes", "Câmpuri obligatorii lipsă"), 422);
    }

    // Check package exists and availability
    const { data: pkg, error: pErr } = await supabase
      .from("availability_packages")
      .select("id,hotel_id,available_rooms")
      .eq("id", package_id)
      .maybeSingle();
    if (pErr || !pkg) return notFound();

    // Concurrency-safe availability reserve
    const { data: okAvail, error: availErr } = await supabase.rpc("reserve_package_rooms_enhanced", {
      p_package_id: package_id,
      p_rooms_to_reserve: 1,
    });
    if (availErr || okAvail !== true) {
      return error(
        "INSUFFICIENT_AVAILABILITY",
        loc(
          "Not enough availability",
          "No hay suficiente disponibilidad",
          "Sem disponibilidade suficiente",
          "Nu există suficientă disponibilitate",
        ),
        400,
      );
    }

    // Insert booking (hotel_id optional; linkage derived via package in reads)
    const { data: booking, error: bErr } = await supabase
      .from("bookings")
      .insert({
        user_id: userId,
        package_id,
        check_in,
        check_out,
        guest_count,
        status: "pending",
        referral_code_used: referral_code_used || null,
        total_price: 0, // calculated elsewhere; kept for compatibility
      })
      .select("*")
      .maybeSingle();

    if (bErr || !booking) {
      // Rollback reservation
      await supabase.rpc("restore_package_availability_enhanced", { p_package_id: package_id, p_rooms_to_restore: 1 });
      return error("VALIDATION_ERROR", loc("Failed to create booking", "No se pudo crear la reserva", "Falha ao criar reserva", "Nu s-a putut crea rezervarea"), 422, { message: bErr?.message });
    }

    return json({ booking, timestamp: new Date().toISOString() }, 201);
  });
}

async function handleCancelBooking(req: Request, id: string) {
  return withIdempotency(req, async ({ supabase }) => {
    // Fetch booking
    const { data: booking, error: qErr } = await supabase
      .from("bookings")
      .select("id,package_id,status")
      .eq("id", id)
      .maybeSingle();
    if (qErr || !booking) return notFound();
    if (booking.status === "cancelled") return json({ success: true, timestamp: new Date().toISOString() }, 200);

    const { error: uErr } = await supabase
      .from("bookings")
      .update({ status: "cancelled", updated_at: new Date().toISOString() })
      .eq("id", id);
    if (uErr) return error("CONCURRENT_MODIFICATION", loc("Update conflict", "Conflicto de actualización", "Conflito de atualização", "Conflict de actualizare"), 409, { message: uErr.message });

    // Restore availability
    await supabase.rpc("restore_package_availability_enhanced", { p_package_id: booking.package_id, p_rooms_to_restore: 1 });

    return json({ success: true, timestamp: new Date().toISOString() }, 200);
  });
}

async function handleConfirmBooking(req: Request, id: string) {
  return withIdempotency(req, async ({ supabase }) => {
    const { data: booking, error: qErr } = await supabase
      .from("bookings")
      .select("id,status")
      .eq("id", id)
      .maybeSingle();
    if (qErr || !booking) return notFound();

    if (booking.status === "confirmed") {
      return json({ booking, timestamp: new Date().toISOString() }, 200);
    }

    const { data: updated, error: uErr } = await supabase
      .from("bookings")
      .update({ status: "confirmed", payment_status: "completed", payment_timestamp: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (uErr || !updated) return error("CONCURRENT_MODIFICATION", loc("Update conflict", "Conflicto de actualización", "Conflito de atualização", "Conflict de actualizare"), 409, { message: uErr?.message });

    // Commission triggers may run via DB-side logic already
    return json({ booking: updated, timestamp: new Date().toISOString() }, 200);
  });
}

async function handleGetProfile(req: Request) {
  const { supabase, user } = await requireAuth(req);
  const { data, error: qErr } = await supabase
    .from("profiles")
    .select("id,role,first_name,last_name,avatar_url,phone,is_hotel_owner,created_at,updated_at")
    .eq("id", user.id)
    .maybeSingle();
  if (qErr) return error("RESOURCE_NOT_FOUND", loc("Profile not found", "Perfil no encontrado", "Perfil não encontrado", "Profilul nu a fost găsit"), 404);
  return json({ profile: data, timestamp: new Date().toISOString() }, 200);
}

async function handleUpdateProfile(req: Request) {
  const { supabase, user } = await requireAuth(req);
  const payload = await req.json().catch(() => ({}));
  const allowed = ["first_name", "last_name", "avatar_url", "phone"] as const;
  const update: Record<string, any> = {};
  for (const k of allowed) if (payload?.[k] !== undefined) update[k] = payload[k];
  const { data, error: uErr } = await supabase
    .from("profiles")
    .update({ ...update, updated_at: new Date().toISOString() })
    .eq("id", user.id)
    .select("id,role,first_name,last_name,avatar_url,phone,is_hotel_owner,created_at,updated_at")
    .maybeSingle();
  if (uErr) return error("VALIDATION_ERROR", loc("Invalid profile data", "Datos de perfil inválidos", "Dados de perfil inválidos", "Date de profil nevalide"), 422, { message: uErr.message });
  return json({ profile: data, timestamp: new Date().toISOString() }, 200);
}

async function handleGetFreeNights(req: Request) {
  const { supabase, user } = await requireAuth(req);
  const { data } = await supabase
    .from("free_nights_rewards")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return json({ reward: data || null, timestamp: new Date().toISOString() }, 200);
}

async function handleRedeemFreeNights(req: Request) {
  return withIdempotency(req, async ({ supabase, userId }) => {
    const body = await req.json().catch(() => ({}));
    const { package_id, check_in, check_out } = body || {};
    if (!package_id || !check_in || !check_out) return error("VALIDATION_ERROR", loc("Missing required fields", "Faltan campos requeridos", "Campos obrigatórios ausentes", "Câmpuri obligatorii lipsă"), 422);

    // Get available reward
    const { data: reward } = await supabase
      .from("free_nights_rewards")
      .select("id,status")
      .eq("owner_id", userId)
      .eq("status", "available")
      .maybeSingle();
    if (!reward) return error("BUSINESS_RULE_VIOLATION", loc("No available reward", "No hay recompensa disponible", "Sem recompensa disponível", "Nu există recompensă disponibilă"), 400);

    // Reserve package
    const { data: okAvail, error: availErr } = await supabase.rpc("reserve_package_rooms_enhanced", {
      p_package_id: package_id,
      p_rooms_to_reserve: 1,
    });
    if (availErr || okAvail !== true) {
      return error("INSUFFICIENT_AVAILABILITY", loc("Not enough availability", "No hay suficiente disponibilidad", "Sem disponibilidade suficiente", "Nu există suficientă disponibilitate"), 400);
    }

    // Create booking and mark reward redeemed
    const { data: booking, error: bErr } = await supabase
      .from("bookings")
      .insert({ user_id: userId, package_id, check_in, check_out, guest_count: 1, status: "confirmed", total_price: 0, payment_status: "completed", payment_timestamp: new Date().toISOString() })
      .select("*")
      .maybeSingle();
    if (bErr || !booking) {
      await supabase.rpc("restore_package_availability_enhanced", { p_package_id: package_id, p_rooms_to_restore: 1 });
      return error("VALIDATION_ERROR", loc("Failed to create booking", "No se pudo crear la reserva", "Falha ao criar reserva", "Nu s-a putut crea rezervarea"), 422, { message: bErr?.message });
    }

    await supabase
      .from("free_nights_rewards")
      .update({ status: "redeemed", redeemed_at: new Date().toISOString() })
      .eq("id", reward.id);

    return json({ booking, timestamp: new Date().toISOString() }, 201);
  });
}

async function handleAddFavorite(req: Request) {
  const { supabase, user } = await requireAuth(req);
  const body = await req.json().catch(() => ({}));
  const hotel_id = body?.hotel_id;
  if (!hotel_id) return error("VALIDATION_ERROR", loc("hotel_id is required", "hotel_id es requerido", "hotel_id é obrigatório", "hotel_id este obligatoriu"), 422);
  const { error: insErr } = await supabase.from("favorites").insert({ user_id: user.id, hotel_id });
  if (insErr) return error("VALIDATION_ERROR", loc("Failed to add favorite", "No se pudo agregar a favoritos", "Falha ao adicionar favorito", "Nu s-a putut adăuga la favorite"), 422, { message: insErr.message });
  return json({ success: true, timestamp: new Date().toISOString() }, 201);
}

async function handleRemoveFavorite(req: Request, hotelId: string) {
  const { supabase, user } = await requireAuth(req);
  const { error: delErr } = await supabase.from("favorites").delete().eq("user_id", user.id).eq("hotel_id", hotelId);
  if (delErr) return error("VALIDATION_ERROR", loc("Failed to remove favorite", "No se pudo eliminar de favoritos", "Falha ao remover dos favoritos", "Nu s-a putut elimina de la favorite"), 422, { message: delErr.message });
  return json({ success: true, timestamp: new Date().toISOString() }, 200);
}

function matchPath(pathname: string) {
  // Returns route info
  const parts = pathname.split("/").filter(Boolean);
  // Expect structure: .../functions/v1/api-v2/(...)
  const apiIndex = parts.findIndex((p) => p === "api-v2");
  const tail = apiIndex >= 0 ? parts.slice(apiIndex + 1) : [];
  return tail;
}

serve(async (req: Request) => {
  // CORS preflight
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const tail = matchPath(url.pathname);
    const [seg1, seg2, seg3] = tail; // e.g., hotels, {id}, packages

    // Routing
    if (req.method === "GET" && seg1 === "hotels" && !seg2) return await handleGetHotels(req);
    if (req.method === "GET" && seg1 === "hotels" && seg2 && !seg3) return await handleGetHotelById(req, seg2);
    if (req.method === "GET" && seg1 === "hotels" && seg2 && seg3 === "packages") return await handleGetHotelPackages(req, seg2);

    if (seg1 === "bookings" && !seg2 && req.method === "GET") return await handleGetBookings(req);
    if (seg1 === "bookings" && !seg2 && req.method === "POST") return await handleCreateBooking(req);
    if (seg1 === "bookings" && seg2 && !seg3 && req.method === "GET") return await handleGetBooking(req, seg2);
    if (seg1 === "bookings" && seg2 && seg3 === "cancel" && req.method === "PUT") return await handleCancelBooking(req, seg2);
    if (seg1 === "bookings" && seg2 && seg3 === "confirm" && req.method === "PUT") return await handleConfirmBooking(req, seg2);

    if (seg1 === "users" && seg2 === "profile" && req.method === "GET") return await handleGetProfile(req);
    if (seg1 === "users" && seg2 === "profile" && req.method === "PUT") return await handleUpdateProfile(req);

    if (seg1 === "users" && seg2 === "free-nights" && req.method === "GET") return await handleGetFreeNights(req);
    if (seg1 === "free-nights" && seg2 === "redeem" && req.method === "POST") return await handleRedeemFreeNights(req);

    if (seg1 === "users" && seg2 === "favorites" && !seg3 && req.method === "POST") return await handleAddFavorite(req);
    if (seg1 === "users" && seg2 === "favorites" && seg3 && req.method === "DELETE") return await handleRemoveFavorite(req, seg3);

    return notFound();
  } catch (e) {
    console.error("api-v2 error", e);
    return error(
      "VALIDATION_ERROR",
      loc(
        "Internal server error",
        "Error interno del servidor",
        "Erro interno do servidor",
        "Eroare internă a serverului",
      ),
      500,
    );
  }
});
