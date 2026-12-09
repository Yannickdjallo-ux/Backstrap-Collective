import { trapTab } from "../lib/focus";
import { lockScroll, unlockScroll } from "../lib/scroll-lock";

/**
 * <modal-dialog> — the one dialog pattern for cart, filter, notify, mobile menu and size guide.
 *
 * Markup (see snippets/dialog.liquid):
 *   <button aria-controls="cart-dialog" aria-haspopup="dialog" data-dialog-open>…</button>
 *   <modal-dialog id="cart-dialog">
 *     <dialog class="dialog dialog--drawer" aria-labelledby="cart-dialog-title">
 *       … <button data-dialog-close>…</button> …
 *     </dialog>
 *   </modal-dialog>
 *
 * Behaviour (brief section 7): native modal <dialog> (top layer, aria-modal, inert page),
 * 40% scrim, Esc and scrim click close, focus trap, focus returns to the trigger,
 * body scroll lock. Motion lives in CSS and respects prefers-reduced-motion.
 *
 * Events: `dialog:open` and `dialog:close` bubble from the element.
 */
export class ModalDialog extends HTMLElement {
  #dialog: HTMLDialogElement | null = null;
  #trigger: HTMLElement | null = null;
  #abort: AbortController | null = null;

  get dialog(): HTMLDialogElement {
    if (!this.#dialog) {
      const dialog = this.querySelector("dialog");
      if (!dialog) throw new Error("<modal-dialog> needs a <dialog> child");
      this.#dialog = dialog;
    }
    return this.#dialog;
  }

  get isOpen(): boolean {
    return this.dialog.open;
  }

  connectedCallback(): void {
    this.#abort = new AbortController();
    const { signal } = this.#abort;
    const dialog = this.dialog;

    dialog.addEventListener("click", this.#onClick, { signal });
    dialog.addEventListener("keydown", this.#onKeydown, { signal });
    // Fires for Esc and for dialog.close() from anywhere
    dialog.addEventListener("close", this.#onClose, { signal });
  }

  disconnectedCallback(): void {
    this.#abort?.abort();
    if (this.isOpen) this.close();
  }

  /** Opens the dialog. `trigger` gets focus back on close (defaults to the focused element). */
  open(trigger?: HTMLElement | null): void {
    if (this.isOpen) return;
    this.#trigger = trigger ?? (document.activeElement as HTMLElement | null);
    this.dialog.showModal();
    lockScroll();
    this.#setTriggerExpanded(true);

    const autofocus = this.dialog.querySelector<HTMLElement>("[autofocus]");
    (autofocus ?? this.dialog).focus();

    this.dispatchEvent(new CustomEvent("dialog:open", { bubbles: true }));
  }

  close(): void {
    if (this.isOpen) this.dialog.close();
  }

  toggle(trigger?: HTMLElement | null): void {
    if (this.isOpen) this.close();
    else this.open(trigger);
  }

  #onClose = (): void => {
    unlockScroll();
    this.#setTriggerExpanded(false);
    const trigger = this.#trigger;
    this.#trigger = null;
    if (trigger?.isConnected) trigger.focus();
    this.dispatchEvent(new CustomEvent("dialog:close", { bubbles: true }));
  };

  #onClick = (event: MouseEvent): void => {
    const target = event.target as Element;
    // A click on the <dialog> element itself (not its content) is a click on the scrim
    if (target === this.dialog) {
      this.close();
      return;
    }
    if (target.closest("[data-dialog-close]")) this.close();
  };

  #onKeydown = (event: KeyboardEvent): void => {
    trapTab(event, this.dialog);
  };

  #setTriggerExpanded(expanded: boolean): void {
    if (this.#trigger?.hasAttribute("aria-expanded")) {
      this.#trigger.setAttribute("aria-expanded", String(expanded));
    }
  }
}

/**
 * Delegated opener: any element with [data-dialog-open][aria-controls="<id>"] opens
 * the <modal-dialog> with that id. Without JS, triggers should be links to a real page
 * (for example the cart trigger links to /cart), so this only enhances.
 */
export function initDialogTriggers(): void {
  document.addEventListener("click", (event) => {
    const trigger = (event.target as Element).closest<HTMLElement>("[data-dialog-open]");
    if (!trigger) return;
    const id = trigger.getAttribute("aria-controls");
    const element = id ? document.getElementById(id) : null;
    if (!(element instanceof ModalDialog)) return;
    event.preventDefault();
    element.open(trigger);
  });
}
