// Rezerwacja Blade: barber filtruje wolne godziny, usługa ustala cenę i czas, a podsumowanie
// aktualizuje się na bieżąco. Formularz waliduje lokalnie i niczego nie wysyła.
// Adres ?barber=<id> (np. z karty w hero albo portretu) wybiera barbera od razu.

type Barber = { id: string; name: string };
type Service = { id: string; name: string; price: number; duration: number };
type Slot = { barberId: string; day: number; times: string[] };
type BookingData = {
  lang: string;
  dayLabels: string[];
  minutes: string;
  anyBarber: string;
  noSlots: string;
  barbers: Barber[];
  services: Service[];
  slots: Slot[];
  text: { errorName: string; errorPhone: string; errorPick: string; notChosen: string; done: string };
};

function dayName(data: BookingData, offset: number): string {
  if (data.dayLabels[offset]) return data.dayLabels[offset];
  const date = new Date();
  date.setDate(date.getDate() + offset);
  // „pon., 26” wygląda jak skrót z kalendarza; na przyciskach wystarczy „Pon 26”.
  const label = new Intl.DateTimeFormat(data.lang, { weekday: 'short', day: 'numeric' }).format(date).replace(/[.,]/g, '');
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function bind(section: HTMLElement) {
  if (section.dataset.bound) return;
  section.dataset.bound = '1';
  const raw = section.querySelector('[data-booking-data]')?.textContent;
  const form = section.querySelector<HTMLFormElement>('[data-booking-form]');
  if (!raw || !form) return;
  const data = JSON.parse(raw) as BookingData;
  const times = section.querySelector<HTMLElement>('[data-booking-times]')!;
  const error = section.querySelector<HTMLElement>('[data-booking-error]')!;
  const panel = section.querySelector<HTMLElement>('[data-booking-panel]')!;
  const done = section.querySelector<HTMLElement>('[data-booking-done]')!;
  const sum = (key: string) => section.querySelector<HTMLElement>(`[data-sum="${key}"]`)!;
  let picked: { time: string; barberId: string } | null = null;

  section.querySelectorAll<HTMLElement>('[data-day-label]').forEach((el) => {
    el.textContent = dayName(data, Number(el.dataset.dayLabel));
  });

  const value = (name: string) => (form.elements.namedItem(name) as RadioNodeList | null)?.value ?? '';

  // Wolne godziny dla dnia: jeden barber albo suma wszystkich (z pierwszym wolnym barberem).
  function freeTimes(barber: string, day: number): { time: string; barberId: string }[] {
    const map = new Map<string, string>();
    data.slots
      .filter((slot) => slot.day === day && (barber === 'any' || slot.barberId === barber))
      .forEach((slot) => slot.times.forEach((time) => map.has(time) || map.set(time, slot.barberId)));
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([time, barberId]) => ({ time, barberId }));
  }

  function renderTimes() {
    const list = freeTimes(value('barber'), Number(value('day')));
    times.replaceChildren();
    if (!list.length) {
      const empty = document.createElement('p');
      empty.className = 'b-booking__empty';
      empty.textContent = data.noSlots;
      times.append(empty);
    }
    list.forEach((slot) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = slot.time;
      const isPicked = picked?.time === slot.time;
      button.setAttribute('aria-pressed', String(isPicked));
      button.addEventListener('click', () => {
        picked = slot;
        times.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        error.textContent = '';
        renderSummary();
      });
      times.append(button);
    });
    if (picked && !list.some((slot) => slot.time === picked!.time)) picked = null;
  }

  function renderSummary() {
    const service = data.services.find((s) => s.id === value('service'));
    const barberId = value('barber') === 'any' ? picked?.barberId : value('barber');
    const barber = data.barbers.find((b) => b.id === barberId);
    sum('barber').textContent = barber?.name ?? data.anyBarber;
    sum('service').textContent = service?.name ?? data.text.notChosen;
    sum('duration').textContent = service ? `${service.duration} ${data.minutes}` : data.text.notChosen;
    sum('price').textContent = service ? `${service.price} zł` : data.text.notChosen;
    sum('time').textContent = picked ? `${dayName(data, Number(value('day')))}, ${picked.time}` : data.text.notChosen;
  }

  form.addEventListener('change', (event) => {
    const target = event.target as HTMLInputElement;
    if (target.name === 'barber' || target.name === 'day') {
      if (target.name === 'day') picked = null;
      renderTimes();
    }
    renderSummary();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = form.elements.namedItem('name') as HTMLInputElement;
    const phone = form.elements.namedItem('phone') as HTMLInputElement;
    const digits = phone.value.replace(/\D/g, '');
    name.setAttribute('aria-invalid', String(!name.value.trim()));
    phone.setAttribute('aria-invalid', String(digits.length < 9));
    if (!picked || !value('service')) {
      error.textContent = data.text.errorPick;
      times.querySelector('button')?.focus();
      return;
    }
    if (!name.value.trim()) {
      error.textContent = data.text.errorName;
      name.focus();
      return;
    }
    if (digits.length < 9) {
      error.textContent = data.text.errorPhone;
      phone.focus();
      return;
    }
    error.textContent = '';
    const text = done.querySelector<HTMLElement>('[data-booking-done-text]')!;
    text.textContent = data.text.done
      .replace('{day}', dayName(data, Number(value('day'))).toLowerCase())
      .replace('{time}', picked.time)
      .replace('{phone}', phone.value.trim());
    panel.hidden = true;
    done.hidden = false;
    done.querySelector<HTMLElement>('button')?.focus();
  });

  done.querySelector('[data-booking-again]')?.addEventListener('click', () => {
    form.reset();
    picked = null;
    panel.hidden = false;
    done.hidden = true;
    renderTimes();
    renderSummary();
  });

  // Barber z adresu, np. po kliknięciu terminu w hero.
  const fromUrl = new URLSearchParams(location.search).get('barber');
  if (fromUrl) {
    const radio = form.querySelector<HTMLInputElement>(`input[name="barber"][value="${CSS.escape(fromUrl)}"]`);
    if (radio) radio.checked = true;
  }
  const serviceFromUrl = new URLSearchParams(location.search).get('service');
  if (serviceFromUrl) {
    const radio = form.querySelector<HTMLInputElement>(`input[name="service"][value="${CSS.escape(serviceFromUrl)}"]`);
    if (radio) radio.checked = true;
  }
  renderTimes();
  renderSummary();
}

function init() {
  document.querySelectorAll<HTMLElement>('[data-blade-booking]').forEach(bind);
}

document.addEventListener('astro:page-load', init);
init();

export {};
