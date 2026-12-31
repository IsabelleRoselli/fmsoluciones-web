/* =====================================================
   SCROLL SUAVE
===================================================== */

document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener('click', function (e) {

        const targetId = this.getAttribute('href');

        const target = document.querySelector(targetId);

        if (!target) return;

        e.preventDefault();

        target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

        /* Cerrar menú mobile */

        const nav = document.querySelector('.nav');
        const menuToggle = document.querySelector('.menu-toggle');

        if (nav) {
            nav.classList.remove('open');
        }

        if (menuToggle) {

            const icon = menuToggle.querySelector('i');

            icon.classList.remove('fa-xmark');
            icon.classList.add('fa-bars');

        }

    });

});



/* =====================================================
   MENÚ MOBILE
===================================================== */

const menuToggle = document.querySelector('.menu-toggle');

const nav = document.querySelector('.nav');


if (menuToggle && nav) {

    menuToggle.addEventListener('click', () => {

        nav.classList.toggle('open');

        const icon = menuToggle.querySelector('i');

        if (nav.classList.contains('open')) {

            icon.classList.remove('fa-bars');
            icon.classList.add('fa-xmark');

        } else {

            icon.classList.remove('fa-xmark');
            icon.classList.add('fa-bars');

        }

    });

}



/* =====================================================
   FORMULARIO
===================================================== */

/* =====================================================
   FORMULARIO DE CONTACTO - FM SOLUCIONES
===================================================== */

const form = document.getElementById('mainForm');

if (form) {

    form.addEventListener('submit', async function (e) {

        e.preventDefault();

        const button = form.querySelector('button[type="submit"]');
        const originalText = button.innerHTML;

        const formData = new FormData(form);

        const data = {
            nombre: formData.get('nombre')?.trim(),
            telefono: formData.get('telefono')?.trim(),
            email: formData.get('email')?.trim(),
            mensaje: formData.get('mensaje')?.trim(),
            website: formData.get('website') || ''
        };

        if (!data.nombre || !data.telefono ||
            !data.email || !data.mensaje) {
            alert('Por favor, completá todos los campos.');
            return;
        }

        button.disabled = true;
        button.textContent = 'ENVIANDO CONSULTA...';

        try {

            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'No se pudo enviar la consulta.');
            }

            form.reset();

            button.textContent = '¡CONSULTA ENVIADA!';

            alert('¡Gracias! Recibimos tu consulta. Nos pondremos en contacto a la brevedad.');

        } catch (error) {

            console.error('Error al enviar:', error);

            alert('No pudimos enviar tu consulta. Por favor, intentá nuevamente.');

        } finally {

            button.disabled = false;

            setTimeout(() => {
                button.innerHTML = originalText;
            }, 3000);

        }

    });

}



/* =====================================================
   MENÚ ACTIVO SEGÚN LA SECCIÓN
===================================================== */

const sections = document.querySelectorAll('section[id]');

const navLinks = document.querySelectorAll('.nav a');


window.addEventListener('scroll', () => {

    let current = '';

    sections.forEach(section => {

        const sectionTop =
            section.offsetTop - 160;

        const sectionBottom =
            sectionTop + section.offsetHeight;

        if (
            window.scrollY >= sectionTop &&
            window.scrollY < sectionBottom
        ) {

            current = section.getAttribute('id');

        }

    });


    navLinks.forEach(link => {

        link.classList.remove('active');

        if (
            link.getAttribute('href') ===
            `#${current}`
        ) {

            link.classList.add('active');

        }

    });

});
/* ==========================================
   APARICIÓN PROGRESIVA AL HACER SCROLL
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const elements = document.querySelectorAll(`
        .about-container,
        .services .section-title,
        .services > .container > p,
        .service-card,
        .projects .section-title,
        .project-card,
        .clients .section-title,
        .client-logo,
        .contact-info,
        .contact-form-container
    `);

    elements.forEach((element, index) => {
        element.classList.add("reveal");

        if (
            element.matches(".service-card, .project-card, .client-logo")
        ) {
            const position = Array.from(element.parentElement.children)
                .indexOf(element);

            element.style.setProperty(
                "--reveal-delay",
                `${position * 120}ms`
            );
        }
    });

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.15
    });

    elements.forEach(element => observer.observe(element));

});