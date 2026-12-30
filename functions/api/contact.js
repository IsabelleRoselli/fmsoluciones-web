
// functions/api/contact.js

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store"
        }
    });
}

function escapeHtml(value) {
    return value.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

export async function onRequestPost(context) {

    const { request, env } = context;

    // Comprobar origen autorizado
    const origin = request.headers.get("Origin") || "";

    const allowedOrigins = (
        env.ALLOWED_ORIGINS ||
        "https://fmsoluciones.com.ar,https://www.fmsoluciones.com.ar"
    ).split(",").map(value => value.trim());

    if (!allowedOrigins.includes(origin)) {
        return json({ error: "Origen no autorizado." }, 403);
    }

    try {

        const data = await request.json();

        const nombre = String(data.nombre || "").trim();
        const telefono = String(data.telefono || "").trim();
        const email = String(data.email || "").trim();
        const mensaje = String(data.mensaje || "").trim();
        const website = String(data.website || "").trim();

        // Protección honeypot
        if (website) {
            return json({ success: true });
        }

        // Validación
        if (
            !nombre ||
            !telefono ||
            !email ||
            !mensaje ||
            nombre.length > 100 ||
            telefono.length > 30 ||
            email.length > 150 ||
            mensaje.length > 3000
        ) {
            return json({ error: "Datos inválidos." }, 400);
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return json({ error: "Correo electrónico inválido." }, 400);
        }

        // Verificar configuración
        const required = [
            "ZOHO_CLIENT_ID",
            "ZOHO_CLIENT_SECRET",
            "ZOHO_REFRESH_TOKEN",
            "ZOHO_ACCOUNT_ID",
            "ZOHO_FROM_EMAIL",
            "CONTACT_TO_EMAIL"
        ];

        for (const key of required) {
            if (!env[key]) {
                throw new Error("Falta configurar " + key);
            }
        }

        const accountsBase = (
            env.ZOHO_ACCOUNTS_URL || "https://accounts.zoho.com"
        ).replace(/\/$/, "");

        const mailBase = (
            env.ZOHO_MAIL_API_BASE || "https://mail.zoho.com"
        ).replace(/\/$/, "");

        // 1. Renovar token de acceso Zoho
        const tokenParams = new URLSearchParams({
            refresh_token: env.ZOHO_REFRESH_TOKEN,
            client_id: env.ZOHO_CLIENT_ID,
            client_secret: env.ZOHO_CLIENT_SECRET,
            grant_type: "refresh_token"
        });

        const tokenResponse = await fetch(
            `${accountsBase}/oauth/v2/token`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: tokenParams
            }
        );

        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || !tokenData.access_token) {
            console.error("Error de autenticación Zoho:", tokenData);
            throw new Error("No se pudo autenticar con Zoho.");
        }

        // 2. Preparar correo
        const subject = `Nueva consulta web - ${nombre}`;

        const content = `
            <h2>Nueva consulta desde FM Soluciones</h2>

            <p><strong>Nombre:</strong> ${escapeHtml(nombre)}</p>
            <p><strong>Teléfono:</strong> ${escapeHtml(telefono)}</p>
            <p><strong>Correo:</strong> ${escapeHtml(email)}</p>

            <hr>

            <h3>Mensaje:</h3>
            <p>${escapeHtml(mensaje).replace(/\r?\n/g, "<br>")}</p>

            <hr>
            <p>Mensaje enviado desde el formulario de contacto de
            fmsoluciones.com.ar</p>
        `;

        // 3. Enviar correo mediante Zoho Mail API
        const mailResponse = await fetch(
            `${mailBase}/api/accounts/${encodeURIComponent(env.ZOHO_ACCOUNT_ID)}/messages`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Zoho-oauthtoken ${tokenData.access_token}`,
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    fromAddress: env.ZOHO_FROM_EMAIL,
                    toAddress: env.CONTACT_TO_EMAIL,
                    subject,
                    content,
                    mailFormat: "html"
                })
            }
        );

        const mailData = await mailResponse.json();

        if (
            !mailResponse.ok ||
            mailData.status?.code !== 200
        ) {
            console.error("Error al enviar correo Zoho:", mailData);
            throw new Error("Zoho no pudo enviar el correo.");
        }

        return json({
            success: true,
            message: "Consulta enviada correctamente."
        });

    } catch (error) {

        console.error("Error en formulario:", error.message);

        return json({
            error: "No pudimos enviar tu consulta. Intentá nuevamente."
        }, 500);
    }
}
