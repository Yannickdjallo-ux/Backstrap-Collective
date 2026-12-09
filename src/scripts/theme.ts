/**
 * Global entry point, loaded on every page as assets/theme.js (type="module").
 * Register custom elements used site-wide here; page-specific code gets its own entry.
 */
import { ModalDialog, initDialogTriggers } from "./components/modal-dialog";

if (!customElements.get("modal-dialog")) customElements.define("modal-dialog", ModalDialog);
initDialogTriggers();
