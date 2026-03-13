document.addEventListener('DOMContentLoaded', function() {
    const calendarEl = document.getElementById('calendar');
    let calendar;
    let currentEvents = [];

    // Cargar eventos desde LocalStorage
function loadEvents() {
        const saved = localStorage.getItem('universityCalendarEvents');
        if (saved) {
            let events = JSON.parse(saved);
            // Migrate legacy events (only title)
            events = events.map(event => {
                if (!event.materia && event.title) {
                    return {
                        ...event,
                        materia: event.title,
                        horario: ''
                    };
                }
                return event;
            });
            currentEvents = events;
        }
        return currentEvents;
    }

    // Guardar eventos en LocalStorage
    function saveEvents(events) {
        localStorage.setItem('universityCalendarEvents', JSON.stringify(events));
        currentEvents = events;
    }

    // Crear modal para nuevo evento
function createModal(date) {
        const modal = document.createElement('div');
        modal.className = 'event-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <h3><i class="fas fa-plus"></i> Nuevo Evento Académico</h3>
                <p>Día: ${date.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                
                <div class="input-group">
                    <label>Materia <i class="fas fa-book input-icon"></i></label>
                    <input type="text" id="eventMateria" placeholder="Ex: Matemática Discreta, Algoritmos..." maxlength="80">
                </div>
                
                <div class="input-group">
                    <label>Horario <i class="fas fa-clock input-icon"></i></label>
                    <input type="text" id="eventHorario" placeholder="Ex: 14:00-16:00 o Todo el día" maxlength="30">
                </div>
                
                <div class="modal-buttons">
                    <button class="btn btn-primary" id="saveEvent">Guardar Evento</button>
                    <button class="btn btn-secondary" id="cancelEvent">Cancelar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.classList.add('show');

        // Event listeners para el modal
        document.getElementById('saveEvent').onclick = () => saveNewEvent(date, modal);
        document.getElementById('cancelEvent').onclick = () => modal.remove();
        document.getElementById('eventMateria').focus();

        // Cerrar con Escape
        modal.onkeydown = (e) => {
            if (e.key === 'Escape') modal.remove();
        };
    }

    // Guardar nuevo evento
    function saveNewEvent(date, modal) {
        const materia = document.getElementById('eventMateria').value.trim();
        const horario = document.getElementById('eventHorario').value.trim();
        
        if (!materia) {
            alert('Por favor, ingresa la materia.');
            document.getElementById('eventMateria').focus();
            return;
        }
        
        const displayTitle = horario ? `${materia} - ${horario}` : materia;
        const newEvent = {
            id: Date.now().toString(),
            title: displayTitle,
            materia: materia,
            horario: horario,
            start: date.toISOString().split('T')[0],
            allDay: true
        };
        
        const events = loadEvents();
        events.push(newEvent);
        saveEvents(events);
        
        calendar.refetchEvents();
        modal.remove();
    }

    // Eliminar evento
    function deleteEvent(eventId, modal) {
        if (confirm('¿Eliminar este evento académico?')) {
            const events = loadEvents().filter(event => event.id !== eventId);
            saveEvents(events);
            calendar.refetchEvents();
            if (modal) modal.remove();
        }
    }

    // Modal para ver detalles del evento
    function createEventViewModal(info) {
        const eventDate = new Date(info.event.start).toLocaleDateString('es-ES', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        const eventInfo = info.event.extendedProps || info.event;
        const materia = eventInfo.materia || eventInfo.title || 'Sin materia';
        const horario = eventInfo.horario || 'Todo el día';
        
        const modal = document.createElement('div');
        modal.className = 'event-view-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <h3><i class="fas fa-info-circle"></i> Detalles del Evento</h3>
                <p><strong>Fecha:</strong> ${eventDate}</p>
                <div class="event-content">
                    <div class="materia-title">${materia}</div>
                    <div class="horario-subtitle">${horario}</div>
                </div>
<div class="modal-buttons">
                    <button class="btn btn-primary" id="editEventBtn">Modificar Evento</button>
                    <button class="btn btn-danger" id="deleteEventBtn">Eliminar Evento</button>
                    <button class="btn btn-secondary" id="closeEventBtn">Cerrar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.classList.add('show');

        // Event listeners
        document.getElementById('editEventBtn').onclick = () => {
            modal.remove();
            createEditModal(info);
        };
        document.getElementById('deleteEventBtn').onclick = () => {
            deleteEvent(info.event.id, modal);
        };
        document.getElementById('closeEventBtn').onclick = () => modal.remove();

        // Escape
        modal.onkeydown = (e) => {
            if (e.key === 'Escape') modal.remove();
        };
    }

    // Modal para editar evento
    function createEditModal(info) {
        const eventDate = new Date(info.event.start).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        const eventInfo = info.event.extendedProps || info.event;
        const materia = eventInfo.materia || eventInfo.title || '';
        const horario = eventInfo.horario || '';

        const modal = document.createElement('div');
        modal.className = 'event-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <h3><i class="fas fa-edit"></i> Modificar Evento Académico</h3>
                <p>Día: ${eventDate}</p>
                
                <div class="input-group">
                    <label>Materia <i class="fas fa-book input-icon"></i></label>
                    <input type="text" id="eventMateria" placeholder="Ex: Matemática Discreta, Algoritmos..." value="${materia}" maxlength="80">
                </div>
                
                <div class="input-group">
                    <label>Horario <i class="fas fa-clock input-icon"></i></label>
                    <input type="text" id="eventHorario" placeholder="Ex: 14:00-16:00 o Todo el día" value="${horario}" maxlength="30">
                </div>
                
                <div class="modal-buttons">
                    <button class="btn btn-primary" id="saveEditEvent">Guardar Cambios</button>
                    <button class="btn btn-secondary" id="cancelEditEvent">Cancelar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.classList.add('show');

        document.getElementById('saveEditEvent').onclick = () => saveEditEvent(info.event.id, modal);
        document.getElementById('cancelEditEvent').onclick = () => modal.remove();
        document.getElementById('eventMateria').focus();
        modal.onkeydown = (e) => { if (e.key === 'Escape') modal.remove(); };
    }

    // Guardar evento editado con confirmación
    function saveEditEvent(eventId, modal) {
        const materia = document.getElementById('eventMateria').value.trim();
        const horario = document.getElementById('eventHorario').value.trim();
        
        if (!materia) {
            alert('Por favor, ingresa la materia.');
            document.getElementById('eventMateria').focus();
            return;
        }

        const displayTitle = horario ? `${materia} - ${horario}` : materia;
        
        if (!confirm('¿Está seguro de estos cambios?')) {
            return;
        }
        
        const events = loadEvents();
        const eventIndex = events.findIndex(event => event.id === eventId);
        if (eventIndex !== -1) {
            events[eventIndex] = {
                ...events[eventIndex],
                title: displayTitle,
                materia: materia,
                horario: horario
            };
            saveEvents(events);
            calendar.refetchEvents();
        }
        
        modal.remove();
    }

    // Inicializar calendario
    function initCalendar() {
        loadEvents();

        calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            locale: 'es',
            events: currentEvents,
            editable: false,
            dayMaxEvents: true,
            height: 'auto',
            
            // Resaltar día actual
            dayCellClassNames: function(arg) {
                if (arg.isToday) {
                    return ['fc-day-today-custom'];
                }
            },

            // Click en día para nuevo evento
            dateClick: function(info) {
                createModal(info.date);
            },

            // Click en evento para ver detalles y opción de eliminar
            eventClick: function(info) {
                createEventViewModal(info);
            },

            // Cargar eventos dinámicamente
            eventSourceSuccess: function(content, xhr) {
                // No-op, ya que manejamos LocalStorage directamente
            }
        });

        calendar.render();
    }

    // Inicializar
    initCalendar();
});
