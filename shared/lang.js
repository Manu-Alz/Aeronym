/* Inglés y español. El inglés está escrito en las páginas y en el código; acá va su traducción.
   Para cambiar un texto: si cambia en inglés, hay que cambiar también la clave de acá. tr('texto') devuelve el idioma elegido.
   Un link terminado en ?lang=es abre la página en español */
(() => {
const ES = {
  /* Cabecera y hero */
  'Aeronym: launch films, websites and ads': 'Aeronym: films de lanzamiento, sitios web y anuncios',
  'Launch films, websites and ads for startups, from one studio.': 'Films de lanzamiento, sitios web y anuncios para startups, en un solo estudio.',
  'Main': 'Principal', 'Work': 'Trabajos', 'Services': 'Servicios', 'Process': 'Proceso', 'Launch room': 'Sala de lanzamiento', 'Book a call': 'Agendar llamada',
  'One studio for your whole launch': 'Un estudio para todo tu lanzamiento',
  'Films, websites and ads that make a new startup look like it has already arrived.': 'Films, sitios web y anuncios para que una startup nueva se vea como una marca consolidada.',
  'What are you launching?': '¿Qué vas a lanzar?', 'Launch film': 'Film', 'Website': 'Sitio web', 'Ads': 'Anuncios',
  'A payroll app for restaurants': 'Una app de sueldos para restaurantes', 'An AI notetaker for doctors': 'Notas con IA para médicos', 'A bank account for freelancers': 'Una cuenta bancaria para freelancers', 'Series A news, out in three weeks': 'Una ronda Serie A, en tres semanas',
  /* Films */
  'The Aeronym film': 'El film de Aeronym', 'Watch with sound': 'Ver con sonido', 'Recent launches.': 'Lanzamientos recientes.', 'Press play on any of them.': 'Dale play a cualquiera.',
  'A second film for the same app': 'Otro film para la misma app', 'Watch the second Hermes film': 'Ver el segundo film de Hermes', 'Launch film for a CRM': 'Film de lanzamiento de un CRM', 'Launch film for an events guide': 'Film de lanzamiento de una guía de eventos', 'Launch film for a music app': 'Film de lanzamiento de una app de música', 'Film for a judo training app': 'Film de una app para entrenar judo', 'Launch film for a team app': 'Film de lanzamiento de una app para equipos',
  /* Servicios */
  'Start with a film, or launch the whole campaign.': 'Empezá con un film o lanzá la campaña completa.', 'Both shown with Eventos PDE, a guide to what is on in Punta del Este.': 'Los ejemplos son de Eventos PDE, una guía de lo que pasa en Punta del Este.',
  'What we make for you': 'Lo que hacemos para vos', 'Film': 'Film', 'One launch film': 'Solo el film', 'Campaign': 'Campaña', 'Two films, website and ads': 'Dos films, web y anuncios', 'US dollars. The final quote comes after the call.': 'En dólares. El presupuesto final llega después de la llamada.',
  'The page people open after the film, designed, written and built to match it.': 'La página que se abre después del film, diseñada, escrita y programada para acompañarlo.', 'In the campaign': 'En la campaña', 'Add to campaign': 'Sumar a la campaña',
  'The Eventos PDE website on a computer': 'El sitio web de Eventos PDE en una computadora', 'The Eventos PDE website on a phone': 'El sitio web de Eventos PDE en un celular', 'Preview size': 'Tamaño de la vista', 'Desktop': 'Computadora', 'Phone': 'Celular',
  'What you made and why it matters, in the first seconds people give you.': 'Qué hiciste y por qué importa, en los primeros segundos de atención que te dan.', 'The Eventos PDE launch film': 'El film de lanzamiento de Eventos PDE', 'Position in the film': 'Posición en el film',
  'Short cuts of the film, framed for each feed. Pick one to see where it comes from.': 'Cortes del film, encuadrados para cada red. Elegí uno para ver de qué parte sale.',
  /* Plan */
  'Everything lands on the same day.': 'Todo sale el mismo día.', 'Usually about two weeks after the call, depending on how fast your feedback comes back.': 'En general, unas dos semanas después de la llamada, según cuánto demore tu feedback.',
  'Call': 'Llamada', 'Story': 'Guion', 'Production': 'Producción', 'Launch day': 'Estreno', 'After': 'Después', 'Product': 'Producto', 'Audience': 'Público', 'Launch date': 'Fecha',
  'Script and storyboard': 'Guion y storyboard', 'Design, motion and sound': 'Diseño, animación y sonido', 'Premieres': 'Sale el film', 'Copy and structure': 'Textos y estructura', 'Design and build': 'Diseño y desarrollo', 'Goes live': 'Se publica', 'Angles and formats': 'Ideas y formatos', 'Cuts from the film': 'Cortes del film', 'Start on launch day and keep running': 'Arrancan ese día y siguen corriendo',
  'Point in the plan': 'Momento del plan', 'See an example launch room': 'Ver una sala de ejemplo',
  'You tell us about the product, who it is for and the date. We plan back from there.': 'Nos contás del producto, para quién es y la fecha. Desde ahí planificamos para atrás.',
  'We write ': 'Preparamos ', 'the script and storyboard': 'el guion y el storyboard', 'the copy and structure of the page': 'los textos y la estructura de la página', 'the angle of each ad': 'la idea de cada anuncio',
  'We ': '', 'animate and score the film': 'animamos y musicalizamos el film', 'design and build the page': 'diseñamos y programamos la página', 'cut the ads': 'cortamos los anuncios',
  'the film premieres': 'se estrena el film', 'the page goes live': 'se publica la página', 'the ads start': 'arrancan los anuncios', ', all on the same day.': ', todo el mismo día.',
  'The ads keep running after launch day.': 'Los anuncios siguen corriendo después del lanzamiento.', 'Your launch is out. Add ads to keep it running.': 'Tu lanzamiento ya salió. Sumá anuncios para que siga corriendo.',
  ' and ': ' y ', ', and ': ' y ', 'film': 'film', 'website': 'web', 'ads': 'anuncios', 'quoted on the call': 'se cotiza en la llamada', 'Campaign: ': 'Campaña: ', 'Keep at least one piece': 'Dejá al menos una pieza',
  /* Pie */
  'Aeronym, back to top': 'Aeronym, volver arriba', 'Have a launch coming up?': '¿Se viene un lanzamiento?', 'Footer': 'Pie de página',
  /* El pedido */
  'Close': 'Cerrar', 'Answer this and we will write to you to set up the call. We only use your details for that.': 'Respondé esto y te escribimos para coordinar la llamada. Usamos tus datos solo para eso.',
  'What do you need?': '¿Qué necesitás?', 'Not sure yet': 'Todavía no sé', 'When do you launch?': '¿Cuándo lanzás?', 'Later': 'Más adelante', 'No date yet': 'Sin fecha', 'Name': 'Nombre', 'Work email': 'Email de trabajo', 'Send request': 'Enviar pedido', 'Sending': 'Enviando', 'We could not send it. Nothing you wrote was lost: try again in a moment.': 'No pudimos enviarlo. No se perdió nada de lo que escribiste: probá de nuevo en un momento.',
  'Edit': 'Editar',
  'Tell us what you are launching.': 'Contanos qué vas a lanzar.', 'Choose what you need.': 'Elegí qué necesitás.', 'Choose when you launch.': 'Elegí cuándo lanzás.', 'Add your name.': 'Agregá tu nombre.', 'Add an email we can reply to.': 'Agregá un email al que podamos responder.',
  'Launching': 'Lanza', 'Needs': 'Necesita', 'Launch': 'Lanzamiento', 
  'Pick a time': 'Elegir horario', 'We have your request. The call takes 30 minutes, on Google Meet.': 'Recibimos tu pedido. La llamada dura 30 minutos, por Google Meet.', 'Previous month': 'Mes anterior', 'Next month': 'Mes siguiente', 'Day': 'Día', 'Time': 'Horario', '{0} time': 'Hora de {0}', 'Book this time': 'Agendar', 'Booking': 'Agendando', 'No free times this month': 'Sin horarios libres este mes', 'Loading the calendar': 'Cargando el calendario', 'The calendar did not load. We have your request and will write to {0} to set up the call.': 'El calendario no cargó. Tenemos tu pedido y te vamos a escribir a {0} para coordinar la llamada.', 'There are no free times right now. We have your request and will write to {0} to set up the call.': 'Ahora no hay horarios libres. Tenemos tu pedido y te vamos a escribir a {0} para coordinar la llamada.', 'Open the calendar in a new tab': 'Abrir el calendario en otra pestaña',
  'That time was just taken. Pick another one.': 'Ese horario se acaba de ocupar. Elegí otro.', 'It was not booked. Try again in a moment.': 'No se agendó. Probá de nuevo en un momento.', 'We could not confirm it. Check {0}: if there is no invitation, pick another time.': 'No pudimos confirmarlo. Revisá {0}: si no hay invitación, elegí otro horario.',
  'Your call is booked': 'Tu llamada está agendada', 'The invitation is on its way to {0}.': 'La invitación va en camino a {0}.',
  /* Sala */
  'Example launch room: Aeronym': 'Sala de lanzamiento de ejemplo: Aeronym', 'Where Aeronym clients review their storyboard and film, leave notes and collect their files.': 'Donde los clientes de Aeronym revisan su storyboard y su film, dejan notas y descargan sus archivos.',
  'Aeronym, back to the site': 'Aeronym, volver al sitio', 'Example room. What you do here stays on this device.': 'Ejemplo. Todo queda en este dispositivo.', 'Launch film, 19 seconds': 'Film de lanzamiento, 19 segundos',
  'Storyboard': 'Storyboard', 'The film is not open yet.': 'El film todavía no está abierto.', 'Show me where to approve': 'Mostrame dónde se aprueba', 
  'Storyboard review': 'Revisión del storyboard', 'Previous shot': 'Plano anterior', 'Next shot': 'Plano siguiente', 'All shots': 'Todos los planos', 'Comments': 'Comentarios', 'What should change here?': '¿Qué cambiarías acá?', 'Add': 'Agregar', 'Go to the film': 'Ir al film',
  'Film review': 'Revisión del film', 'Play': 'Reproducir', 'Pause': 'Pausar', 'Notes': 'Notas', 'Approve this film': 'Aprobar este film', 'Approve the storyboard': 'Aprobar el storyboard', 
  'Files': 'Archivos', '16:9, 1080p, with sound': '16:9, 1080p, con sonido', 'Download': 'Descargar', 'After approval': 'Al aprobar', 'Cover image': 'Imagen de portada', 'For the video thumbnail': 'Para la miniatura del video', 'QR code that opens the film': 'Código QR que abre el film', 'On your phone': 'En tu celular', 'Scan to play the film': 'Escanealo para ver el film', 'Open film': 'Abrir el film',
  'Final versions, ready to post.': 'Versiones finales, listas para publicar.', 'Downloads open when you approve the film.': 'Las descargas se abren cuando aprobás el film.',
  'Brief': 'Pedido', 'Your review': 'Tu revisión', 'Final files': 'Archivos finales',
  '{0} comment for us to work on.': '{0} comentario para que trabajemos.', '{0} comments for us to work on.': '{0} comentarios para que trabajemos.', '{0} note for us to work on.': '{0} nota para que trabajemos.', '{0} notes for us to work on.': '{0} notas para que trabajemos.',
  'Your turn: review the storyboard.': 'Te toca: revisá el storyboard.', 'Comment on any shot. We only start animating once you approve.': 'Comentá cualquier plano. Recién empezamos a animar cuando aprobás.', 
  'Your turn: review the film.': 'Te toca: revisá el film.', 
  '{0} of {1}': '{0} de {1}', 'Note at {0}': 'Nota en {0}', 'Sent to the team': 'Enviado al equipo', 'Remove': 'Quitar', 'Remove comment: {0}': 'Quitar comentario: {0}',
  'Shot {0}': 'Plano {0}', 'Shot {0}: {1}': 'Plano {0}: {1}', 'Shot {0} of {1}': 'Plano {0} de {1}', 'Open the document': 'Abrir el documento', 'Sound: {0}': 'Sonido: {0}', 'Comment on shot {0}': 'Comentario sobre el plano {0}', 
  'Enter': 'Entrar',
  'The Aeronym team': 'El equipo de Aeronym',
  'Welcome, {0}.': 'Te damos la bienvenida, {0}.',
  'This is a launch room.': 'Esta es una sala de lanzamiento.',
  'Every client gets one. Comment on the storyboard, approve it, and watch the film arrive. This one is an example, so try everything.': 'Cada cliente tiene la suya. Comentá el storyboard, aprobalo y mirá llegar el film. Esta es un ejemplo, así que probá todo.',
  'Earlier updates': 'Novedades anteriores',
  'You approved the brief. We are drawing.': 'Aprobaste el pedido. Estamos dibujando.',
  'Version 2 of the storyboard is up, with both of your changes.': 'Subimos la versión 2 del storyboard, con tus dos cambios.',
  'The first six shots are moving.': 'Los primeros seis planos ya se mueven.',
  'The film is up, made from the shots you approved.': 'Subimos el film, hecho con los planos que aprobaste.',
  'Launch kit': 'Kit de lanzamiento',
  'Texts ready to copy, and what to post each day.': 'Textos listos para copiar y qué publicar cada día.',
  'Post texts': 'Textos para publicar',
  'What to post and when': 'Qué publicar y cuándo',
  'Copy': 'Copiar',
  'Copied': 'Copiado',
  'Select the text to copy it': 'Seleccioná el texto para copiarlo',
  'Your film is ready.': 'Tu film está listo.',
  'Version {0} is ready.': 'La versión {0} está lista.',
  'In your own room, this downloads.': 'En tu propia sala, esto se descarga.',
  'See it': 'Ver', 'Your launch is not out yet.': 'Tu lanzamiento todavía no salió.', 'It opens the day your project goes out.': 'Se abre el día que sale tu proyecto.', 'See your launch': 'Ver tu lanzamiento', 'Your launch': 'Tu lanzamiento', 'It went out on {0}.': 'Salió el {0}.', 'Your files': 'Tus archivos', 'Texts to post': 'Textos para publicar', 'How we got here': 'El recorrido', 'One day from the brief to the launch.': 'Un día desde el pedido hasta el lanzamiento.', '{0} days from the brief to the launch.': '{0} días desde el pedido hasta el lanzamiento.', 'Approved in the first version': 'Aprobado en la primera versión', 'Approved in version {0}': 'Aprobado en la versión {0}', 'with 1 comment from you': 'con 1 comentario tuyo', 'with {0} comments from you': 'con {0} comentarios tuyos', '1 file ready to use': '1 archivo listo para usar', '{0} files ready to use': '{0} archivos listos para usar', 'We answered your comment.': 'Respondimos tu comentario.', 'We answered your comments.': 'Respondimos tus comentarios.', 'The new brief is here.': 'Ya está el pedido nuevo.', 'The new storyboard is here.': 'Ya está el storyboard nuevo.', 'The new film is here.': 'Ya está el film nuevo.', 'Play with sound': 'Ver con sonido',
  'We worked on your note.': 'Trabajamos tu nota.',
  'We worked on {0} of your notes.': 'Trabajamos {0} de tus notas.',
  'What do you think?': '¿Qué te parece?',
  'Leave my notes': 'Dejar mis notas',
  'Watch again': 'Ver de nuevo',
  'You built it. Now make them look.\n\n19 seconds. Sound on.': 'Lo construiste. Ahora hacé que lo miren.\n\n19 segundos. Con sonido.',
  'You spent months building it. Don\'t launch it with a screenshot.\n\nThis is Aeronym: a film, a website and ads, ready on the same day.': 'Pasaste meses construyéndolo. No lo lances con una captura de pantalla.\n\nEsto es Aeronym: un film, un sitio web y anuncios, listos el mismo día.',
  'You built it. Now make them look.\n\nSound on.': 'Lo construiste. Ahora hacé que lo miren.\n\nCon sonido.',
  'Post one still from the film with the date. Explain nothing.': 'Publicá una imagen del film con la fecha. No expliques nada.',
  'Post the film on X and LinkedIn in the morning. Stay for the first two hours and answer every comment.': 'Publicá el film en X y LinkedIn a la mañana. Quedate las primeras dos horas y respondé cada comentario.',
  'Post it on Instagram, and thank the people who shared it.': 'Publicalo en Instagram y agradecé a quienes lo compartieron.',
  'Share one message from someone who tried it.': 'Compartí un mensaje de alguien que lo probó.',
  'Loading': 'Cargando', 'Project steps': 'Pasos del proyecto', 'Approved': 'Aprobado', 'Your turn': 'Te toca', 'In progress': 'En curso', 'We are on it': 'Trabajando', 'Ready': 'Listos', 'Out': 'Publicado', 'Launched': 'Lanzado', '{0} to {1}': '{0} al {1}', 'Full screen': 'Pantalla completa',
  'Your brief is not here yet.': 'Tu pedido todavía no está acá.', 'We are writing it now.': 'Lo estamos escribiendo.', 'The storyboard is not open yet.': 'El storyboard todavía no está abierto.', 'Approve the brief and we start drawing it.': 'Aprobá el pedido y empezamos a dibujarlo.', 'We are drawing it now.': 'Lo estamos dibujando.', 'Approve the storyboard and we start animating it.': 'Aprobá el storyboard y empezamos a animarlo.', 'Your files are not here yet.': 'Tus archivos todavía no están.', 'They open when you approve the film.': 'Se abren cuando aprobás el film.',
  'Your film in progress': 'Tu film en curso', 'The shots you approved': 'Los planos que aprobaste', 'What happens now': 'Qué pasa ahora', 'We animate your {0} shots, with sound.': 'Animamos tus {0} planos, con sonido.', 'The film opens on this page as soon as it is ready.': 'El film se abre en esta página apenas esté listo.', 'You watch it, leave a note at any second, and approve it.': 'Lo mirás, dejás una nota en el segundo que quieras y lo aprobás.', 'A real one takes a few days. Here you can open it now.': 'Uno real tarda unos días. Acá ya podés abrirlo.', 'See it now': 'Verlo ahora',
  'Go to the brief': 'Ir al pedido', 'Go to the storyboard': 'Ir al storyboard', 'Go to your files': 'Ir a tus archivos', 'Start over': 'Reiniciar', 'Skip ahead: see the film': 'Adelantar: ver el film',
  'What we are launching': 'Qué lanzamos', 'Aeronym, a studio that makes launch films, websites and ads.': 'Aeronym, un estudio que hace films de lanzamiento, sitios web y anuncios.', 'Who it is for': 'Para quién', 'Startups about to show something new.': 'Startups que están por mostrar algo nuevo.', 'The idea': 'La idea', 'You built something good. Now make people look at it.': 'Hiciste algo bueno. Ahora lográ que lo miren.', 'What people should do': 'Qué tiene que hacer la gente', 'Book a call.': 'Agendar una llamada.', 'Format': 'Formato', '19 seconds, 16:9, with sound.': '19 segundos, 16:9, con sonido.',
  'Done. Now there are three, one on each drum hit.': 'Listo. Ahora son tres, una en cada golpe de batería.', 'It now stays on screen until the last note fades.': 'Ahora queda en pantalla hasta que se apaga la última nota.',
  /* Sala privada de cada cliente (client/) */
  'Launch room: Aeronym': 'Sala de lanzamiento: Aeronym', 'launch room': 'sala de lanzamiento', 'Sign out': 'Salir', 'Your launch room': 'Tu sala de lanzamiento', 'Use the project name and password we sent you.': 'Entrá con el nombre del proyecto y la contraseña que te enviamos.', 'Project': 'Proyecto', 'Password': 'Contraseña', 'Show': 'Mostrar', 'Hide': 'Ocultar', 'Open the room': 'Abrir la sala',
  'Write the project name.': 'Escribí el nombre del proyecto.', 'Write the password.': 'Escribí la contraseña.', 'That project and password do not match.': 'Ese proyecto y esa contraseña no coinciden.', 'Too many tries. Wait 15 minutes and try again.': 'Demasiados intentos. Esperá 15 minutos y probá de nuevo.', 'Your session ended. Sign in again.': 'Se cerró tu sesión. Entrá de nuevo.', 'Opening your room': 'Abriendo tu sala', 'Try again': 'Probar de nuevo',
  'We could not open your room': 'No pudimos abrir tu sala',
  'No connection. Nothing was lost: check your internet and try again.': 'No hay conexión. No se perdió nada: revisá tu internet y probá de nuevo.', 'We just updated this step. This is the latest version.': 'Acabamos de actualizar este paso. Esta es la última versión.', 'That is a lot of comments at once. Wait a few minutes and try again.': 'Son muchos comentarios juntos. Esperá unos minutos y probá de nuevo.', 'Something failed on our side. Try again in a moment.': 'Algo falló de nuestro lado. Probá de nuevo en un momento.',
  'We are writing your brief.': 'Estamos escribiendo tu pedido.', 'You will see it here by {0}.': 'Lo vas a ver acá a más tardar el {0}.', 'Your turn: read the brief.': 'Te toca: leé el pedido.', 'It says what we are making and for whom. Approve it, or tell us what to change.': 'Dice qué vamos a hacer y para quién. Aprobalo o decinos qué cambiar.',
  'We are drawing your storyboard.': 'Estamos dibujando tu storyboard.', 'We are making your film.': 'Estamos haciendo tu film.', 'Play it, stop anywhere and leave a note at that second.': 'Dale play, frená donde quieras y dejá una nota en ese segundo.', 'Film approved.': 'Film aprobado.', 'Your files open here as soon as the payment arrives.': 'Tus archivos se abren acá apenas llegue el pago.',
  'The version you approved': 'La versión que aprobaste', 'We are preparing your final files. They appear here on their own.': 'Estamos preparando tus archivos finales. Aparecen acá solos.', 'Your film is ready.': 'Tu film está listo.', 'It is in your files, ready to download. If your project has other formats, they appear there too.': 'Está en tus archivos, listo para descargar. Si tu proyecto lleva otros formatos, también aparecen ahí.', 'There are new files.': 'Hay archivos nuevos.',
  'Your files are ready.': 'Tus archivos están listos.', 'Your launch is out.': 'Tu lanzamiento ya salió.', 'Your files stay here for whenever you need them.': 'Tus archivos quedan acá para cuando los necesites.', 'After payment': 'Con el pago',
  'Add as many as you need. We answer here and upload the next version.': 'Agregá todos los que quieras. Te respondemos acá y subimos la próxima versión.',
  'Privacy': 'Privacidad', 'Terms': 'Condiciones', 'Privacy: Aeronym': 'Privacidad: Aeronym', 'Terms and payment: Aeronym': 'Condiciones y pagos: Aeronym', 'Answer this and pick a time for the call. We only use your details for that.': 'Respondé esto y elegí un horario para la llamada. Solo usamos tus datos para eso.',
  'Brief review': 'Revisión del pedido', 'Your film': 'Tu film', 'Comment on the brief': 'Comentario sobre el pedido', 'Approve the brief': 'Aprobar el pedido', 'We start the storyboard with this.': 'Con esto empezamos el storyboard.', 'We start animating with these shots.': 'Empezamos a animar con estos planos.', 'We close this version and prepare your final files.': 'Cerramos esta versión y preparamos tus archivos finales.',
  'Not yet': 'Todavía no', 'Yes, approve': 'Sí, aprobar', 'You left comments that we have not worked on yet. If you approve now, this version stays as it is.': 'Dejaste comentarios que todavía no trabajamos. Si aprobás ahora, esta versión queda como está.', 'Approved. To change something, write to us.': 'Aprobado. Si querés cambiar algo, escribinos.',
  'Compare': 'Comparar', 'Before and after': 'Antes y después', 'Before and after: {0}': 'Antes y después: {0}', 'Versions of the film': 'Versiones del film', 'Version {0}, the latest': 'Versión {0}, la última', 'Back to version {0}': 'Volver a la versión {0}', 'This is version {0}. Notes and approval go on version {1}.': 'Esta es la versión {0}. Las notas y la aprobación van en la versión {1}.',
  'Version {0}': 'Versión {0}', 'Done in version {0}': 'Hecho en la versión {0}', 'Done': 'Hecho', 'No comments.': 'Sin comentarios.', 'No comments yet.': 'Todavía no hay comentarios.', 'No notes yet. Play the film and stop where something should change.': 'Todavía no hay notas. Dale play y frená donde algo tenga que cambiar.',
  /* Los 16 planos. Lo que se lee en el film queda en inglés */
  'You built it, measured': '"You built it.", medido', 'The logo': 'El logo',
  'Typed on white. The last word spins: an app, a tool, a shop, "it".': 'Tipeado sobre blanco. La última palabra gira: "an app", "a tool", "a shop", "it".', 'Keys, and a ratchet on every spin.': 'Teclas, y un trinquete en cada giro.',
  'The same line, bent and measured letter by letter. Then it breaks into pixels.': 'La misma frase, curvada y medida letra por letra. Después se rompe en píxeles.', 'The first rough hit.': 'El primer golpe áspero.',
  'The words stay still while the screen changes underneath.': 'Las palabras quedan quietas mientras la pantalla cambia debajo.', 'Drums come in, one hit per screen.': 'Entra la batería, un golpe por pantalla.',
  'Windows drop on top of each other until they cover the line.': 'Caen ventanas una sobre otra hasta tapar la frase.', 'The guitar climbs with each window.': 'La guitarra sube con cada ventana.',
  'Huge letters pass by in pieces, then the whole word drawn in symbols.': 'Letras enormes pasan por partes; después, la palabra entera dibujada con símbolos.', 'The loudest moment of the film.': 'El momento más fuerte del film.',
  'An eye made of symbols turns real, with the product reflected in it. It blinks to black.': 'Un ojo hecho de símbolos se vuelve real, con el producto reflejado. Parpadea y queda negro.', 'The voice rises, then everything cuts.': 'La voz sube y todo se corta.',
  'The word in dots, measured. A white flash flips it.': 'La palabra en puntos, medida. Un destello blanco la invierte.', 'Back at once, with a hum.': 'Vuelve de golpe, con un zumbido.',
  'A swirl of letters that forms pictures.': 'Un remolino de letras que forma imágenes.', 'The full song starts.': 'Arranca el tema completo.',
  'A projector beam, drawn with symbols.': 'El haz de un proyector, dibujado con símbolos.', 'The song carries on.': 'El tema sigue.',
  'Product pages seen from the side, one after another.': 'Páginas de productos vistas de costado, una tras otra.', 'One hit per page.': 'Un golpe por página.',
  'One frame changes shape: story, square, landscape.': 'Un cuadro cambia de forma: historia, cuadrado, horizontal.', 'One hit per format.': 'Un golpe por formato.',
  'Films seen as a heat map, in strips of light.': 'Films vistos como mapa de calor, en franjas de luz.', 'The guitar gets dirtier.': 'La guitarra se ensucia.',
  'It grows in silence, then opens into a cloud of points.': 'Crece en silencio y se abre en una nube de puntos.', 'Almost nothing, then a rise.': 'Casi nada, y después una subida.',
  'Morning light, first in symbols and then real.': 'Luz de mañana, primero en símbolos y después real.', 'Everything comes back.': 'Vuelve todo.',
  'The fire of a lift-off.': 'El fuego de un despegue.', 'The last push before the end.': 'El último empujón antes del final.',
  'The logo lands and the invitation types itself.': 'El logo se asienta y la invitación se escribe sola.', 'A final hit, held.': 'Un golpe final, sostenido.'
};
const RULES = [
  [/^from \$([\d,]+)$/, m => 'desde US$\u00a0' + m[1].replace(/,/g, '.')], [/^Watch the (.+) film$/, m => 'Ver el film de ' + m[1]], [/^Show where the (.+) ad sits in the film$/, m => 'Mostrar de qué parte del film sale el anuncio ' + m[1]],
  [/^Days (\d+) to (\d+)$/, m => `Días ${m[1]} a ${m[2]}`], [/^Day (\d+)$/, m => 'Día ' + m[1]]];

Object.assign(ES, window.WORDS);   // textos de una sola página (team/words.js)
const KEY = 'aeronym-lang', root = document.documentElement, saved = () => { try { return localStorage.getItem(KEY); } catch {} }; let now = 'en';
const es = s => { if (Object.hasOwn(ES, s)) return ES[s]; for (const [r, f] of RULES) { const m = s.match(r); if (m) return f(m); } };
window.tr = (s, ...a) => { const t = now === 'es' ? es(s) ?? s : s; return a.length ? t.replace(/\{(\d)\}/g, (_, i) => a[i]) : t; };
window.lang = () => now;
/* Un tramo de fechas, sin repetir el mes: Jan 8 to 14, 8 al 14 ene */
window.range = (a, b, day) => a === b ? day(a) : a.slice(0, 7) !== b.slice(0, 7) ? tr('{0} to {1}', day(a), day(b)) : now === 'es' ? tr('{0} to {1}', +a.slice(8, 10), day(b)) : tr('{0} to {1}', day(a), +b.slice(8, 10));

/* Lo escrito en la página: se anota una vez en inglés y se cambia en su lugar */
const fixed = [], walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
while (walk.nextNode()) { const n = walk.currentNode, k = n.data.trim(); if (k && es(k) !== undefined && !n.parentElement.closest('script,style')) { const [a, b] = n.data.split(k); fixed.push(() => { n.data = a + tr(k) + b; }); } }
for (const e of document.querySelectorAll('[aria-label],[placeholder],[alt],[aria-valuetext],meta[name=description]')) for (const at of ['aria-label', 'placeholder', 'alt', 'aria-valuetext', 'content']) { const k = e.getAttribute(at); if (k && es(k) !== undefined) fixed.push(() => e.setAttribute(at, tr(k))); }

/* El botón muestra el otro idioma */
const btn = document.querySelector('.lang');
const paint = () => { root.lang = now; fixed.forEach(f => f()); if (btn) { const to = now === 'en' ? 'ES' : 'EN'; btn.textContent = to; btn.lang = to.toLowerCase(); btn.setAttribute('aria-label', to === 'ES' ? 'ES, ver en español' : 'EN, view in English'); } };
const set = l => { if (l === now) return; now = l; paint(); dispatchEvent(new Event('lang')); };
if (btn) { btn.hidden = false; btn.onclick = () => { const l = now === 'en' ? 'es' : 'en'; try { localStorage.setItem(KEY, l); } catch {} set(l); }; }
const url = new URL(location.href), ask = url.searchParams.get('lang');
if (ask === 'es' || ask === 'en') { try { localStorage.setItem(KEY, ask); } catch {} url.searchParams.delete('lang'); history.replaceState(null, '', url); }
now = (ask === 'es' || ask === 'en' ? ask : saved()) === 'es' ? 'es' : 'en'; paint();
/* Si se cambió en la otra página y se vuelve con Atrás, o en otra pestaña */
addEventListener('pageshow', e => { if (e.persisted) set(saved() === 'es' ? 'es' : 'en'); }); addEventListener('storage', e => { if (e.key === KEY) set(e.newValue === 'es' ? 'es' : 'en'); });
})();
