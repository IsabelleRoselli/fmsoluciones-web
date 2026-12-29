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

const form = document.getElementById('mainForm');


if (form) {

    form.addEventListener('submit', function (e) {

        e.preventDefault();

        alert('¡Gracias! Tu consulta ha sido enviada.');

        form.reset();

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