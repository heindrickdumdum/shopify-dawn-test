if (!customElements.get('before-after-slider')) {
  customElements.define(
    'before-after-slider',
    class BeforeAfterSlider extends HTMLElement {
      constructor() {
        super();

        this.range = this.querySelector('input[type="range"]');
        this.knob = this.querySelector('.before-after__knob');
        this.start = null;
        this.dragging = false;

        this.addEventListener('pointerdown', this.onPointerDown);
        this.addEventListener('pointermove', this.onPointerMove);
        this.addEventListener('pointerup', this.onPointerUp);
        this.addEventListener('pointercancel', this.onPointerCancel);
        this.addEventListener('lostpointercapture', this.onLostCapture);
        this.range.addEventListener('keydown', this.onKeyDown.bind(this));
        this.range.addEventListener('input', this.render.bind(this));
        this.range.addEventListener('blur', () => this.classList.remove('is-pointer'));
        this.render();
      }

      render() {
        const value = Number(this.range.value);
        this.style.setProperty('--pos', value / 100);
        this.range.setAttribute(
          'aria-valuetext',
          this.dataset.valueText.replace('[before]', value).replace('[after]', 100 - value)
        );
      }

      moveTo(clientX) {
        const left = this.getBoundingClientRect().left + this.clientLeft;
        const knob = this.knob.offsetWidth;
        const ratio = (clientX - left - knob / 2) / (this.clientWidth - knob);
        this.range.value = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
        this.render();
      }

      beginDrag(event) {
        this.dragging = true;
        this.classList.add('is-dragging');
        this.setPointerCapture(event.pointerId);
        this.moveTo(event.clientX);
      }

      reset() {
        this.start = null;
        this.dragging = false;
        this.classList.remove('is-dragging');
      }

      onPointerDown(event) {
        if (this.dragging || !event.isPrimary || event.button !== 0) return;
        this.pointerId = event.pointerId;
        this.start = { x: event.clientX, y: event.clientY };

        // A mouse jumps straight away. Touch waits, so that a vertical swipe can scroll the page.
        if (event.pointerType === 'mouse') {
          event.preventDefault();
          // Focusing from a script would draw the keyboard focus ring on a mouse click
          this.classList.add('is-pointer');
          this.range.focus({ preventScroll: true });
          this.beginDrag(event);
        }
      }

      onPointerMove(event) {
        if (!this.start || !event.isPrimary) return;
        if (this.dragging) {
          this.moveTo(event.clientX);
          return;
        }

        const x = Math.abs(event.clientX - this.start.x);
        const y = Math.abs(event.clientY - this.start.y);
        if (x > 6 && x > y) {
          this.beginDrag(event);
        } else if (y > 6 && y >= x) {
          this.reset();
        }
      }

      onPointerUp(event) {
        if (!event.isPrimary) return;
        // A tap jumps to that point
        if (this.start && !this.dragging) this.moveTo(event.clientX);
        this.reset();
      }

      onPointerCancel(event) {
        // Another pointer being cancelled, such as a second finger, must not end this drag
        if (event.pointerId === this.pointerId) this.reset();
      }

      onLostCapture(event) {
        // Touch starts with its own capture on the image, which is released when the drag begins
        if (event.target === this) this.reset();
      }

      onKeyDown(event) {
        // Leave browser and system shortcuts alone
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        this.classList.remove('is-pointer');
        const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[event.key];
        if (!step) return;
        event.preventDefault();
        this.range.value = Number(this.range.value) + step;
        this.render();
      }
    }
  );
}
