const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type"
};

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
});

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
  .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const enc = (s) => new TextEncoder().encode(s);

function parsePem(pem) {
  return Uint8Array.from(
    atob(pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, "")),
    c => c.charCodeAt(0)
  );
}

async function googleAccessToken(env) {
  const sa = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON);
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(enc(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const claim = b64url(enc(JSON.stringify({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/datastore",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3500
  })));
  const input = `${header}.${claim}`;
  const key = await crypto.subtle.importKey(
    "pkcs8", parsePem(sa.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc(input));
  const assertion = `${input}.${b64url(sig)}`;
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion
    })
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error_description || "No se pudo autenticar el servicio.");
  return d.access_token;
}

async function lookupSignedInUser(request, env) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) throw new Error("Sesión no válida.");
  const idToken = auth.slice(7);
  const r = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${env.FIREBASE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken })
    }
  );
  const d = await r.json();
  if (!r.ok || !d.users?.[0]) throw new Error("Sesión no válida o vencida.");
  return d.users[0];
}

async function verifyAdmin(request, env) {
  const user = await lookupSignedInUser(request, env);
  if ((user.email || "").toLowerCase() !== String(env.ADMIN_EMAIL || "").trim().toLowerCase()) {
    throw new Error("Acceso denegado: solo el administrador puede gestionar usuarios.");
  }
  return user;
}

async function googleApi(url, token, body) {
  const r = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error?.message || d.error?.status || "Error en Google Identity Platform.");
  return d;
}

async function firestoreWrite(env, token, uid, fields, deleteDoc = false) {
  const name = `projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/profiles/${uid}`;
  if (deleteDoc) {
    const r = await fetch(`https://firestore.googleapis.com/v1/${name}`, {
      method: "DELETE", headers: { Authorization: `Bearer ${token}` }
    });
    if (!r.ok && r.status !== 404) throw new Error("No se pudo actualizar el perfil en Firestore.");
    return;
  }
  const encodeValue = (v) => {
    if (v === null) return { nullValue: null };
    if (typeof v === "boolean") return { booleanValue: v };
    if (typeof v === "number") return Number.isInteger(v)
      ? { integerValue: String(v) } : { doubleValue: v };
    if (Array.isArray(v)) return { arrayValue: { values: v.map(encodeValue) } };
    if (typeof v === "object") {
      const fields = {};
      for (const [key, value] of Object.entries(v)) fields[key] = encodeValue(value);
      return { mapValue: { fields } };
    }
    return { stringValue: String(v) };
  };
  const data = { fields: {} };
  for (const [k, v] of Object.entries(fields)) data.fields[k] = encodeValue(v);
  const mask = Object.keys(fields).map(k => "updateMask.fieldPaths=" + encodeURIComponent(k)).join("&");
  const r = await fetch(`https://firestore.googleapis.com/v1/${name}?${mask}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!r.ok) {
    const d = await r.json().catch(() => ({}));
    throw new Error(d.error?.message || "No se pudo guardar el perfil.");
  }
}

function readCustomAttributes(user) {
  try { return user.customAttributes ? JSON.parse(user.customAttributes) : {}; }
  catch { throw new Error("No se pudieron verificar los permisos de la cuenta."); }
}

function decodeFirestoreValue(value) {
  if (!value || typeof value !== "object") return null;
  if ("stringValue" in value) return value.stringValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if (value.arrayValue) return (value.arrayValue.values || []).map(decodeFirestoreValue);
  if (value.mapValue) return decodeFirestoreFields(value.mapValue.fields || {});
  return null;
}
function decodeFirestoreFields(fields) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decodeFirestoreValue(value)]));
}

async function listManagedProfiles(env, token) {
  const endpoint = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents:runQuery`;
  const r = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "profiles" }] } })
  });
  const rows = await r.json().catch(() => []);
  if (!r.ok) throw new Error(rows.error?.message || "No se pudieron consultar los perfiles.");
  const profiles = new Map();
  for (const row of (Array.isArray(rows) ? rows : [])) {
    if (!row.document?.name) continue;
    const uid = row.document.name.split("/").pop();
    profiles.set(uid, decodeFirestoreFields(row.document.fields || {}));
  }
  return profiles;
}

async function assertActivePdvs(env, token, pdvIds) {
  const base = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents`;
  for (const id of pdvIds) {
    const r = await fetch(`${base}/pdvs/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (r.status === 404) throw new Error(`El PDV ${id} no existe. Créalo antes de asignarlo.`);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error?.message || `No se pudo validar el PDV ${id}.`);
    const active = d.fields?.active?.booleanValue;
    if (active !== true) throw new Error(`El PDV ${id} está inactivo. Actívalo antes de asignar usuarios.`);
  }
}

async function deleteAuthUser(env, token, uid) {
  const base = `https://identitytoolkit.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}`;
  await googleApi(`${base}/accounts:delete`, token, { localId: uid });
}

async function route(request, env) {
  if (request.method === "OPTIONS") return new Response(null, { headers: cors });
  if (request.method !== "POST") return json({ error: "Método no permitido." }, 405);

  try {
    const action = new URL(request.url).pathname.split("/").pop();
    const body = await request.json();
    const base = `https://identitytoolkit.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}`;
    const apiKey = env.FIREBASE_API_KEY;

    // El usuario autenticado solo puede retirar su propia marca de cambio obligatorio.
    if (action === "completePasswordChange") {
      const signedUser = await lookupSignedInUser(request, env);
      const claims = readCustomAttributes(signedUser);
      if (claims.mustChangePassword !== true) return json({ ok: true });
      delete claims.mustChangePassword;
      const token = await googleAccessToken(env);
      await googleApi(`${base}/accounts:update`, token, {
        localId: signedUser.localId,
        customAttributes: JSON.stringify(claims)
      });
      return json({ ok: true });
    }

    // Todas las operaciones administrativas siguen siendo exclusivas del administrador principal.
    // Los administradores secundarios no pueden crear usuarios ni elevar permisos.
    await verifyAdmin(request, env);
    const token = await googleAccessToken(env);

    const normalizeAssignments = (value) => {
      if (!Array.isArray(value)) throw new Error("Debes asignar al usuario al menos un PDV.");
      const ids = [...new Set(value.map(x => String(x || "").trim()).filter(Boolean))];
      if (!ids.length || ids.length > 20 || ids.some(x => !/^[a-z0-9][a-z0-9-]{1,63}$/.test(x))) {
        throw new Error("La asignación de PDV no es válida.");
      }
      return ids;
    };
    const generateTemporaryPassword = () => {
      const groups = [
        "ABCDEFGHJKLMNPQRSTUVWXYZ",
        "abcdefghijkmnopqrstuvwxyz",
        "23456789",
        "!@#$%"
      ];
      const pick = (chars) => {
        const limit = Math.floor(256 / chars.length) * chars.length;
        const byte = new Uint8Array(1);
        let value;
        do { crypto.getRandomValues(byte); value = byte[0]; } while (value >= limit);
        return chars[value % chars.length];
      };
      const all = groups.join("");
      const chars = groups.map(pick);
      while (chars.length < 12) chars.push(pick(all));
      // Mezcla criptográficamente aleatoria para no dejar las clases en posiciones fijas.
      for (let i = chars.length - 1; i > 0; i--) {
        const j = pickIndex(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }
      return chars.join("");
    };
    const pickIndex = (max) => {
      const limit = Math.floor(256 / max) * max;
      const byte = new Uint8Array(1);
      let value;
      do { crypto.getRandomValues(byte); value = byte[0]; } while (value >= limit);
      return value % max;
    };

    const normalizeRole = (value) => {
      const role = String(value || "pdv_user").trim();
      if (!['pdv_user', 'pdv_admin'].includes(role)) {
        throw new Error("Rol no permitido. El administrador principal es la única cuenta global.");
      }
      return role;
    };

    if (action === "createManagedUser") {
      const name = String(body.name || "").trim().replace(/\s+/g, " ");
      const email = String(body.email || "").trim().toLowerCase();
      const pdvIds = normalizeAssignments(body.pdvIds);
      const role = normalizeRole(body.role);
      const primaryPdvId = String(body.primaryPdvId || pdvIds[0]).trim();
      if (!pdvIds.includes(primaryPdvId)) throw new Error("El PDV principal debe estar entre los PDV asignados.");
      await assertActivePdvs(env, token, pdvIds);
      if (!name || name.length > 60 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Escribe un nombre y correo válidos.");
      }
      if (email === String(env.ADMIN_EMAIL || "").trim().toLowerCase()) {
        throw new Error("No puedes crear otra cuenta con el correo administrador.");
      }

      // Contraseña temporal corta (12 caracteres), aleatoria y compatible con Firebase.
      const temporaryPassword = generateTemporaryPassword();
      const created = await googleApi(`${base}/accounts?key=${apiKey}`, token, {
        email, password: temporaryPassword, displayName: name
      });
      try {
        // Custom claim firmado por Firebase: la aplicación bloquea el acceso hasta cambiar la contraseña.
        await googleApi(`${base}/accounts:update`, token, {
          localId: created.localId,
          customAttributes: JSON.stringify({ mustChangePassword: true })
        });
        await firestoreWrite(env, token, created.localId, {
          uid: created.localId, email, name, disabled: false,
          role, pdvIds, primaryPdvId
        });
      } catch (error) {
        // Evita dejar cuentas Auth huérfanas si falla la creación del perfil.
        try { await deleteAuthUser(env, token, created.localId); } catch (rollbackError) {
          console.error("No se pudo revertir la cuenta Auth incompleta:", rollbackError);
        }
        throw error;
      }

      // La contraseña temporal se devuelve una sola vez al administrador; no se envía por correo.
      return json({ uid: created.localId, email, temporaryPassword, mustChangePassword: true });
    }

    if (action === "listManagedUsers") {
      const r = await fetch(`${base}/accounts:batchGet?maxResults=1000`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error?.message || "No se pudieron listar usuarios.");
      const profiles = await listManagedProfiles(env, token);
      const users = (d.users || []).map(u => {
        const profile = profiles.get(u.localId) || {};
        return {
          uid: u.localId, email: u.email || "", displayName: u.displayName || "",
          name: profile.name || u.displayName || "", disabled: !!u.disabled,
          role: profile.role || "pdv_user", pdvIds: Array.isArray(profile.pdvIds) ? profile.pdvIds : [],
          primaryPdvId: profile.primaryPdvId || "",
          admin: (u.email || "").toLowerCase() === String(env.ADMIN_EMAIL || "").trim().toLowerCase()
        };
      });
      return json({ users });
    }

    const uid = String(body.uid || "").trim();
    if (!uid || uid.length > 128) throw new Error("Usuario inválido.");
    const lookup = await googleApi(`${base}/accounts:lookup`, token, { localId: [uid] });
    const target = lookup.users?.[0];
    if (!target) throw new Error("Usuario no encontrado.");
    if ((target.email || "").toLowerCase() === String(env.ADMIN_EMAIL || "").trim().toLowerCase()) {
      throw new Error("No puedes modificar el administrador principal.");
    }

    if (action === "updateManagedUser") {
      const name = String(body.name || "").trim().replace(/\s+/g, " ");
      if (!name || name.length > 60) throw new Error("Nombre inválido.");
      const profilePatch = { uid, email: target.email || "", name };
      if (body.pdvIds !== undefined) {
        const pdvIds = normalizeAssignments(body.pdvIds);
        const primaryPdvId = String(body.primaryPdvId || pdvIds[0]).trim();
        if (!pdvIds.includes(primaryPdvId)) throw new Error("El PDV principal debe estar entre los PDV asignados.");
        await assertActivePdvs(env, token, pdvIds);
        profilePatch.pdvIds = pdvIds;
        profilePatch.primaryPdvId = primaryPdvId;
      }
      if (body.role !== undefined) profilePatch.role = normalizeRole(body.role);
      // Valida todas las asignaciones antes de tocar Auth. Si Firestore falla,
      // restaura el displayName anterior para evitar perfiles desincronizados.
      await googleApi(`${base}/accounts:update`, token, { localId: uid, displayName: name });
      try {
        await firestoreWrite(env, token, uid, profilePatch);
      } catch (error) {
        try {
          await googleApi(`${base}/accounts:update`, token, {
            localId: uid, displayName: target.displayName || ""
          });
        } catch (rollbackError) {
          console.error("No se pudo restaurar displayName tras fallo de Firestore:", rollbackError);
        }
        throw error;
      }
      return json({ ok: true });
    }

    if (action === "setManagedUserDisabled") {
      if (typeof body.disabled !== "boolean") throw new Error("Estado inválido.");
      await googleApi(`${base}/accounts:update`, token, { localId: uid, disableUser: body.disabled });
      await firestoreWrite(env, token, uid, { disabled: body.disabled });
      return json({ ok: true });
    }

    if (action === "deleteManagedUser") {
      await googleApi(`${base}/accounts:delete`, token, { localId: uid });
      await firestoreWrite(env, token, uid, {}, true);
      return json({ ok: true });
    }

    return json({ error: "Acción desconocida." }, 404);
  } catch (e) {
    return json({ error: e.message || "Error interno." }, 400);
  }
}

async function cleanupExpiredDailyReports(env) {
  const token = await googleAccessToken(env);
  const endpoint = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents:runQuery`;
  const now = new Date().toISOString();
  let removed = 0;
  while (true) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "daily_reports" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "expiresAt" },
              op: "LESS_THAN",
              value: { timestampValue: now }
            }
          },
          limit: 400
        }
      })
    });
    const rows = await response.json().catch(() => []);
    if (!response.ok) throw new Error(rows.error?.message || "No se pudieron consultar los reportes vencidos.");
    const docs = (Array.isArray(rows) ? rows : []).map(x => x.document).filter(Boolean);
    if (!docs.length) break;
    for (const item of docs) {
      const deleted = await fetch(`https://firestore.googleapis.com/v1/${item.name}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` }
      });
      if (!deleted.ok && deleted.status !== 404) {
        const detail = await deleted.json().catch(() => ({}));
        throw new Error(detail.error?.message || "Falló la eliminación de un reporte vencido.");
      }
      removed++;
    }
    if (docs.length < 400) break;
  }
  console.log(`Limpieza diaria completada: ${removed} reporte(s) vencido(s) eliminados.`);
}

export default {
  fetch: route,
  scheduled: async (_event, env, ctx) => {
    ctx.waitUntil(cleanupExpiredDailyReports(env).catch(error => {
      console.error("Falló la limpieza automática de reportes diarios:", error);
    }));
  }
};
